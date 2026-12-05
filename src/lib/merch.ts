/*
 * Which styles the home page puts forward, and in what order: the "styles buyers reorder" deck (Hot products), "New & Now"
 * (the arrivals list), each season's edit, and the order of featured styles across the site. Set in the admin panel (Pages → Home
 * → the section, or Products → Arrange); until then, the built-in way below.
 *
 * The site and the admin panel resolve each list with the same functions: the site from the live catalogue and the
 * saved lists, the panel from its drafts, so what the panel previews is what the page will show.
 */

import { live, merchList, seasonEditIds } from "./content/live";
import type { Merch, NewNow } from "./content/model";
import { builtIn, LINE_LABEL, products, type Product, type ProductLine } from "./products";
import { SEASONS, type SeasonId } from "./season";
import { IN_SEASON, inSeason, seasonPicks, seasonScore } from "./season-products";

/** The built-in lists, by address. */
export const DEFAULT_HOT = ["nord", "mira", "mira-tall", "ember", "maple", "cedar", "raven", "sable"];
export const DEFAULT_ARRIVALS = ["eclipse", "midnight", "flurry", "puffin", "scarlet", "merlot", "onyx", "storm", "tundra"];

export const MAX_HOT = 12;
export const MAX_ARRIVALS = 10;
/** The season's edit: how many styles it holds, chosen or automatic. */
export const SEASON_EDIT = 6;
/** The automatic Hot products deck's size. */
export const HOT_DECK = DEFAULT_HOT.length;

type Style = Pick<Product, "id" | "slug">;
const pick = <T extends Style>(ids: string[], from: T[], by: "id" | "slug") => ids.map((x) => from.find((p) => p[by] === x)).filter((p): p is T => !!p);

/** The admin's list for this section (live styles only, in their order), or null to use the built-in way. */
export function chosen(k: "hot" | "arrivals"): Product[] | null {
  const ids = merchList(k);
  return ids.length ? pick(ids, products, "id") : null;
}

export const defaultHot = () => pick(DEFAULT_HOT, products, "slug");
export const defaultArrivals = () => pick(DEFAULT_ARRIVALS, products, "slug");

/** Hot products, automatic: the season's in-season styles first (best first), topped up from the reorder list. */
export function autoHot<T extends Product>(season: SeasonId, from: T[]): T[] {
  const fresh = (seasonPicks(season, HOT_DECK, from) as T[]).filter((p) => inSeason(p, season));
  return [...fresh, ...pick(DEFAULT_HOT, from, "slug").filter((p) => !fresh.includes(p))].slice(0, HOT_DECK);
}
/** New & Now, automatic: the smart picks with the standard rules. */
export const autoArrivals = <T extends Product>(season: SeasonId, from: T[]): T[] =>
  smartNewNow(season, from, { count: DEFAULT_ARRIVALS.length, season: true }).map((r) => r.p);
/** The season's edit, automatic: its best styles, one per kind first. */
export const autoSeasonEdit = <T extends Product>(season: SeasonId, from: T[]): T[] => seasonPicks(season, SEASON_EDIT, from) as T[];

/** A chosen list (ids) as styles, kept to its size; when it names no live style, the automatic list instead. */
function listOr<T extends Product>(ids: string[], from: T[], max: number, auto: () => T[]) {
  const own = pick(ids, from, "id").slice(0, max);
  return own.length ? own : auto();
}

/** What each of the home page's product showcases shows. Defaults: the live site; the panel passes its drafts. */
export const hotList = <T extends Product>(season: SeasonId, ids: string[] = merchList("hot"), from: T[] = products as T[]) => listOr(ids, from, MAX_HOT, () => autoHot(season, from));
/** New & Now as the page shows it: the pinned styles, then the smart picks (see newNowParts). */
export const arrivalsList = <T extends Product>(season: SeasonId, ids: string[] = merchList("arrivals"), from: T[] = products as T[], o: Required<NewNow> = newNowSettings()) => {
  const { pinned, smart } = newNowParts(season, o, ids, from);
  return [...pinned, ...smart.map((r) => r.p)];
};
export const seasonEditList = <T extends Product>(season: SeasonId, ids: string[] = seasonEditIds(season), from: T[] = products as T[]) =>
  listOr(ids, from, SEASON_EDIT, () => autoSeasonEdit(season, from));

/* ---------- New & Now: how the section fills itself (Pages → Home → New & Now) ---------- */

export const NEW_NOW_MIN = 4;
export const NEW_NOW_LABEL = "New & Now";
const LINES: ProductLine[] = ["women", "men", "kids"];

