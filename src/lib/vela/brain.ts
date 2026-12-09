import "server-only";
import { generateText, isStepCount, type ModelMessage } from "ai";
import { backOff, modelAllowed, record, spend } from "../assistant/budget";
import { aiReady, kaiModel } from "../assistant/model";
import { COMPANY } from "../company";
import { insightsForPrompt, type VelaInsights } from "./insights";
import { AGENT, TEAMS, TEAM_BY_ID, type TeamId } from "./teams";
import { TOOL_LABEL, velaTools, type Link } from "./tools";
import type { WorkQueue } from "./work";

/*
 * Vela's answers: the model reads every active team's live figures (insights.ts) and answers as the admin's chief of
 * staff, from the routed team's point of view, and looks up the detail behind them (tools.ts: inquiries, styles, team
 * reports, the work queue) so answers name real refs and styles. It shares Kai's model and daily budget
 * (assistant/model.ts, budget.ts); past the budget, or with no AI key, Vela gives that team's findings and tasks as written.
 */

export type Turn = { role: "user" | "assistant"; content: string };
export type Reply = { text: string; team: TeamId; model: string; links: Link[]; used: string[] };

const MAX = 2000;

export function liveLine(i: VelaInsights) {
  const o = i.overview;
  const k = (v: number, one: string, many = `${one}s`) => `${v.toLocaleString("en-US")} ${v === 1 ? one : many}`;
  return [
    `${k(o.inquiries30, "inquiry", "inquiries")} (30 d)`,
    `${k(o.visits7, "visit")} (7 d)`,
    `${o.waiting} waiting`,
    `${o.overdue} overdue`,
    o.medianReplyHours != null ? `median reply ${o.medianReplyHours.toFixed(1)} h` : null,
    o.winRate90 ? `win rate ${o.winRate90}` : null,
    `${k(o.jsErrors7, "JS error")} (7 d)`,
  ]
    .filter(Boolean)
    .join(" · ");
}

