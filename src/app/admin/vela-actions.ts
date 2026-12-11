"use server";

import { audit, requireAdmin } from "@/lib/admin/auth";
import { dbReady } from "@/lib/leads/db";
import { answer, liveLine, type Turn } from "@/lib/vela/brain";
import { getVelaInsights } from "@/lib/vela/insights";
import { getPausedTeams, setTeamsActive } from "@/lib/vela/team-state";
import { isTeamId, routeQuestion, TEAM_BY_ID, TEAMS, type TeamId } from "@/lib/vela/teams";
import type { Link } from "@/lib/vela/tools";
import { setTask, workQueue, type WorkQueue } from "@/lib/vela/work";

/* Vela's HQ, as server actions: each checks the admin first. Vela only reads; team switches and ticking off tasks are
 * the admin's own choices, saved and audited. */

const EMPTY: WorkQueue = { tasks: [], hidden: 0, doneToday: 0 };

/** The live figures for every team, which teams are off, and today's work. */
export async function velaInsightsAction() {
  await requireAdmin("vela");
  const [insights, paused] = await Promise.all([getVelaInsights(), getPausedTeams()]);
  const queue = await workQueue(insights, paused).catch((e) => (console.error("[vela] work queue", e), EMPTY));
  return { insights, paused, queue };
}

export type VelaAnswer =
  | { ok: true; text: string; team: TeamId; teamName: string; model: string; live: string; links: Link[]; used: string[] }
  | { ok: false; error: string };

/** A question for Vela. `team` asks one team directly; otherwise the question is routed by its words. */
export async function velaAskAction(input: { message: string; history?: Turn[]; team?: string; greeting?: boolean }): Promise<VelaAnswer> {
  const who = await requireAdmin("vela");
  const message = String(input?.message ?? "").trim().slice(0, 2000);
  if (!message) return { ok: false, error: "Ask Vela something first." };
  const history = (Array.isArray(input.history) ? input.history : [])
    .filter((h) => h && (h.role === "user" || h.role === "assistant") && typeof h.content === "string" && h.content.trim())
    .slice(-6);
  try {
    const [insights, paused] = await Promise.all([getVelaInsights(), getPausedTeams()]);
    const asked = isTeamId(input.team) ? input.team : null;
    let team = asked ?? routeQuestion(message);
    const live = liveLine(insights);
    if (paused.includes(team)) {
      if (asked && !input.greeting) {
        const name = TEAM_BY_ID[team].name;
        return { ok: true, text: `The ${name} team is switched off, so they have no report. Turn the team on and ask me again.`, team, teamName: name, model: "Vela", live, links: [], used: [] };
      }
      team = TEAMS.find((t) => !paused.includes(t.id))?.id ?? team;
    }
    const first = who.admin.name.split(/\s+/)[0] || "there";
    let read: Promise<WorkQueue> | null = null;
    const queue = () => (read ??= workQueue(insights, paused).catch(() => EMPTY));
    const r = await answer({ message, history, team, insights, paused, admin: first, greeting: !!input.greeting, queue });
    return { ok: true, text: r.text, team: r.team, teamName: TEAM_BY_ID[r.team].name, model: r.model, live, links: r.links, used: r.used };
  } catch (e) {
    console.error("[vela] ask", e);
    return { ok: false, error: "Vela couldn't answer just now. Try again in a moment." };
  }
}

/** Switch a team (or every team) on or off for every admin. */
export async function velaTeamAction(team: string, active: boolean): Promise<{ ok: true; paused: TeamId[] } | { ok: false; error: string }> {
  const who = await requireAdmin("vela");
  if (typeof active !== "boolean" || !(team === "all" || isTeamId(team))) return { ok: false, error: "Unknown team." };
  try {
    const paused = await setTeamsActive(team === "all" ? "all" : [team], active, who.admin.email);
    if (dbReady())
      await audit({
        adminId: who.admin._id,
        email: who.admin.email,
        action: "vela_team",
        detail: `${team === "all" ? "All teams" : TEAM_BY_ID[team].name} ${active ? "on" : "off"}`,
      }).catch(() => {});
    return { ok: true, paused };
  } catch (e) {
    console.error("[vela] team switch", e);
    return { ok: false, error: "Couldn't save the team switch. Try again." };
  }
}

const TASK_ID = /^[a-z-]+:[^\n]{1,160}$/;

/** Tick a task off (hidden for a week), snooze it until tomorrow, or put it back. */
export async function velaTaskAction(id: string, state: "done" | "snoozed" | "open"): Promise<{ ok: true } | { ok: false; error: string }> {
  const who = await requireAdmin("vela");
  if (typeof id !== "string" || !TASK_ID.test(id) || !["done", "snoozed", "open"].includes(state)) return { ok: false, error: "Unknown task." };
  if (!dbReady()) return { ok: false, error: "Connect the database to keep track of tasks." };
  try {
    await setTask(id, state, who.admin.email);
    await audit({ adminId: who.admin._id, email: who.admin.email, action: "vela_task", detail: `${state}: ${id}` }).catch(() => {});
    return { ok: true };
  } catch (e) {
    console.error("[vela] task", e);
    return { ok: false, error: "Couldn't save that. Try again." };
  }
}
