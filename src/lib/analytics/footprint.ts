/*
 * The visitor log's rules, with no database or server in them so `npm test` can check them (tests/footprint.test.mjs):
 * where a visit came from, on what device, and how logged steps join up into visits with honest times.
 */

export type VisitKind = "view" | "search" | "inquiry" | "add" | "contact";
export type Device = "Desktop" | "Mobile" | "Tablet";

/** A gap this long with no sign of the visitor ends a visit; what comes after is a new one. */
export const VISIT_GAP = 30 * 60_000;
/** Open pages report in every minute (components/Track.tsx); after this long without a word, nobody is there. */
export const LIVE_FOR = 150_000;
/** The same for steps logged by the older tracker, which never reported in. */
const LIVE_FOR_OLD = 5 * 60_000;

/** Crawlers and tools. Cubot is a phone maker, not a bot. */
export const BOT = /(?<!cu)bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|embedly|monitor|curl|wget|python|axios|node-fetch/i;

// AI assistants and mail first: gemini.google.com and mail.google.com are not Google search
const HOSTS: [RegExp, string][] = [
  [/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|gemini\.google\.com|claude\.ai|copilot\.microsoft\.com)$/, "AI assistant"],
  [/^(mail|outlook)\.|^com\.google\.android\.gm$/, "Email"],
  [/(^|\.)google\./, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)(duckduckgo|yahoo|baidu|yandex|ecosia)\./, "Other search"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin\.android$/, "LinkedIn"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(facebook\.com|fb\.com)$/, "Facebook"],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "X"],
];
/** What a link's utm_source calls them. */
const TAGS: [RegExp, string][] = [
  [/chatgpt|openai|perplexity|gemini|claude|copilot/, "AI assistant"],
  [/google|adwords/, "Google"],
  [/bing|microsoft/, "Bing"],
  [/linkedin/, "LinkedIn"],
  [/instagram|^ig$/, "Instagram"],
  [/facebook|^fb$|^meta$/, "Facebook"],
  [/twitter|^x$/, "X"],
  [/mail|newsletter|resend/, "Email"],
];

/**
 * Where a visit came from: the link's own utm_source if it has one, else the referrer, else an ad click id. Apps and
 * mail programs send no referrer, so a tagged link is the only way to tell those from someone typing the address.
 */
export function sourceOf(referrer: string | undefined, ownHost: string, params?: URLSearchParams) {
  const utm = params?.get("utm_source")?.trim().toLowerCase();
  if (utm) return TAGS.find(([re]) => re.test(utm))?.[1] ?? (/mail/i.test(params?.get("utm_medium") ?? "") ? "Email" : "Other sites");
  const bare = (h: string) => h.replace(/:\d+$/, "").replace(/^www\./, "");
  let host = "";
  try {
    host = referrer ? bare(new URL(referrer).hostname) : "";
  } catch {}
  if (host && host !== bare(ownHost)) return HOSTS.find(([re]) => re.test(host))?.[1] ?? "Other sites";
  if (params?.has("gclid") || params?.has("gbraid") || params?.has("wbraid")) return "Google";
  if (params?.has("msclkid")) return "Bing";
  return "Direct";
}

