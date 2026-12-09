import "server-only";
import { panelData, type PanelData } from "../admin/panel";
import { quality } from "../admin/product-insights";
import { toItem } from "../admin/product-draft";
import { DUE_HOURS } from "../admin/inquiries";
import { database, dbReady } from "../leads/db";
import { healthSummary, type HealthSummary } from "./health";
import type { VelaInsights } from "./insights";
import { TEAMS, TEAM_BY_ID, type TeamId } from "./teams";

/*
 * Vela's work queue: the concrete things to do now, each from one team, built from the live data (no model needed),
 * most urgent first: inquiries to answer, quotes gone quiet, buyers who answered, failed emails, JS errors, slow pages,
 * listings to finish, searches that found nothing. Each task has a stable id, so the admin can mark it done or snooze
 * it (`vela_tasks`), and it disappears on its own once the data no longer calls for it.
 */

export type Task = {
  id: string;
  team: TeamId;
  /** 1: today, before anything else; 2: today; 3: this week. */
  priority: 1 | 2 | 3;
  title: string;
  why: string;
  /** Where in the panel to do it; null: the team's report in Vela's HQ. */
  href: string | null;
  action: string;
};

type TaskState = { _id: string; state: "done" | "snoozed"; until: Date; by: string; at: Date };
const states = () => database().collection<TaskState>("vela_tasks");

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const hoursAgo = (iso: string) => (Date.now() - Date.parse(iso)) / HOUR;
const n = (v: number) => v.toLocaleString("en-US");
const who = (r: { company: string; country: string }) => `${r.company && !r.company.includes("@") ? r.company : "a buyer"}${r.country ? `, ${r.country}` : ""}`;
const short = (s: string, max = 70) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

/** Where each team's work is done in the panel, for tasks that point at a whole area. */
const HOME: Record<TeamId, string | null> = {
  marketing: "/admin/marketing",
  conversion: "/admin/visitors",
  markets: "/admin/visitors",
  trending: "/admin/products",
  catalogue: "/admin/products",
  showcase: "/admin/pages",
  seasons: "/admin/seasons",
  web: "/admin/visitors",
  desk: "/admin/inquiries",
  care: "/admin/inquiries",
  engineering: null,
};

