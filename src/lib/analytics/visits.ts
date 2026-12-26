import "server-only";
import { createHash } from "node:crypto";
import { SESSION_COOKIE } from "../admin/cookie";
import { database, dbReady } from "../leads/db";
import { BOT, deviceOf, VISIT_GAP, type Device, type VisitKind } from "./footprint";

export { BOT };

/*
 * The site's own visitor log, for the admin panel's Visitors and Dashboard views. One small document per page view,
 * search or opened inquiry form: the path, when, an anonymous visit id, the country the proxy already worked out, the
 * kind of device and where the visit came from. The visit id is a hash of a secret that changes every day with the
 * address and browser, so one visit's pages join up but nobody can be followed from one day to the next, and the
 * address itself is never stored. Nothing is kept on the visitor's device. Kept with no expiry, so the admin panel's
 * history never thins out (it once expired after 90 days; ensureVisitIndexes drops that TTL index where it's left).
 *
 * When a visitor sends an inquiry or signs up for the line sheet, the email they typed is noted on that day's visit
 * (kind "contact"), so the panel can show whose footprint it is. Visits without one stay anonymous.
 */

export type VisitDoc = {
  sid: string;
  kind: VisitKind;
  path: string;
  at: Date;
  country: string | null;
  device: Device;
  source: string;
  q?: string;
  found?: number;
  /** "add": the style put on the inquiry list. */
  pid?: string;
  /** "contact": the email the visitor gave, how (an inquiry or the line-sheet signup), and the inquiry's ref. */
  email?: string;
  via?: "inquiry" | "signup";
  ref?: string;
  company?: string;
  /** "view": a random id for this one page view (held only by the open page), the time it was on screen, when it last reported in, and whether it was put away. */
  vid?: string;
  ms?: number;
  seen?: Date;
  away?: boolean;
};

export const visits = () => database().collection<VisitDoc>("visits");

let indexed: Promise<unknown> | null = null;
/** The indexes, made once per server (scripts/migrate.mjs makes them too). */
export function ensureVisitIndexes() {
  if (!dbReady()) return Promise.resolve();
  return (indexed ??= (async () => {
    // a database made before visits were kept for good still has the TTL index that deleted them after 90 days:
    // drop it, or MongoDB keeps deleting. (A collection that doesn't exist yet has no indexes.)
    const existing = await visits()
      .indexes()
      .catch(() => []);
    for (const ix of existing) if (ix.expireAfterSeconds !== undefined && ix.name) await visits().dropIndex(ix.name);
    await visits().createIndexes([
      { key: { at: -1 }, name: "at" },
      { key: { sid: 1, at: 1 }, name: "sid_at" },
      { key: { kind: 1, at: -1 }, name: "kind_at" },
      { key: { vid: 1 }, name: "vid", sparse: true },
    ]);
  })().catch((e) => {
    indexed = null;
    console.error("[visits] indexes", e);
  }));
}

/** Today's anonymous visit id for an address and browser (see above). */
export function visitId(ip: string, ua: string) {
  const day = new Date().toISOString().slice(0, 10);
  const secret = process.env.VISIT_SALT || process.env.MONGODB_URI || "";
  const salt = createHash("sha256").update(`${secret}|${day}`).digest();
  return createHash("sha256").update(salt).update(`${ip}|${ua}`).digest("hex").slice(0, 20);
}

/** The admin session cookie is only looked for, not checked: staff looking at their own site aren't visitors. */
const uncounted = (h: Headers) => BOT.test(h.get("user-agent") ?? "") || h.get("sec-gpc") === "1" || h.get("dnt") === "1" || (h.get("cookie") ?? "").includes(`${SESSION_COOKIE}=`);
const addressOf = (h: Headers) => h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

/** The visitor's id and where they are, or null for bots, staff and browsers that ask not to be tracked. */
export function visitorOf(h: Headers) {
  if (uncounted(h)) return null;
  // the address's country, not the cl-country cookie: ?country= sets that one to whatever was asked for
  const country = h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry");
  return { sid: visitId(addressOf(h), h.get("user-agent") ?? ""), country: country && /^[A-Z]{2}$/.test(country) ? country : null };
}

/**
 * The visit an open page already belongs to, by its last page view's id. The id made from the address changes at
 * midnight UTC and when a phone moves from wifi to mobile data; the visit in progress doesn't.
 */
export async function sidOfView(vid: string) {
  const v = await visits().findOne({ vid }, { projection: { sid: 1, at: 1, seen: 1 } });
  return v && Date.now() - Math.max(v.at.getTime(), v.seen?.getTime() ?? 0) < VISIT_GAP ? v.sid : null;
}

/** An open page reporting in: its time on screen so far, whether it was just put away, and how long ago the visitor was last there. */
export const reportView = (vid: string, ms: number, away: boolean, ago = 0) =>
  visits().updateOne({ vid }, { $max: { ms, seen: new Date(Math.max(0, Date.now() - ago)) }, $set: { away } });

/**
 * For counting in the database: put after the first $match, these turn "sid" into one id per visit, split at the
 * same 30-minute gap as toVisits (footprint.ts), so every count in the panel means the same thing by "a visit".
 */
export const PER_VISIT = [
  { $set: { _end: { $max: ["$at", "$seen"] } } },
  { $setWindowFields: { partitionBy: "$sid", sortBy: { at: 1 }, output: { _heard: { $max: "$_end", window: { documents: ["unbounded", -1] } } } } },
  { $set: { _new: { $cond: [{ $gt: [{ $subtract: ["$at", { $ifNull: ["$_heard", "$at"] }] }, VISIT_GAP] }, 1, 0] } } },
  { $setWindowFields: { partitionBy: "$sid", sortBy: { at: 1 }, output: { _nth: { $sum: "$_new", window: { documents: ["unbounded", "current"] } } } } },
  { $set: { sid: { $concat: ["$sid", "-", { $toString: "$_nth" }] } } },
];

/**
 * Notes on today's visit that this visitor gave their email (an inquiry sent, a line-sheet signup), so the panel's
 * Visitors view shows whose footprint it is. Skipped for bots and browsers that ask not to be tracked, as visits are.
 * Never throws: the visitor's form has already gone through.
 */
export async function noteContact(c: { email: string; via: "inquiry" | "signup"; path?: string | null; ref?: string; company?: string; country?: string | null }) {
  if (!dbReady()) return;
  try {
    const { headers } = await import("next/headers");
    const h = await headers();
    const who = visitorOf(h);
    if (!who) return;
    const path = c.path && c.path.startsWith("/") ? new URL(c.path, "http://x").pathname.slice(0, 300) : "/";
    await ensureVisitIndexes();
    await visits().insertOne({
      sid: who.sid,
      kind: "contact",
      path,
      at: new Date(),
      country: c.country ?? who.country,
      device: deviceOf(h.get("user-agent") ?? "", 0),
      source: "Direct",
      email: c.email.toLowerCase().slice(0, 200),
      via: c.via,
      ...(c.ref && { ref: c.ref }),
      ...(c.company && { company: c.company.slice(0, 120) }),
    });
  } catch (e) {
    console.error("[visits] contact not noted", e);
  }
}
