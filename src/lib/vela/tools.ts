import "server-only";
import { tool } from "ai";
import { z } from "zod";
import { panelData, type PanelData, type PanelInquiry } from "../admin/panel";
import { quality } from "../admin/product-insights";
import { toItem } from "../admin/product-draft";
import { DUE_HOURS } from "../admin/inquiries";
import type { VelaInsights } from "./insights";
import { TEAMS, TEAM_BY_ID, type TeamId } from "./teams";
import type { WorkQueue } from "./work";

/*
 * Vela's lookups: read-only views over the same data the panel shows, so she can answer with real refs, companies and
 * styles instead of only the team summaries. None of them changes anything. Buyer emails and phone numbers are never
 * handed to the model. Each lookup adds links to the panel pages it read, shown under her answer.
 */

export type Link = { label: string; href: string };

const HOUR = 3_600_000;
const hours = (iso: string) => Math.round((Date.now() - Date.parse(iso)) / HOUR);
const trim = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
const company = (r: PanelInquiry) => (r.company && !r.company.includes("@") ? r.company : "(no company given)");

function summary(r: PanelInquiry) {
  const age = hours(r.createdAt);
  return {
    ref: r.ref,
    company: company(r),
    country: r.country || null,
    status: r.status,
    pairs: r.pairs,
    styles: r.styles.slice(0, 6),
    ageHours: age,
    overdue: r.status === "new" && age >= DUE_HOURS,
    emailRequest: r.request,
    detailsSent: !!r.details?.sentAt,
    sendFailed: !!r.details?.lastError,
    lastBuyerReply: r.buyerResponses.at(-1)?.at ?? r.messages.filter((m) => m.from === "buyer").at(-1)?.at ?? null,
  };
}

const hrefFor = (r: PanelInquiry) => (r.request && !r.details?.sentAt ? `/admin/inquiries/requests/${r.ref}` : `/admin/inquiries/${r.ref}`);

