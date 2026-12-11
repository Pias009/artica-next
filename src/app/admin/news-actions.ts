"use server";

import { revalidatePath, updateTag } from "next/cache";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { audit, requireAdmin } from "@/lib/admin/auth";
import { draftPost, type PostDraft } from "@/lib/assistant/admin-ai";
import { aiReady } from "@/lib/assistant/model";
import { dbReady } from "@/lib/leads/db";
import { cleanTags, isSlug, LIMITS, POST_KINDS, POST_STATUSES, slugify } from "@/lib/news/model";
import { ensurePostIndexes, freeSlug, NEWS_TAG, posts, type PostDoc } from "@/lib/news/store";

/*
 * The News & blog view's saves. Each checks the admin may edit posts, validates every field, writes the audit log,
 * then clears the public pages' cache so the change shows on the site at once.
 */

type Result = { ok: true; id: string; slug: string } | { ok: false; error: string };

const NO_DB = { ok: false, error: "No database is connected (MONGODB_URI), so nothing can be saved." } as const;
const fail = (error: string) => ({ ok: false, error }) as const;
const text = (max: number, what: string) => z.string().trim().max(max, `${what} is too long (at most ${max} characters).`);
const oid = z.string().regex(/^[a-f0-9]{24}$/, "Unknown post").transform((s) => new ObjectId(s));
/** An uploaded photo (/api/img/<id>) or one of the site's own (/images/…). */
const cover = z
  .string()
  .trim()
  .refine((s) => s === "" || /^\/api\/img\/[a-f0-9]{24}$/.test(s) || /^\/images\/[\w./-]+\.(webp|jpe?g|png|avif)$/i.test(s), "The cover photo isn't one of the site's photos.");

const PostInput = z.object({
  id: oid.optional(),
  kind: z.enum(POST_KINDS),
  title: text(LIMITS.title, "The title").min(3, "Give the post a title."),
  slug: z.string().trim().toLowerCase().max(LIMITS.slug).optional(),
  excerpt: text(LIMITS.excerpt, "The summary"),
  body: text(LIMITS.body, "The text").min(20, "Write the post's text (a few sentences at least)."),
  cover,
  coverAlt: text(LIMITS.alt, "The photo description"),
  tags: z.array(z.string()).max(20),
  author: text(LIMITS.author, "The author"),
  status: z.enum(POST_STATUSES),
  featured: z.boolean(),
  /** ISO time; empty means now. */
  publishAt: z.string().trim().optional(),
});

async function guard() {
  const who = await requireAdmin("news");
  if (!dbReady()) return { who, error: NO_DB };
  await ensurePostIndexes();
  return { who, error: null };
}

function refresh(slug?: string) {
  updateTag(NEWS_TAG);
  revalidatePath("/admin/news");
  revalidatePath("/news");
  if (slug) revalidatePath(`/news/${slug}`);
}

/** Creates or updates a post. */
export async function savePostAction(input: unknown): Promise<Result> {
  const { who, error } = await guard();
  if (error) return error;
  const r = PostInput.safeParse(input);
  if (!r.success) return fail(r.error.issues[0]?.message ?? "Some fields aren't valid.");
  const p = r.data;

  const publishAt = p.publishAt ? new Date(p.publishAt) : new Date();
  if (Number.isNaN(publishAt.getTime())) return fail("The publish date isn't a valid date.");
  if (p.cover && !p.coverAlt) return fail("Describe the cover photo in a few words (for search engines and screen readers).");

  const wanted = p.slug ? slugify(p.slug) : slugify(p.title);
  if (!wanted || !isSlug(wanted)) return fail("The web address needs letters or numbers.");

  try {
    const before = p.id ? await posts().findOne({ _id: p.id }) : null;
    if (p.id && !before) return fail("That post no longer exists. It may have been deleted in another tab.");
    const slug = await freeSlug(wanted, p.id);
    const now = new Date();
    const fields: Omit<PostDoc, "_id" | "createdAt"> = {
      slug,
      kind: p.kind,
      title: p.title,
      excerpt: p.excerpt,
      body: p.body,
      cover: p.cover,
      coverAlt: p.cover ? p.coverAlt : "",
      tags: cleanTags(p.tags),
      author: p.author,
      status: p.status,
      featured: p.featured,
      publishAt,
      updatedAt: now,
      by: who.admin.email,
    };
    let id: ObjectId;
    if (p.id) {
      await posts().updateOne({ _id: p.id }, { $set: fields });
      id = p.id;
    } else {
      id = (await posts().insertOne({ ...fields, createdAt: now })).insertedId;
    }
    // only one featured post at a time: the newest one ticked
    if (p.featured) await posts().updateMany({ _id: { $ne: id }, featured: true }, { $set: { featured: false } });

    const verb = !before ? "created" : before.status !== p.status ? (p.status === "published" ? "published" : "unpublished") : "edited";
    await audit({ adminId: who.admin._id, email: who.admin.email, action: `post_${verb}`, detail: `${p.kind}: ${p.title} (/news/${slug})` }).catch(() => {});
    refresh(slug);
    if (before && before.slug !== slug) revalidatePath(`/news/${before.slug}`);
    return { ok: true, id: String(id), slug };
  } catch (e) {
    console.error("[news] save failed", e);
    return fail("The database didn't accept the change. Try again in a moment.");
  }
}

