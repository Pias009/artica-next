/*
 * The buyer's order plan: when the shoes should be on the shelf, how many cases, and where they ship. The buyer desk
 * and its tools all read and write this one plan, so an answer given in one is already filled in on the next, and the
 * inquiry carries all of it. Pure (the store is lib/order-plan-store.ts).
 */

import { backPlan, fmtDate, load, marketOf } from "./buyer-desk";
import { MOQ_CASES, STEP_CASES } from "./products";

export type OrderPlan = {
  /** yyyy-mm-dd */
  shelf: string | null;
  cases: number | null;
  /** A country name from MARKET_COUNTRIES. */
  country: string | null;
};
export const EMPTY_PLAN: OrderPlan = { shelf: null, cases: null, country: null };

/** Where the order ships: the main markets first, then "Other" for anywhere else. */
export const SHIP_TO = [
  "United States",
  "Canada",
  "United Kingdom",
  "Germany",
  "France",
  "Netherlands",
  "Italy",
  "Spain",
  "Poland",
  "Australia",
  "New Zealand",
  "United Arab Emirates",
  "Saudi Arabia",
  "Japan",
  "South Korea",
  "Mexico",
  "Brazil",
  "Chile",
  "South Africa",
  "Other",
];

export const MAX_CASES = 1800;
export const clampCases = (n: number) => Math.min(MAX_CASES, Math.max(MOQ_CASES, Math.round(n / STEP_CASES) * STEP_CASES));
export const n0 = (n: number) => Math.round(n).toLocaleString("en-US");

export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromIsoDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** How the cases travel, in a sentence. */
export function loadVerdict(cases: number) {
  const l = load(cases);
  if (l.lcl) return `Ships in a shared container (LCL), about ${l.cbm.toFixed(1)} m³.`;
  const full = Math.round(l.fill * 100);
  return l.count > 1 ? `${l.count} × ${l.container.name}s, the last ${full}% full.` : `One ${l.container.name}, ${full}% full.`;
}

/** What was kept in the browser, made safe to use: a day that has passed, or anything unreadable, is dropped. */
export function readPlan(kept: unknown, today: Date): OrderPlan {
  const p = (kept && typeof kept === "object" ? kept : {}) as Partial<Record<keyof OrderPlan, unknown>>;
  const shelf = typeof p.shelf === "string" && /^\d{4}-\d{2}-\d{2}$/.test(p.shelf) && p.shelf >= isoDay(today) ? p.shelf : null;
  const cases = typeof p.cases === "number" && Number.isFinite(p.cases) ? clampCases(p.cases) : null;
  const country = typeof p.country === "string" && marketOf(p.country) ? p.country : null;
  return { shelf, cases, country };
}

/** The plan as the trade desk reads it in the inquiry; undefined while nothing is set. */
export function planNote(plan: OrderPlan, today: Date): string | undefined {
  const { shelf, cases, country } = readPlan(plan, today);
  const lines: string[] = [];
  if (shelf) {
    const steps = backPlan(fromIsoDay(shelf)).filter((m) => m.key !== "shelf" && m.date >= today);
    lines.push(`- On shelves by ${fmtDate(fromIsoDay(shelf), today)}.${steps.length ? ` ${steps.map((m) => `${m.label}: ${fmtDate(m.date, today)}`).join(", ")}.` : ""}`);
  }
  if (cases) {
    const l = load(cases);
    lines.push(`- ${n0(cases)} cases (${n0(l.pairs)} pairs), ${l.pallets} pallets, ${l.cbm.toFixed(1)} m³. ${loadVerdict(cases)}`);
  }
  if (country) lines.push(`- Shipping to ${country}: please quote ${marketOf(country)!.terms[0]}.`);
  return lines.length ? ["Order plan:", ...lines].join("\n") : undefined;
}