export function velaTools(o: { insights: VelaInsights; paused: TeamId[]; queue: () => Promise<WorkQueue>; links: Link[] }) {
  let data: Promise<PanelData> | null = null;
  const panel = () => (data ??= panelData());
  const link = (label: string, href: string) => {
    if (o.links.length < 8 && !o.links.some((l) => l.href === href)) o.links.push({ label, href });
  };

  return {
    find_inquiries: tool({
      description:
        "Search the latest 150 buyer inquiries. Use it to name real refs and companies: who is waiting, what is overdue, who asked for a style, inquiries from a country. Newest first.",
      inputSchema: z.object({
        status: z.enum(["new", "replied", "quoted", "won", "lost"]).optional().describe("Only this status. 'new' means not answered yet."),
        overdue: z.boolean().optional().describe(`Only unanswered inquiries older than ${DUE_HOURS} hours`),
        country: z.string().max(60).optional(),
        style: z.string().max(80).optional().describe("Part of a style name"),
        text: z.string().max(80).optional().describe("Words in the ref, company or the buyer's note"),
        oldestFirst: z.boolean().optional(),
        limit: z.number().int().min(1).max(10).optional(),
      }),
      execute: async (q) => {
        const d = await panel();
        const has = (v: string | null | undefined, w?: string) => !w || (v ?? "").toLowerCase().includes(w.toLowerCase());
        let rows = d.inquiries.filter(
          (r) =>
            (!q.status || r.status === q.status) &&
            (!q.overdue || (r.status === "new" && hours(r.createdAt) >= DUE_HOURS)) &&
            has(r.country, q.country) &&
            (!q.style || r.styles.some((s) => has(s, q.style))) &&
            (!q.text || has(`${r.ref} ${r.company} ${r.note}`, q.text)),
        );
        if (q.oldestFirst) rows = [...rows].reverse();
        const shown = rows.slice(0, q.limit ?? 6);
        shown.slice(0, 4).forEach((r) => link(r.ref, hrefFor(r)));
        if (rows.length > shown.length) link("All inquiries", "/admin/inquiries");
        return { matching: rows.length, inquiries: shown.map(summary) };
      },
    }),

    inquiry_detail: tool({
      description:
        "One inquiry in full: the buyer's note, styles and cases, what the desk sent (terms, prices), the buyer's answers and the last messages. Use it before drafting a reply or a follow-up.",
      inputSchema: z.object({ ref: z.string().min(3).max(40).describe("The inquiry ref, e.g. CL-2026-0142") }),
      execute: async ({ ref }) => {
        const d = await panel();
        const r = d.inquiries.find((x) => x.ref.toLowerCase() === ref.trim().toLowerCase());
        if (!r) return { found: false as const, note: "No inquiry with that ref among the latest 150." };
        link(r.ref, hrefFor(r));
        const names = new Map(d.products.map((p) => [p.id, p.name]));
        return {
          found: true as const,
          ...summary(r),
          buyerType: r.buyerType,
          intent: r.intent,
          createdAt: r.createdAt,
          note: trim(r.note, 600),
          lines: r.lines.map((l) => ({ style: names.get(l.productId) ?? l.productId, cases: l.cases })),
          sent: r.details
            ? {
                lines: r.details.lines.map((l) => ({ style: names.get(l.productId) ?? l.productId, cases: l.cases, price: l.price })),
                leadTime: r.details.leadTime,
                samples: r.details.samples,
                payment: r.details.payment,
                shipping: r.details.shipping,
                sentAt: r.details.sentAt,
                error: r.details.lastError,
              }
            : null,
          buyerAnswers: r.buyerResponses.slice(-3).map((b) => ({ action: b.action, message: trim(b.message, 400), at: b.at })),
          lastMessages: r.messages.slice(-3).map((m) => ({ from: m.from, subject: m.subject, body: trim(m.body, 600), at: m.at, failed: !!m.error })),
          followedUpAt: r.followup?.deskAt ?? null,
        };
      },
    }),

    style_performance: tool({
      description:
        "How the styles perform over 30 days: page views, list adds, inquiries (vs the 30 days before), orders won in 90 days, listing completeness and what is missing. Sort to find the best, the rising, the ones looked at but never asked for, or the unfinished listings.",
      inputSchema: z.object({
        sort: z.enum(["inquiries", "views", "rising", "looked-not-asked", "incomplete", "no-views"]),
        search: z.string().max(60).optional().describe("Part of a style name or type, or a line: men, women, kids"),
        limit: z.number().int().min(1).max(10).optional(),
      }),
      execute: async (q) => {
        const d = await panel();
        const w = q.search?.toLowerCase();
        const rows = d.products
          .map((r) => toItem(r, d.content.products[r.id]))
          .filter((p) => p.live && (!w || `${p.name} ${p.type} ${p.line}`.toLowerCase().includes(w)))
          .map((p) => {
            const s = d.styleStats?.[p.id];
            const qa = quality(p);
            return {
              id: p.id,
              name: p.name,
              type: p.type,
              line: p.line,
              views: s?.views ?? 0,
              adds: s?.adds ?? 0,
              inquiries: s?.inquiries ?? 0,
              inquiriesBefore: s?.before ?? 0,
              won90: s?.won ?? 0,
              flags: s?.flags ?? [],
              listingScore: qa.score,
              missing: qa.missing,
            };
          });
        const pick = {
          inquiries: (a: (typeof rows)[number], b: (typeof rows)[number]) => b.inquiries - a.inquiries || b.views - a.views,
          views: (a: (typeof rows)[number], b: (typeof rows)[number]) => b.views - a.views,
          rising: (a: (typeof rows)[number], b: (typeof rows)[number]) => b.inquiries - b.inquiriesBefore - (a.inquiries - a.inquiriesBefore),
          "looked-not-asked": (a: (typeof rows)[number], b: (typeof rows)[number]) => b.views - a.views,
          incomplete: (a: (typeof rows)[number], b: (typeof rows)[number]) => a.listingScore - b.listingScore || b.views - a.views,
          "no-views": (a: (typeof rows)[number], b: (typeof rows)[number]) => a.name.localeCompare(b.name),
        }[q.sort];
        const keep =
          q.sort === "looked-not-asked" || q.sort === "no-views"
            ? rows.filter((r) => r.flags.includes(q.sort as "looked-not-asked" | "no-views"))
            : q.sort === "incomplete"
              ? rows.filter((r) => r.listingScore < 100)
              : q.sort === "rising"
                ? rows.filter((r) => r.inquiries > r.inquiriesBefore)
                : rows;
        const shown = [...keep].sort(pick).slice(0, q.limit ?? 6);
        shown.slice(0, 4).forEach((r) => link(r.name, `/admin/products/${r.id}`));
        return { liveStyles: rows.length, matching: keep.length, styles: shown };
      },
    }),

    team_report: tool({
      description: "One team's full report: status, headline, every metric and finding, and its open tasks in the work queue.",
      inputSchema: z.object({ team: z.enum(TEAMS.map((t) => t.id) as [TeamId, ...TeamId[]]) }),
      execute: async ({ team }) => {
        if (o.paused.includes(team)) return { team: TEAM_BY_ID[team].name, switchedOff: true };
        const t = o.insights.teams[team];
        const q = await o.queue();
        return { team: TEAM_BY_ID[team].name, mission: TEAM_BY_ID[team].mission, ...t, tasks: q.tasks.filter((x) => x.team === team).map(({ title, why, priority }) => ({ title, why, priority })) };
      },
    }),

    work_queue: tool({
      description:
        "Today's work: the concrete tasks the data calls for, most urgent first (priority 1 = before anything else, 2 = today, 3 = this week). The admin sees the same list in HQ and ticks tasks off there.",
      inputSchema: z.object({}),
      execute: async () => {
        const q = await o.queue();
        q.tasks.slice(0, 3).forEach((t) => t.href && link(t.title, t.href));
        return {
          open: q.tasks.length,
          doneLast24h: q.doneToday,
          hiddenByAdmin: q.hidden,
          tasks: q.tasks.slice(0, 12).map((t) => ({ team: TEAM_BY_ID[t.team].name, priority: t.priority, title: t.title, why: t.why })),
        };
      },
    }),

    buyer_searches: tool({
      description: "What visitors typed in the site search over 7 days, how often, and how many results they got (0 = found nothing).",
      inputSchema: z.object({ onlyNotFound: z.boolean().optional() }),
      execute: async ({ onlyNotFound }) => {
        const d = await panel();
        const all = d.visitors?.searches ?? [];
        const rows = onlyNotFound ? all.filter((s) => s.found === 0) : all;
        if (rows.length) link("Visitors", "/admin/visitors");
        return { connected: !!d.visitors, searches: rows.slice(0, 15) };
      },
    }),
  };
}

/** How each lookup is named under Vela's answer ("Checked: inquiries, styles"). */
export const TOOL_LABEL: Record<string, string> = {
  find_inquiries: "inquiries",
  inquiry_detail: "an inquiry",
  style_performance: "styles",
  team_report: "a team report",
  work_queue: "the work queue",
  buyer_searches: "site searches",
};
