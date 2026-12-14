/*
 * News & blog posts: the shape, the rules and the small text format of a post's body. No "@/" imports, no Next.js and
 * nothing server-only, so the public pages, the admin panel and `node --test` all load it as is. The database side is
 * store.ts; the saves are app/admin/news-actions.ts.
 */

export const POST_KINDS = ["news", "blog"] as const;
export type PostKind = (typeof POST_KINDS)[number];
export const KIND_LABEL: Record<PostKind, string> = { news: "News", blog: "Blog" };

/** A post is a draft or published; a published post dated in the future is scheduled and goes live at that time. */
export const POST_STATUSES = ["draft", "published"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

export type Post = {
  id: string;
  slug: string;
  kind: PostKind;
  title: string;
  excerpt: string;
  body: string;
  /** /api/img/<id> (an admin upload), a site path such as /images/… or one of the site's Cloudinary photos; "" for none. */
  cover: string;
  coverAlt: string;
  tags: string[];
  author: string;
  status: PostStatus;
  featured: boolean;
  /** ISO dates: they pass through the cache as JSON. */
  publishAt: string;
  createdAt: string;
  updatedAt: string;
};

/** A post as the list pages show it: everything but the body. */
export type PostCard = Omit<Post, "body"> & { minutes: number };

/**
 * A photo a post may show, as its cover or inside its text: one uploaded in the admin panel (/api/img/<id>), one of
 * the site's own (/images/…), or one of the company's photos on the site's Cloudinary account (the About page's
 * factory and showroom shots). The Cloudinary address mirrors images.remotePatterns in next.config.ts.
 */
export const isPostPhoto = (src: string) =>
  /^\/api\/img\/[a-f0-9]{24}$/.test(src) ||
  /^\/images\/[\w./-]+\.(webp|jpe?g|png|avif)$/i.test(src) ||
  /^https:\/\/res\.cloudinary\.com\/doulxmmm\/image\/upload\/[\w./-]+\.(webp|jpe?g|png|avif)$/i.test(src);

export const LIMITS = { title: 140, excerpt: 300, body: 40000, alt: 160, tag: 30, tags: 8, author: 60, slug: 80 } as const;

export type PostState = "draft" | "scheduled" | "live";
export const postState = (p: Pick<Post, "status" | "publishAt">, now = Date.now()): PostState =>
  p.status === "draft" ? "draft" : new Date(p.publishAt).getTime() > now ? "scheduled" : "live";
export const isLive = (p: Pick<Post, "status" | "publishAt">, now = Date.now()) => postState(p, now) === "live";

/** "Winter boots: what sells in 2027" → "winter-boots-what-sells-in-2027". */
export function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, "");
}
export const isSlug = (s: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= LIMITS.slug;

/** Tags as typed ("Trade shows, boots"): trimmed, deduplicated, at most 8. */
export function cleanTags(input: string | string[]) {
  const list = (Array.isArray(input) ? input : input.split(",")).map((t) => t.trim().replace(/\s+/g, " ").slice(0, LIMITS.tag)).filter(Boolean);
  const seen = new Set<string>();
  return list.filter((t) => !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase())).slice(0, LIMITS.tags);
}

/** Reading time at about 220 words a minute, never under one (photo lines don't count as words). */
export const readMinutes = (body: string) =>
  Math.max(1, Math.round(body.replace(/^\s*!\[[^\]]*\]\([^)]*\)\s*$/gm, "").split(/\s+/).filter(Boolean).length / 220));

/** The excerpt, or the body's opening when there is none. */
export function summaryOf(p: Pick<Post, "excerpt" | "body">, max = 180) {
  if (p.excerpt.trim()) return p.excerpt.trim();
  const plain = plainText(p.body);
  return plain.length > max ? `${plain.slice(0, max).replace(/\s+\S*$/, "")}…` : plain;
}