/** Every task the data calls for now, before the admin's done and snoozed ones are taken out. */
export function tasksFrom(d: PanelData, h: HealthSummary | null, insights: VelaInsights | null): Task[] {
  const out: Task[] = [];
  const add = (t: Task) => !out.some((x) => x.id === t.id) && out.push(t);

  for (const r of d.inquiries) {
    const age = hoursAgo(r.createdAt);
    const lastDesk = r.messages.filter((m) => m.from === "desk").at(-1)?.at ?? r.details?.sentAt ?? null;
    const lastBuyer = [...r.buyerResponses.map((b) => b.at), ...r.messages.filter((m) => m.from !== "desk").map((m) => m.at)].sort().at(-1) ?? null;

    // the desk's own email to the buyer failed
    if (r.details?.lastError)
      add({ id: `mail-failed:${r.ref}`, team: "desk", priority: 1, title: `Resend the details to ${r.ref}`, why: `The email to ${who(r)} failed: ${short(r.details.lastError, 90)}`, href: `/admin/inquiries/requests/${r.ref}`, action: "Open the response page" });

    if (r.status === "new") {
      if (r.request && !r.details?.sentAt)
        add({
          id: `send-details:${r.ref}`,
          team: "desk",
          priority: age >= DUE_HOURS ? 1 : 2,
          title: `Send prices and terms to ${r.ref}`,
          why: `${who(r)} asked by email ${Math.round(age)} h ago${r.styles.length ? ` for ${short(r.styles.join(", "), 60)}` : ""}`,
          href: `/admin/inquiries/requests/${r.ref}`,
          action: "Prepare the details",
        });
      else
        add({
          id: `reply:${r.ref}`,
          team: "desk",
          priority: age >= DUE_HOURS ? 1 : 2,
          title: age >= DUE_HOURS ? `Reply to ${r.ref}: overdue` : `Reply to ${r.ref}`,
          why: `${who(r)} · ${n(r.pairs)} pairs · ${age >= DUE_HOURS ? `waiting ${Math.round(age)} h, past the ${DUE_HOURS} h mark` : `${Math.max(1, Math.round(DUE_HOURS - age))} h left before it's overdue`}`,
          href: `/admin/inquiries/${r.ref}`,
          action: "Open the inquiry",
        });
      continue;
    }

    // the buyer answered (on their quote page or by email) after the desk's last word
    if (lastBuyer && (!lastDesk || lastBuyer > lastDesk) && r.status !== "won" && r.status !== "lost") {
      const said = r.buyerResponses.at(-1);
      const what = said?.action === "accept" ? "accepted the quote" : said?.action === "samples" ? "asked for samples" : "wrote back";
      add({ id: `answered:${r.ref}:${lastBuyer.slice(0, 16)}`, team: "care", priority: 1, title: `${r.ref}: the buyer ${what}`, why: `${who(r)} · ${Math.round(hoursAgo(lastBuyer))} h ago, no answer from the desk yet`, href: `/admin/inquiries/${r.ref}`, action: "Answer them" });
      continue;
    }

    // a quote that went quiet
    const sent = r.details?.sentAt ?? lastDesk;
    if ((r.status === "quoted" || r.status === "replied") && sent && hoursAgo(sent) > 5 * 24 && !r.followup?.deskAt)
      add({
        id: `follow-up:${r.ref}`,
        team: "care",
        priority: hoursAgo(sent) > 10 * 24 ? 2 : 3,
        title: `Follow up ${r.ref}`,
        why: `${r.status === "quoted" ? "Quote" : "Reply"} sent ${Math.round(hoursAgo(sent) / 24)} days ago to ${who(r)}, no answer since`,
        href: `/admin/inquiries/${r.ref}`,
        action: "Write a follow-up",
      });
  }

  // the site itself
  for (const e of h?.topErrors.slice(0, 2) ?? [])
    add({ id: `js-error:${e.path}:${e.message.slice(0, 40)}`, team: "engineering", priority: e.n >= 10 ? 2 : 3, title: `Fix a JavaScript error on ${e.path}`, why: `“${short(e.message, 80)}”, ${n(e.n)} times in 7 days`, href: null, action: "See the report" });
  for (const p of h?.slowPages.filter((x) => x.lcp > 4000).slice(0, 2) ?? [])
    add({ id: `slow:${p.path}`, team: "engineering", priority: 3, title: `Speed up ${p.path}`, why: `Main content takes ${(p.lcp / 1000).toFixed(1)} s to appear for most visitors (${n(p.n)} readings)`, href: null, action: "See the report" });

  // the catalogue: listings buyers look at but that aren't finished, and styles looked at but never asked for
  const stats = (id: string) => d.styleStats?.[id];
  const items = d.products.map((r) => toItem(r, d.content.products[r.id])).filter((p) => p.live);
  const incomplete = items
    .map((p) => ({ p, q: quality(p), views: stats(p.id)?.views ?? 0 }))
    .filter((x) => x.q.score < 100 && x.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);
  for (const { p, q, views } of incomplete)
    add({ id: `listing:${p.id}`, team: "catalogue", priority: 3, title: `Finish the listing for ${p.name}`, why: `${n(views)} views in 30 days; missing: ${q.missing.join(", ").toLowerCase()}`, href: `/admin/products/${p.id}`, action: "Edit the style" });
  const ignored = items
    .filter((p) => stats(p.id)?.flags.includes("looked-not-asked"))
    .sort((a, b) => (stats(b.id)?.views ?? 0) - (stats(a.id)?.views ?? 0))
    .slice(0, 2);
  for (const p of ignored)
    add({ id: `ignored:${p.id}`, team: "trending", priority: 3, title: `${p.name}: looked at, never asked for`, why: `${n(stats(p.id)?.views ?? 0)} views and no inquiries in 30 days: check its photos, words and badge`, href: `/admin/products/${p.id}`, action: "Review the style" });

  // what buyers searched for and didn't find
  const missed = (d.visitors?.searches ?? []).filter((s) => s.found === 0 && s.n >= 2).slice(0, 2);
  for (const s of missed)
    add({ id: `search:${s.q.toLowerCase()}`, team: "web", priority: 3, title: `Buyers searched “${short(s.q, 40)}” and found nothing`, why: `${n(s.n)} searches in 7 days: add the style, or a tag so an existing one shows`, href: "/admin/products", action: "Open Products" });

  // any team that needs the admin but has no task of its own above: its headline
  for (const t of TEAMS) {
    const ins = insights?.teams[t.id];
    if (ins?.status === "attention" && !out.some((x) => x.team === t.id))
      add({ id: `team:${t.id}:${ins.headline.slice(0, 50)}`, team: t.id, priority: 3, title: ins.headline, why: ins.findings[0] ?? t.mission, href: HOME[t.id], action: HOME[t.id] ? `Open ${TEAM_BY_ID[t.id].short}` : "See the report" });
  }
  return out.sort((a, b) => a.priority - b.priority);
}

export type WorkQueue = { tasks: Task[]; hidden: number; doneToday: number };

/** The open tasks for the active teams: done and snoozed ones left out until their time is up. */
export async function workQueue(insights: VelaInsights | null, paused: TeamId[]): Promise<WorkQueue> {
  const [d, h] = await Promise.all([panelData(), healthSummary().catch(() => null)]);
  const all = tasksFrom(d, h, insights).filter((t) => !paused.includes(t.team));
  if (!dbReady()) return { tasks: all, hidden: 0, doneToday: 0 };
  const now = new Date();
  const saved = await states()
    .find({ _id: { $in: all.map((t) => t.id) } })
    .toArray()
    .catch(() => []);
  const off = new Set(saved.filter((s) => s.until > now).map((s) => s._id));
  const doneToday = await states()
    .countDocuments({ state: "done", at: { $gte: new Date(now.getTime() - DAY) } })
    .catch(() => 0);
  return { tasks: all.filter((t) => !off.has(t.id)), hidden: off.size, doneToday };
}

/** Done hides a task for a week (it comes back only if the data still calls for it then); snoozed, until tomorrow. */
export async function setTask(id: string, state: "done" | "snoozed" | "open", by: string) {
  if (state === "open") return void (await states().deleteOne({ _id: id }));
  const until = new Date(Date.now() + (state === "done" ? 7 : 1) * DAY);
  await states().updateOne({ _id: id }, { $set: { state, until, by, at: new Date() } }, { upsert: true });
}
