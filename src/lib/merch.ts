/*
 * Which styles the home page puts forward, and in what order: the "styles buyers reorder" deck (Hot products), "New & Now"
 * (the arrivals list), each season's edit, and the order of featured styles across the site. Set in the admin panel (Pages → Home
 * → the section, or Products → Arrange); until then, the built-in way below.
 *
 * The site and the admin panel resolve each list with the same functions: the site from the live catalogue and the
 * saved lists, the panel from its drafts, so what the panel previews is what the page will show.
 */

import { live, merchList, seasonEditIds } from "./content/live";
import type { Merch, NewNow, NewNowPage } from "./content/model";
import { builtIn, LINE_LABEL, MOQ_PAIRS, PACK, products, type Product, type ProductLine } from "./products";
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
/** What makes a style new, and how much each sign counts. `isNew`: one of the first three (featured alone isn't new). */
function freshness(p: Product) {
  const signals: [hit: boolean, weight: number, why: string][] = [
    [p.badge === "New", 6, "Marked New"],
    [!builtIn(p.id), 5, "Added in the panel"],
    [DEFAULT_ARRIVALS.includes(p.slug), 3, "Built-in pick"],
    [!!p.featured, 2, "Featured"],
  ];
  const hits = signals.filter(([hit]) => hit);
  return { fresh: hits.reduce((n, [, w]) => n + w, 0), why: hits.map(([, , w]) => w), isNew: signals.slice(0, 3).some(([hit]) => hit) };
}

export function smartNewNow<T extends Product>(season: SeasonId, from: T[], o: { count: number; season: boolean; skip?: string[] }): SmartPick<T>[] {
  if (o.count <= 0) return [];
  const skip = new Set(o.skip ?? []);
  const rated = from.flatMap((p) => {
    if (skip.has(p.id)) return [];
    const fit = o.season ? seasonScore(p, season) : 0;
    if (o.season && fit < 0) return [];
    const { fresh, why } = freshness(p);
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

/* ---------- The New & Now page: /catalog?new=1 (Pages → New & Now page) ---------- */

export const NEW_NOW_PATH = "/catalog?new=1";
/** The most styles the page's own list holds. */
export const NEW_NOW_PAGE_MAX = 60;
export type NewNowSource = NonNullable<NewNowPage["source"]>;

/** The page's words as built: what shows while the admin leaves a box empty. */
export const NEW_NOW_PAGE_BUILT = {
  h1: "New & Now.",
  text: `The newest styles in the range, picked for the season. Sold by the ${PACK}-pair case, from ${MOQ_PAIRS} pairs per style.`,
  title: "New wholesale footwear: New & Now",
  description: `New wholesale shoes and boots for women, men and kids: the latest styles in the range, from ${MOQ_PAIRS} pairs per style, ${PACK} pairs per case. Samples in 10 days.`,
};

/** The page's settings, filled out ("" for a word left as built). `m` defaults to the live site's; the panel passes its draft. */
export function newNowPageSettings(m: Partial<Merch> | undefined = live()?.merch) {
  const s = m?.newNowPage;
  return {
    source: s?.source ?? "section",
    ids: s?.ids ?? [],
    h1: s?.h1?.trim() ?? "",
    text: s?.text?.trim() ?? "",
    title: s?.title?.trim() ?? "",
    description: s?.description?.trim() ?? "",
  } satisfies Required<NewNowPage>;
}

/** The words the page shows: the admin's, else its own. */
export function newNowPageWords(m: Partial<Merch> | undefined = live()?.merch) {
  const o = newNowPageSettings(m);
  return { h1: o.h1 || NEW_NOW_PAGE_BUILT.h1, text: o.text || NEW_NOW_PAGE_BUILT.text, title: o.title || NEW_NOW_PAGE_BUILT.title, description: o.description || NEW_NOW_PAGE_BUILT.description };
}

/**
 * Every style that counts as new (marked New, added in the panel, a built-in pick), newest-looking first; with the
 * section's season rule on, the season's best fits lead (none are left out: the page is the whole new range).
 */
export function allNewStyles<T extends Product>(season: SeasonId, from: T[], useSeason: boolean): SmartPick<T>[] {
  return from
    .flatMap((p) => {
      const f = freshness(p);
      if (!f.isNew) return [];
      const fit = useSeason ? seasonScore(p, season) : 0;
      const why = [...f.why];
      if (useSeason && fit >= IN_SEASON) why.push(`Suits ${SEASONS[season].name.toLowerCase()}`);
      return [{ p, why, score: f.fresh + fit }];
    })
    .sort((a, b) => b.score - a.score)
    .map(({ p, why }) => ({ p, why }));
}

/**
 * What the New & Now page lists, in order. section: the home section's styles (what it showed before this setting).
 * new: every new style. pick: the admin's list. When "new" or "pick" names no live style, the section's styles show,
 * so the page is never empty (`fallback`). `section` lets the panel pass the section as its draft shows it.
 */
export function newNowPageList<T extends Product>(
  season: SeasonId,
  m: Partial<Merch> | undefined = live()?.merch,
  from: T[] = products as T[],
  section: () => T[] = () => arrivalsList(season, m?.arrivals ?? [], from, newNowSettings(m)),
): { rows: T[]; why: Record<string, string[]>; fallback: boolean } {
  const o = newNowPageSettings(m);
  if (o.source === "pick") {
    const own = pick(o.ids, from, "id").slice(0, NEW_NOW_PAGE_MAX);
    if (own.length) return { rows: own, why: {}, fallback: false };
  }
  if (o.source === "new") {
    const all = allNewStyles(season, from, newNowSettings(m).season);
    if (all.length) return { rows: all.map((r) => r.p), why: Object.fromEntries(all.map((r) => [r.p.id, r.why])), fallback: false };
  }
  return { rows: section(), why: {}, fallback: o.source !== "section" };
}