/* ---------- the body format ----------
 * Plain text, a blank line between paragraphs. A line starting "## " is a heading ("### " a smaller one), "- " a
 * bullet, "1. " a numbered step, "> " a quote, and a line on its own "![what it shows](photo address)" a photo (only
 * the photos isPostPhoto allows; any other address is left out). Inside a line: **bold**, *italic* and [a link](https://…).
 */

export type Block =
  | { type: "h2" | "h3" | "p" | "quote"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "img"; src: string; alt: string };

export function parseBody(body: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  let quote: string[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;
  const flush = () => {
    if (para.length) out.push({ type: "p", text: para.join(" ") });
    if (quote.length) out.push({ type: "quote", text: quote.join(" ") });
    if (list) out.push(list);
    para = [];
    quote = [];
    list = null;
  };
  for (const raw of body.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const photo = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(line);
    if (photo) {
      flush();
      if (isPostPhoto(photo[2])) out.push({ type: "img", src: photo[2], alt: photo[1].trim() });
      continue;
    }
    const h = /^(#{2,3})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      out.push({ type: h[1].length === 2 ? "h2" : "h3", text: h[2] });
      continue;
    }
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    const step = /^\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || step) {
      const type = bullet ? "ul" : "ol";
      if (!list || list.type !== type) {
        flush();
        list = { type, items: [] };
      }
      list.items.push((bullet ?? step)![1]);
      continue;
    }
    const q = /^>\s?(.*)$/.exec(line);
    if (q) {
      if (para.length || list) flush();
      quote.push(q[1]);
      continue;
    }
    if (quote.length || list) flush();
    para.push(line);
  }
  flush();
  return out;
}

export type Inline = { t: "text" | "b" | "i"; v: string } | { t: "a"; v: string; href: string };

/** Only web, mail and on-site links: anything else stays plain text. */
export const safeHref = (href: string) => (/^(https?:\/\/|mailto:|\/(?!\/))/i.test(href.trim()) ? href.trim() : null);

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ t: "text", v: text.slice(last, m.index) });
    if (m[1] != null) out.push({ t: "b", v: m[1] });
    else if (m[2] != null) out.push({ t: "i", v: m[2] });
    else {
      const href = safeHref(m[4]);
      out.push(href ? { t: "a", v: m[3], href } : { t: "text", v: m[3] });
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ t: "text", v: text.slice(last) });
  return out;
}

/** The body as plain words, for summaries, search and the article's structured data. */
export function plainText(body: string) {
  return parseBody(body)
    .map((b) => ("items" in b ? b.items.join(" ") : "text" in b ? b.text : ""))
    .join(" ")
    .replace(/\*\*(.+?)\*\*|\*(.+?)\*/g, "$1$2")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

const stripInline = (text: string) =>
  text
    .replace(/\*\*(.+?)\*\*|\*(.+?)\*/g, "$1$2")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Pulls Q&A pairs out of a "## Frequently asked questions" (or "## FAQ") section so article pages can publish
 * matching FAQPage structured data automatically. Each "### Question" pairs with the paragraphs/lists until the next heading.
 */
export function extractFaq(body: string): { q: string; a: string }[] {
  const blocks = parseBody(body);
  const start = blocks.findIndex((b) => b.type === "h2" && /^(frequently asked questions|faq)\b/i.test(b.text.trim()));
  if (start < 0) return [];
  const out: { q: string; a: string }[] = [];
  let q = "";
  let parts: string[] = [];
  const push = () => {
    if (q && parts.length) out.push({ q: stripInline(q), a: stripInline(parts.join(" ")) });
    q = "";
    parts = [];
  };
  for (let i = start + 1; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "h2") break;
    if (b.type === "h3") {
      push();
      q = b.text;
    } else if (q) {
      if (b.type === "p" || b.type === "quote") parts.push(b.text);
      else if (b.type === "ul" || b.type === "ol") parts.push(b.items.join(" "));
    }
  }
  push();
  return out;
}