export function deviceOf(ua: string, width: number): Device {
  if (/ipad|tablet|kindle|silk/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return "Tablet";
  if (/mobi|iphone|android/i.test(ua) || (width > 0 && width < 768)) return "Mobile";
  return "Desktop";
}

export type Step = {
  sid: string;
  kind: VisitKind;
  path: string;
  at: Date;
  /** Views: the page view's own id, time on screen so far, the last time the page reported in, and whether it was put away. */
  vid?: string;
  ms?: number;
  seen?: Date;
  away?: boolean;
};
export type Visit<S extends Step> = {
  /** The anonymous id and when this visit began: one person's morning and evening visits are two. */
  id: string;
  sid: string;
  /** Which of that id's visits this is, and how many there were. */
  nth: number;
  of: number;
  first: Date;
  /** The last sign of the visitor. */
  last: Date;
  live: boolean;
  steps: S[];
  /** Pages in order; the same page logged again in a row (a filter, a reload) is one. ms: null when nobody can know. */
  pages: { path: string; at: Date; ms: number | null }[];
  /** Time spent on the pages, or null when it was never measured. */
  ms: number | null;
};

const end = (s: Step) => Math.max(s.at.getTime(), s.seen?.getTime() ?? 0);

function visitOf<S extends Step>(steps: S[], now: number): Omit<Visit<S>, "nth" | "of"> {
  const views = steps.filter((s) => s.kind === "view");
  const lastStep = steps.reduce((a, s) => (end(s) >= end(a) ? s : a));
  const pages: Visit<S>["pages"] = [];
  views.forEach((v, i) => {
    // measured on the page; for the older log, the gap to whatever came next, which the last page doesn't have
    const until = views[i + 1]?.at.getTime() ?? Math.max(...steps.map((s) => s.at.getTime()));
    const ms = v.ms ?? (until > v.at.getTime() ? until - v.at.getTime() : null);
    const before = pages[pages.length - 1];
    if (before?.path === v.path) before.ms = before.ms === null && ms === null ? null : (before.ms ?? 0) + (ms ?? 0);
    else pages.push({ path: v.path, at: v.at, ms });
  });
  const known = pages.filter((p) => p.ms !== null);
  const quiet = now - end(lastStep);
  return {
    id: `${steps[0].sid}-${steps[0].at.getTime().toString(36)}`,
    sid: steps[0].sid,
    first: steps[0].at,
    last: new Date(end(lastStep)),
    live: !lastStep.away && quiet < (views.some((v) => v.vid) ? LIVE_FOR : LIVE_FOR_OLD),
    steps,
    pages,
    ms: known.length ? known.reduce((a, p) => a + p.ms!, 0) : null,
  };
}

/** Logged steps, in any order, joined into visits: newest first. */
export function toVisits<S extends Step>(log: S[], now: number): Visit<S>[] {
  const bySid = new Map<string, S[]>();
  for (const s of [...log].sort((a, b) => a.at.getTime() - b.at.getTime())) {
    const list = bySid.get(s.sid);
    if (list) list.push(s);
    else bySid.set(s.sid, [s]);
  }
  const out: Visit<S>[] = [];
  for (const steps of bySid.values()) {
    const parts: S[][] = [];
    let heard = -Infinity;
    for (const s of steps) {
      if (s.at.getTime() - heard > VISIT_GAP) parts.push([]);
      parts[parts.length - 1].push(s);
      heard = Math.max(heard, end(s));
    }
    parts.forEach((p, i) => out.push({ ...visitOf(p, now), nth: i + 1, of: parts.length }));
  }
  return out.sort((a, b) => b.last.getTime() - a.last.getTime());
}

/**
 * How far visits got along the buying path. n: visits that really did the step. stopped: of the visits that did the
 * step before, the percent that did neither this step nor any later one (many skip a step: a search result opens a style directly).
 */
export function funnelOf(visits: Visit<Step & { via?: string }>[]) {
  const did = visits.map((v) => [
    true,
    v.pages.some((p) => p.path === "/catalog"),
    v.pages.some((p) => p.path.startsWith("/products/")),
    v.steps.some((s) => s.kind === "inquiry"),
    v.steps.some((s) => s.kind === "contact" && s.via !== "signup"),
  ]);
  return [0, 1, 2, 3, 4].map((i) => {
    const before = i ? did.filter((d) => d[i - 1]) : [];
    const ended = before.filter((d) => !d.slice(i).some(Boolean)).length;
    return { n: did.filter((d) => d[i]).length, stopped: before.length ? Math.round((ended / before.length) * 100) : 0 };
  });
}
