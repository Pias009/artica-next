"use server";

import { cookies, headers } from "next/headers";
import { after } from "next/server";
import { noteContact } from "@/lib/analytics/visits";
import { COMPANY } from "@/lib/company";
import { loadContent } from "@/lib/content/store";
import { dbReady } from "@/lib/leads/db";
import { recordInquiry } from "@/lib/leads/inquiries";
import { buyerEmail, deskEmail, mailReady, sendMail, type Inquiry } from "@/lib/leads/mail";
import { drain } from "@/lib/leads/outbox";
import { rateLimited } from "@/lib/leads/ratelimit";
import { LEVELS, runPlan } from "@/lib/planner";
import { BUSINESS, planSections, readNeeds, readPlanInput, reviewPlan, TO_CHECK } from "@/lib/planner/brief";
import { SEASON_COOKIE } from "@/lib/season";

export type PlanField = "name" | "company" | "email" | "phone";
export type PlanResult =
  | { status: "idle" }
  | { status: "error"; errors: Partial<Record<PlanField | "form", string>> }
  | { status: "success"; email: string; ref?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[\d\s().-]{6,24}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Longest we wait on the database before emailing the plan straight to the desk instead. */
const DB_TIMEOUT = 4000;

/** A form value as plain one-line text, capped: control characters become spaces. */
const line = (data: FormData, key: string, max: number) =>
  String(data.get(key) ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .trim()
    .slice(0, max);

const json = (v: FormDataEntryValue | null): unknown => {
  try {
    return typeof v === "string" && v.length < 50_000 ? JSON.parse(v) : null;
  } catch {
    return null;
  }
};

/**
 * The business planner's last step: the plan and what the buyer needs, to the business consultant. The browser sends
 * only the buyer's answers; the plan is worked out again here, so the figures the consultant reads are the site's own.
 * Kept like any other inquiry (Admin -> Inquiries, as "Business plan") with its two emails. Without the database it is
 * emailed to the desk directly, and if that isn't possible either the buyer is told, never thanked for a lost plan.
 */
export async function submitPlan(_prev: PlanResult, data: FormData): Promise<PlanResult> {
  const email = line(data, "email", 200);
  // a field people never see; bots fill it in. Pretend it worked and drop it.
  if (String(data.get("website") ?? "")) return { status: "success", email };

  const name = line(data, "name", 120);
  const company = line(data, "company", 200);
  const phone = line(data, "phone", 40);
  const site = line(data, "site", 200);
  const errors: Partial<Record<PlanField, string>> = {};
  if (!name) errors.name = "Enter your name.";
  if (!company) errors.company = "Enter your store or company name.";
  if (!EMAIL.test(email)) errors.email = "Enter a valid work email.";
  if (phone && !PHONE.test(phone)) errors.phone = "Enter the number with its country code, e.g. +1 415 555 0134.";
  if (Object.keys(errors).length) return { status: "error", errors };

  const raw = json(data.get("plan"));
  if (!raw) return { status: "error", errors: { form: "Your plan could not be read. Please reload the page and try again." } };
  if (await rateLimited("submitPlan")) return { status: "error", errors: { form: "Too many tries from this connection. Please wait a few minutes and try again." } };

  await loadContent();
  const input = readPlanInput(raw);
  const needs = readNeeds(json(data.get("needs")));
  const plan = runPlan(input, new Date());
  const check = reviewPlan(plan, needs);
  const lines = plan.picks.map(({ product, cases, pairs }) => ({ productId: product.id, name: product.name, color: product.color.name, sizes: product.sizes, cases, pairs }));

  const inquiry: Inquiry = {
    company,
    email,
    country: plan.timing.country?.name ?? "Not given",
    buyerType: needs.business ? BUSINESS[needs.business] : LEVELS[input.level].name,
    intent: "business_plan",
    note: needs.notes,
    lines,
    pairs: plan.pairs,
    plan: [
      {
        title: "Contact",
        rows: [
          ["Name", name],
          ["Company", company],
          ["Email", email],
          ["WhatsApp / phone", phone || "Not given"],
          ["Website", site || "Not given"],
        ],
      },
      ...planSections(plan, needs),
      ...(check.risks.length || check.missing.length
        ? [{ title: TO_CHECK, rows: [...check.risks.map((x): [string, string] => ["Risk", x]), ...check.missing.map((x): [string, string] => ["Missing", x])] }]
        : []),
    ],
  };
  const source = line(data, "source", 200) || null;

  if (dbReady()) {
    const key = String(data.get("key") ?? "");
    const [h, jar] = await Promise.all([headers(), cookies()]);
    try {
      const { ref } = await withTimeout(
        recordInquiry(inquiry, {
          key: UUID.test(key) ? key : crypto.randomUUID(),
          ipCountry: h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry"),
          season: jar.get(SEASON_COOKIE.pick)?.value ?? jar.get(SEASON_COOKIE.season)?.value ?? null,
          sourcePath: source,
        }),
        DB_TIMEOUT,
      );
      after(() => noteContact({ email, via: "inquiry", path: source, ref, company }));
      after(async () => {
        try {
          await drain({ ref });
        } catch (e) {
          console.error("[outbox] drain after business plan failed; the cron will retry", e);
        }
      });
      return { status: "success", email, ref };
    } catch (e) {
      console.error("[plan] lead.db_fallback", e);
    }
  }

  const failed: PlanResult = { status: "error", errors: { form: `We couldn't send your plan just now. Please try again in a minute, or email us at ${COMPANY.email.general}.` } };
  if (!mailReady()) {
    console.error("[plan] not delivered: no database, and RESEND_API_KEY, INQUIRY_TO and INQUIRY_FROM are not all set");
    return failed;
  }
  const error = await sendMail(deskEmail(inquiry));
  if (error) {
    console.error("[plan] delivery failed", error);
    return failed;
  }
  const copy = await sendMail(buyerEmail(inquiry));
  if (copy) console.error("[plan] buyer copy failed", copy);
  return { status: "success", email };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`timed out after ${ms} ms`)), ms))]);
}
