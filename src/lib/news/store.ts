import "server-only";
import { ObjectId } from "mongodb";
import { unstable_cache } from "next/cache";
import { database, dbReady } from "../leads/db";
import { isLive, readMinutes, type Post, type PostCard, type PostKind, type PostStatus } from "./model";

/*
 * News & blog posts in the site's database (the "posts" collection). The public pages read through a cache tagged
 * NEWS_TAG, which every save in the admin panel clears (news-actions.ts). The cache holds every published post,
 * scheduled ones too: whether a post is live yet is decided at each visit, so a scheduled post shows at its time.
 */

export type PostDoc = Omit<Post, "id" | "publishAt" | "createdAt" | "updatedAt"> & {
  _id?: ObjectId;
  publishAt: Date;
  createdAt: Date;
  updatedAt: Date;
  by: string;
};

export const NEWS_TAG = "news";
export const posts = () => database().collection<PostDoc>("posts");

let indexed: Promise<unknown> | null = null;
export function ensurePostIndexes() {
  indexed ??= Promise.all([posts().createIndex({ slug: 1 }, { unique: true }), posts().createIndex({ status: 1, publishAt: -1 })]).catch((e) => {
    indexed = null;
    throw e;
  });
  return indexed;
}

export const toPost = (d: PostDoc): Post => ({ ...cardOf(d), body: d.body ?? "" });

const cardOf = (d: Omit<PostDoc, "body">): Omit<Post, "body"> => ({
  id: String(d._id),
  slug: d.slug,
  kind: d.kind,
  title: d.title,
  excerpt: d.excerpt ?? "",
  cover: d.cover ?? "",
  coverAlt: d.coverAlt ?? "",
  tags: d.tags ?? [],
  author: d.author ?? "",
  status: d.status,
  featured: !!d.featured,
  publishAt: new Date(d.publishAt).toISOString(),
  createdAt: new Date(d.createdAt).toISOString(),
  updatedAt: new Date(d.updatedAt).toISOString(),
});

/** Every published post without its body (newest first), with its reading time worked out once. */
async function readCards(): Promise<PostCard[]> {
  try {
    const docs = await posts()
      .aggregate<Omit<PostDoc, "body"> & { words: number }>([
        { $match: { status: "published" } },
        { $sort: { publishAt: -1 } },
        { $limit: 1000 },
        { $addFields: { words: { $size: { $split: [{ $ifNull: ["$body", ""] }, " "] } } } },
        { $project: { body: 0 } },
      ])
      .toArray();
    return docs.map(({ words, ...d }) => ({ ...cardOf(d), minutes: Math.max(1, Math.round(words / 220)) }));
  } catch (e) {
    console.error("[news] list read failed", e);
    return [];
  }
}

async function readPost(slug: string): Promise<Post | null> {
  try {
    const d = await posts().findOne({ slug, status: "published" });
    return d ? toPost(d) : null;
  } catch (e) {
    console.error("[news] post read failed", e);
    return null;
  }
}

const cachedCards = unstable_cache(readCards, ["news-cards-v1"], { tags: [NEWS_TAG], revalidate: 300 });
const cachedPost = unstable_cache(readPost, ["news-post-v1"], { tags: [NEWS_TAG], revalidate: 300 });

/** The posts visitors can read now, newest first. */
export async function livePosts(kind?: PostKind): Promise<PostCard[]> {
  if (!dbReady()) return [];
  const now = Date.now();
  return (await cachedCards()).filter((p) => isLive(p, now) && (!kind || p.kind === kind));
}

/** One live post, or null (unknown, a draft, or not out yet). */
export async function livePost(slug: string): Promise<(Post & { minutes: number }) | null> {
  if (!dbReady()) return null;
  const p = await cachedPost(slug);
  return p && isLive(p) ? { ...p, minutes: readMinutes(p.body) } : null;
}

/** Every post, drafts and scheduled ones included, for the admin panel (uncached). */
export async function allPosts(): Promise<Post[]> {
  if (!dbReady()) return [];
  try {
    return (await posts().find({}).sort({ publishAt: -1 }).limit(500).toArray()).map(toPost);
  } catch (e) {
    console.error("[news] admin read failed", e);
    return [];
  }
}

/** A slug no other post uses: "spring-line", then "spring-line-2"… */
export async function freeSlug(base: string, except?: ObjectId) {
  for (let i = 1; i < 200; i++) {
    const slug = i === 1 ? base : `${base.slice(0, 75)}-${i}`;
    const taken = await posts().findOne({ slug, ...(except && { _id: { $ne: except } }) }, { projection: { _id: 1 } });
    if (!taken) return slug;
  }
  return `${base.slice(0, 60)}-${Date.now().toString(36)}`;
}

export type { PostStatus };