/**
 * The section's settings, filled out. With none saved it keeps behaving as before: the chosen list when there is one,
 * the smart picks when there isn't. `m` defaults to the live site's; the admin panel passes its draft.
 */
export function newNowSettings(m: Partial<Merch> | undefined = live()?.merch): Required<NewNow> {
  const s = m?.newNow;
  return {
    mode: s?.mode ?? (m?.arrivals?.length ? "pick" : "smart"),
    count: Math.min(MAX_ARRIVALS, Math.max(NEW_NOW_MIN, Math.round(s?.count ?? DEFAULT_ARRIVALS.length))),
    season: s?.season ?? true,
    noRepeats: s?.noRepeats ?? true,
    nav: s?.nav ?? true,
    navLabel: s?.navLabel?.trim() ?? "",
  };
}

/** A smart pick and the reasons it was picked, which the admin panel shows beside it. */
export type SmartPick<T extends Product = Product> = { p: T; why: string[] };

/**
 * The smart picks. What makes a style "new": marked New, added in the admin panel, one of the built-in New & Now
 * picks, featured. With `season` on, styles that don't suit the visitor's season are left out and the best fits lead.
 * The new styles come first, best score first; if there aren't enough, the rest of the range tops the row up. Every
 * line with a style to offer gets at least one place, taken from the line with the most.
 */
export function smartNewNow<T extends Product>(season: SeasonId, from: T[], o: { count: number; season: boolean; skip?: string[] }): SmartPick<T>[] {
  if (o.count <= 0) return [];
  const skip = new Set(o.skip ?? []);
  const curated = new Set(DEFAULT_ARRIVALS);
  const rated = from.flatMap((p) => {
    if (skip.has(p.id)) return [];
    const fit = o.season ? seasonScore(p, season) : 0;
    if (o.season && fit < 0) return [];
    // what makes it new, and how much each counts
    const signals: [hit: boolean, weight: number, why: string][] = [
      [p.badge === "New", 6, "Marked New"],
      [!builtIn(p.id), 5, "Added in the panel"],
      [curated.has(p.slug), 3, "Built-in pick"],
      [!!p.featured, 2, "Featured"],
    ];
    const hits = signals.filter(([hit]) => hit);
    const fresh = hits.reduce((n, [, w]) => n + w, 0);
    const why = hits.map(([, , w]) => w);
    if (o.season && fit >= IN_SEASON) why.push(`Suits ${SEASONS[season].name.toLowerCase()}`);
    return [{ p, why, fresh, score: fresh + fit }];
  });
  const best = (a: { score: number }, b: { score: number }) => b.score - a.score;
  const ranked = [...rated.filter((r) => r.fresh > 0).sort(best), ...rated.filter((r) => r.fresh === 0).sort(best)];
  const top = ranked.slice(0, o.count);
  for (const line of LINES) {
    if (top.some((r) => r.p.line === line)) continue;
    const add = ranked.find((r) => r.p.line === line && !top.includes(r));
    const crowded = LINES.map((l) => ({ l, n: top.filter((r) => r.p.line === l).length })).sort((a, b) => b.n - a.n)[0];
    if (!add || !crowded || crowded.n < 2) continue;
    top[top.findLastIndex((r) => r.p.line === crowded.l)] = { ...add, why: [...add.why, `Keeps ${LINE_LABEL[line]} in the row`] };
  }
  return top.map((r) => ({ p: r.p, why: r.why.length ? r.why : [o.season ? `Tops up for ${SEASONS[season].name.toLowerCase()}` : "Tops up the row"] }));
}

/**
 * What New & Now shows, in two parts: the styles the admin pinned (merch.arrivals) and the smart picks after them.
 * smart: no pins. pick: only the pins (the smart picks when no pinned style is live, so the row is never empty).
 * mix: the pins first, smart picks filling up to the count. `hot` is what Hot products shows, left out with noRepeats.
 */
export function newNowParts<T extends Product>(season: SeasonId, o: Required<NewNow>, ids: string[], from: T[], hot: string[] = hotList(season, undefined, from).map((p) => p.id)) {
  const avoid = o.noRepeats ? hot : [];
  const pins = o.mode === "smart" ? [] : pick(ids, from, "id").slice(0, o.mode === "mix" ? o.count : MAX_ARRIVALS);
  if (o.mode === "pick" && pins.length) return { pinned: pins, smart: [] as SmartPick<T>[] };
  return { pinned: pins, smart: smartNewNow(season, from, { count: o.count - pins.length, season: o.season, skip: [...avoid, ...pins.map((p) => p.id)] }) };
}