/** Publishes a draft now, or takes a published post back to draft. */
export async function setPostStatusAction(id: unknown, status: unknown): Promise<Result> {
  const { who, error } = await guard();
  if (error) return error;
  const r = z.object({ id: oid, status: z.enum(POST_STATUSES) }).safeParse({ id, status });
  if (!r.success) return fail("Unknown post.");
  try {
    const post = await posts().findOne({ _id: r.data.id });
    if (!post) return fail("That post no longer exists.");
    const set: Partial<PostDoc> = { status: r.data.status, updatedAt: new Date(), by: who.admin.email };
    // publishing a draft dated in the past puts it out now, at the top of the list
    if (r.data.status === "published" && post.status === "draft" && post.publishAt.getTime() < Date.now()) set.publishAt = new Date();
    await posts().updateOne({ _id: r.data.id }, { $set: set });
    await audit({ adminId: who.admin._id, email: who.admin.email, action: r.data.status === "published" ? "post_published" : "post_unpublished", detail: `${post.kind}: ${post.title}` }).catch(() => {});
    refresh(post.slug);
    return { ok: true, id: String(post._id), slug: post.slug };
  } catch (e) {
    console.error("[news] status change failed", e);
    return fail("The database didn't accept the change. Try again in a moment.");
  }
}

/** Deletes a post for good. */
export async function deletePostAction(id: unknown): Promise<Result> {
  const { who, error } = await guard();
  if (error) return error;
  const r = oid.safeParse(id);
  if (!r.success) return fail("Unknown post.");
  try {
    const post = await posts().findOneAndDelete({ _id: r.data });
    if (!post) return fail("That post was already deleted.");
    await audit({ adminId: who.admin._id, email: who.admin.email, action: "post_deleted", detail: `${post.kind}: ${post.title} (/news/${post.slug})` }).catch(() => {});
    refresh(post.slug);
    return { ok: true, id: String(post._id), slug: post.slug };
  } catch (e) {
    console.error("[news] delete failed", e);
    return fail("The database didn't accept the change. Try again in a moment.");
  }
}

/** A first draft from the AI on a topic: returned to the editor, never saved or published by itself. */
export async function draftPostAction(topic: unknown, kind: unknown): Promise<{ ok: true; draft: PostDraft } | { ok: false; error: string }> {
  await requireAdmin("news");
  const r = z.object({ topic: z.string().trim().min(4, "Say what the post is about.").max(400), kind: z.enum(POST_KINDS) }).safeParse({ topic, kind });
  if (!r.success) return fail(r.error.issues[0]?.message ?? "Say what the post is about.");
  if (!aiReady()) return fail("The AI isn't set up on this site (no AI key), so drafts can't be written.");
  const draft = await draftPost(r.data.topic, r.data.kind);
  return draft ? { ok: true, draft: { ...draft, tags: cleanTags(draft.tags) } } : fail("The AI couldn't write a draft just now (it may have used today's budget). Try again later.");
}
