import { headers } from "next/headers";
import { after } from "next/server";
import { maybeRunCampaigns } from "@/lib/marketing/send";
import { deviceOf, sourceOf } from "@/lib/analytics/footprint";
import { ensureVisitIndexes, reportView, sidOfView, visitorOf, visits, type VisitDoc } from "@/lib/analytics/visits";
import { dbReady } from "@/lib/leads/db";
import { filterProducts, products } from "@/lib/products";
import { loadContent } from "@/lib/content/store";

const VID = /^[a-z0-9]{12,40}$/;

/**
 * The visitor log's beacon (components/Track.tsx sends one per page view, search and opened inquiry form, and "ping"s
 * with the time an open page has been on screen). Checks every field, drops bots and staff, and stores the visit without the IP address. Always answers 204, so a visitor never waits
 * on it or sees an error.
 */
export async function POST(req: Request) {
  const none = new Response(null, { status: 204 });
  if (!dbReady()) return none;
  // scheduled campaigns ride along on traffic (at most every two minutes per server), as the inquiry outbox does
  after(maybeRunCampaigns);
  const h = await headers();
  const ua = h.get("user-agent") ?? "";
  const who = visitorOf(h);
  if (!who) return none;
  const raw = await req.text().catch(() => "");
  if (raw.length > 6000) return none;
  let b: {
    k?: unknown;
    p?: unknown;
    r?: unknown;
    w?: unknown;
    q?: unknown;
    n?: unknown;
    id?: unknown;
    v?: unknown;
    pv?: unknown;
    ms?: unknown;
    ago?: unknown;
    a?: unknown;
  };
  try {
    b = JSON.parse(raw);
  } catch {
    return none;
  }
  if (!b || typeof b !== "object") return none;
  const vid = typeof b.v === "string" && VID.test(b.v) ? b.v : undefined;
  if (b.k === "ping") {
    const ms = typeof b.ms === "number" && b.ms >= 0 ? Math.min(Math.round(b.ms), 12 * 60 * 60_000) : 0;
    if (vid) await reportView(vid, ms, b.a === 1, typeof b.ago === "number" && b.ago > 0 ? b.ago : 0).catch((e) => console.error("[track] ping", e));
    return none;
  }
  const kind = b.k === "search" || b.k === "inquiry" || b.k === "add" ? b.k : "view";
  // a style put on the inquiry list: its id, as the catalogue knows it
  const pid = kind === "add" && typeof b.id === "string" && /^[\w-]{1,40}$/.test(b.id) ? b.id : undefined;
  if (kind === "add" && !pid) return none;
  // ad links carry long click ids, so the address may be long; only its path is kept
  const full = typeof b.p === "string" && /^\/(?!\/)/.test(b.p) && b.p.length <= 4000 ? b.p : null;
  if (!full) return none;
  const url = new URL(full, "http://x");
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api")) return none;

  const doc: VisitDoc = {
    sid: who.sid,
    kind,
    path: url.pathname.slice(0, 300),
    at: new Date(),
    country: who.country,
    device: deviceOf(ua, typeof b.w === "number" ? b.w : 0),
    source: sourceOf(typeof b.r === "string" ? b.r.slice(0, 300) : undefined, h.get("host") ?? "", kind === "view" ? url.searchParams : undefined),
    ...(pid && { pid }),
    ...(kind === "view" && vid && { vid }),
  };
  // a search: typed in the site search, or settled on in the catalog's own box
  const q = kind === "search" && typeof b.q === "string" ? b.q.trim().slice(0, 80) : "";
  if (kind === "search") {
    if (!q) return none;
    await loadContent();
    const found = typeof b.n === "number" ? Math.max(0, Math.min(999, Math.round(b.n))) : filterProducts(products, "all", q).length;
    Object.assign(doc, { q: q.toLowerCase(), found });
  }
  try {
    await ensureVisitIndexes();
    // the page this one follows says which visit it belongs to
    if (typeof b.pv === "string" && VID.test(b.pv)) doc.sid = (await sidOfView(b.pv)) ?? doc.sid;
    await visits().insertOne(doc);
  } catch (e) {
    console.error("[track]", e);
  }
  return none;
}