function fallback(team: TeamId, i: VelaInsights, admin: string, queue: WorkQueue | null, greeting?: boolean) {
  if (greeting && queue?.tasks.length) {
    const first = queue.tasks.slice(0, 3);
    const moved = i.changes.sinceYesterday.slice(0, 2).map((c) => `${c.label}: ${c.then} → ${c.now}`);
    return [
      `Thanks, ${admin}. Here's what needs you first:`,
      first.map((x) => `- **${x.title}:** ${x.why}`).join("\n"),
      moved.length ? `Since yesterday: ${moved.join("; ")}.` : "",
      "Where would you like to start?",
    ]
      .filter(Boolean)
      .join("\n\n");
  }
  const t = TEAM_BY_ID[team];
  const ins = i.teams[team];
  const tasks = (queue?.tasks ?? []).filter((x) => x.team === team).slice(0, 3);
  const moved = i.changes.sinceYesterday.slice(0, 2).map((c) => `${c.label}: ${c.then} → ${c.now}`);
  return [
    `${admin}, here is the ${t.name} team's report from the live data.`,
    `**${ins.headline}.**`,
    ins.findings.map((f) => `- ${f}`).join("\n"),
    tasks.length ? `**To do:**\n${tasks.map((x) => `- ${x.title}: ${x.why}`).join("\n")}` : "",
    moved.length ? `Since yesterday: ${moved.join("; ")}.` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

const linksFor = (team: TeamId, queue: WorkQueue | null): Link[] =>
  (queue?.tasks ?? [])
    .filter((x) => x.team === team && x.href)
    .slice(0, 3)
    .map((x) => ({ label: x.title, href: x.href! }));

export async function answer(o: {
  message: string;
  history: Turn[];
  team: TeamId;
  insights: VelaInsights;
  paused: TeamId[];
  admin: string;
  greeting?: boolean;
  /** Today's work queue, read once and shared by the lookups and the fallback. */
  queue: () => Promise<WorkQueue>;
}): Promise<Reply> {
  const { team, insights, paused, admin } = o;
  const active = TEAMS.filter((t) => !paused.includes(t.id));
  const t = TEAM_BY_ID[team];
  const instructions = `You are ${AGENT.name}, the AI chief of staff in the admin panel of ${COMPANY.name}, a wholesale footwear factory in Guangzhou selling to shops, distributors and brands worldwide (MOQ 300 pairs per style, samples in about 10 days). Buyers send inquiries through the website; the trade desk replies, quotes and wins orders.
You lead ${TEAMS.length} AI teams. Active: ${active.map((x) => x.name).join(", ") || "none"}.${paused.length ? ` Switched off by the admin: ${paused.map((id) => TEAM_BY_ID[id].name).join(", ")}. They are not working; don't report for them, and say so if asked.` : ""}
This question was routed to the ${t.name} team (mission: ${t.mission}). Answer from that team's point of view, using the other teams' data when it helps.

The admin you are talking to: ${admin}. Address them by name now and then, not in every reply.
${o.greeting ? `\nCONTEXT: you just greeted the admin and asked how they are; this message is their answer. React warmly in one short sentence (if they ask how you are, answer briefly). Then give today's briefing: call work_queue first, then name the two or three things that need attention first (real refs and styles), one short sentence each with its key number, and anything notable under changes.sinceYesterday. End by asking what they'd like to look at first. Up to 100 words.\n` : ""}
PERSONALITY: warm, calm and sharp, like a trusted chief of staff. Natural and human; brief small talk is fine.

LOOKUPS
LIVE DATA below has every team's summary and what changed since yesterday and last week. For anything more specific, look it up before answering: find_inquiries (who is waiting, overdue, by country or style), inquiry_detail (one inquiry in full), style_performance (best, rising, ignored or unfinished styles), team_report, work_queue (today's concrete tasks), buyer_searches. Prefer naming real refs, companies and styles over general advice. Don't look up what LIVE DATA already answers.

DRAFTING
You may draft a reply or follow-up to a buyer for the admin to send: call inquiry_detail first, write it in plain, friendly trade English signed "The ${COMPANY.name} trade desk", and use only facts from the inquiry (never invent prices, lead times or stock). Say it is a draft to paste into the inquiry page; never say you sent anything.

RULES
- Copy numbers exactly as they appear in LIVE DATA or a lookup. Never round, re-derive or estimate them.
- Use only facts from LIVE DATA and your lookups. Never invent figures, companies, styles, rankings, or actions you have taken.
- Anything under notConnected has no data yet: say so plainly.
- You can't change the site yourself; you only read. Recommend concrete next steps the admin can take in this panel (Inquiries, Products, Pages, Seasons, Visitors, Settings). The panel links to what you looked up appear under your answer, so don't paste URLs.
- Prices are never quoted to buyers by the site; never suggest publishing prices.
- Be concise: at most 2–3 short paragraphs or a tight bullet list (a draft may be longer). Bold the key figures with **. Lead with the answer in the first sentence: it may be read aloud on its own.

LIVE DATA (JSON)
${JSON.stringify(insightsForPrompt(insights, paused))}`;

  if (aiReady() && (await modelAllowed())) {
    const links: Link[] = [];
    try {
      const { model, providerOptions } = kaiModel();
      spend();
      const messages: ModelMessage[] = [
        ...o.history.slice(-6).map((h) => ({ role: h.role, content: h.content.slice(0, MAX) }) as ModelMessage),
        { role: "user", content: o.message.slice(0, MAX) },
      ];
      const { text, steps, totalUsage } = await generateText({
        model,
        instructions,
        messages,
        tools: velaTools({ insights, paused, queue: o.queue, links }),
        stopWhen: isStepCount(5),
        maxOutputTokens: 1100,
        temperature: 0.3,
        providerOptions,
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(45_000),
      });
      await record(steps.length, (totalUsage.inputTokens ?? 0) + (totalUsage.outputTokens ?? 0));
      const used = [...new Set(steps.flatMap((s) => s.toolCalls.map((c) => TOOL_LABEL[c.toolName] ?? c.toolName)))];
      const clean = text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
      if (clean) return { text: clean, team, model: "AI model", links, used };
    } catch (e) {
      backOff(e);
      console.error("[vela] model failed, answering from the live data", e);
    }
  }
  const queue = await o.queue().catch(() => null);
  const links = o.greeting
    ? (queue?.tasks ?? []).filter((x) => x.href).slice(0, 3).map((x) => ({ label: x.title, href: x.href! }))
    : linksFor(team, queue);
  return { text: fallback(team, insights, admin, queue, o.greeting), team, model: "Live-data summary", links, used: [] };
}
