import "server-only";
import { unstable_cache } from "next/cache";
import { BLOCKS_HEADER, blocksToken } from "../content/blocks-token";
import { EDITABLE_PAGES } from "../site-pages";

/*
 * The words on each page that the admin panel can rewrite, read from the pages themselves: every page intro and
 * section heading marks its text with data-copy (the key) and data-default (the words as built). Reading the real
 * pages means the panel always lists what visitors see, for every page, with no list to keep up to date.
 */

export type Block = {
  /** "intro", or the section heading's id. */
  id: string;
  label: string;
  kind: "Intro" | "Section";
  title: string;
  /** null: the block has no supporting line. */
  sub: string | null;
  hideable: boolean;
  /**
   * Every other piece the section marks (home page): its words (badges, buttons, cards, list items, notes), its photos
   * (kind "image": the text is the photo's address) and the styles it names (kind "style": the style's slug).
   */
  fields: { key: string; label: string; text: string; kind: "text" | "image" | "style" }[];
  /** The styles the section shows now (ids, in order), when it shows styles. */
  products?: string[];
};

const unescape = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const humanize = (k: string) => k.replace(/[-.]/g, " ").replace(/(\d+)/g, " $1").replace(/\s+/g, " ").trim().replace(/^./, (c) => c.toUpperCase());

export function blocksIn(html: string): Block[] {
  const found = new Map<string, Block>();
  const block = (id: string) => {
    let b = found.get(id);
    if (!b) found.set(id, (b = { id, label: "", kind: id === "intro" ? "Intro" : "Section", title: "", sub: null, hideable: id !== "intro", fields: [] }));
    return b;
  };
  for (const m of html.matchAll(/data-copy="([\w-]+)\.([\w.-]+)" data-default="([^"]*)"(?: data-label="([^"]*)")?(?: data-kind="(image|style)")?/g)) {
    const [, id, rest, raw, label, kind] = m;
    const text = unescape(raw);
    const b = block(id);
    if (rest === "title") {
      b.title = text;
      b.label = id === "intro" ? "Page intro" : text.replace(/\*/g, "").slice(0, 60) || id;
    } else if (rest === "sub") b.sub = text;
    else if (!b.fields.some((f) => f.key === `${id}.${rest}`)) b.fields.push({ key: `${id}.${rest}`, label: label ? unescape(label) : humanize(rest), text, kind: (kind as "image" | "style") ?? "text" });
  }
  for (const m of html.matchAll(/data-products="([\w-]+)" data-ids="([^"]*)"/g)) {
    const b = block(m[1]);
    b.products = [...new Set([...(b.products ?? []), ...m[2].split(",").filter(Boolean)])];
  }
  // a section with no heading of its own (a photo band) is named after its id: "wide-floor-photo" → "Wide floor photo"
  return [...found.values()].filter((b) => b.title || b.fields.length || b.products?.length).map((b) => (b.label ? b : { ...b, label: humanize(b.id) }));
}

/** One page's blocks. A failed read throws, so it is never cached and the next panel load tries again. */
async function readOne(origin: string, path: string) {
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  const headers = { [BLOCKS_HEADER]: blocksToken(), "user-agent": "chime-long-admin", ...(bypass && { "x-vercel-protection-bypass": bypass }) };
  const res = await fetch(origin + path, { headers, cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return blocksIn(await res.text());
}
const cachedOne = unstable_cache(readOne, ["page-blocks-v5"], { revalidate: 600 });

async function read(origin: string, paths: string[]) {
  const out: Record<string, Block[] | null> = {};
  // a few at a time: a dev server compiles each page on its first visit
  for (let i = 0; i < paths.length; i += 5) {
    await Promise.all(
      paths.slice(i, i + 5).map(async (path) => {
        out[path] = await cachedOne(origin, path).catch((e) => (console.error("[page-blocks]", String(e)), null));
      }),
    );
  }
  return out;
}

/**
 * Where this server's own pages are: this deployment on Vercel, else the local server the admin is using. Never a
 * host taken from the request on a public server, so the panel can't be pointed at another site.
 */
export function siteOrigin(host: string | null) {
  // Production reads through the public domain: the deployment's own *.vercel.app address sits behind Vercel's
  // Deployment Protection, which answers the panel with a login page (unless VERCEL_AUTOMATION_BYPASS_SECRET is set),
  // and then every page shows up as "couldn't read", with only its search title and description to edit.
  if (process.env.VERCEL_ENV === "production") {
    const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
    if (site) return site;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  const name = (host ?? "").toLowerCase();
  if (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(name)) return `http://${name}`;
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? `http://localhost:${process.env.PORT ?? 3000}`;
}

/** Each page's editable words, by path (null: couldn't be read just now); each page cached for 10 minutes. */
export const pageBlocks = read;

/** Every site page but the home page (whose sections are listed from code), for the Pages view. */
export const editablePaths = () => EDITABLE_PAGES.filter((p) => !p.path.includes("?") && p.path !== "/").map((p) => p.path);
