"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useTransition } from "react";
import { deletePostAction, draftPostAction, savePostAction, setPostStatusAction } from "@/app/admin/news-actions";
import { PostBody } from "@/components/news/PostBody";
import { cleanTags, KIND_LABEL, LIMITS, postState, slugify, type Post, type PostKind } from "@/lib/news/model";
import { Card, CardHead, Field, flash, Segmented, Toggle } from "../ui";
import { uploadImage } from "../upload-image";
import { useNow } from "./inquiries/WaitingStrip";
import { Btn, Empty, ErrorLine, Input, Pill, Stat, Tabs, toLocalInput, when } from "./marketing/bits";

/*
 * News & blog: the posts on the site's /news page. Write a post (or have the AI write a first draft to finish), add a
 * cover photo, then keep it as a draft, publish it now or schedule it for a day and time: a scheduled post goes live
 * on its own. Saves go through app/admin/news-actions.ts.
 */

type Filter = "all" | PostKind | "scheduled" | "draft";
type Mode = "draft" | "now" | "schedule";

type Draft = {
  id?: string;
  kind: PostKind;
  title: string;
  slug: string;
  slugTouched: boolean;
  excerpt: string;
  body: string;
  cover: string;
  coverAlt: string;
  tags: string;
  author: string;
  featured: boolean;
  mode: Mode;
  /** datetime-local value, for scheduling */
  at: string;
  /** the saved publish time of a live post, kept when it's edited */
  publishedAt?: string;
};

const DAY = 86_400_000;
const blank = (author: string): Draft => ({
  kind: "news",
  title: "",
  slug: "",
  slugTouched: false,
  excerpt: "",
  body: "",
  cover: "",
  coverAlt: "",
  tags: "",
  author,
  featured: false,
  mode: "now",
  at: toLocalInput(new Date(Date.now() + DAY).toISOString()).slice(0, 11) + "09:00",
});

function fromPost(p: Post): Draft {
  // never before its last save: a post published "now" is live even if this computer's clock runs a little behind
  const state = postState(p, Math.max(Date.now(), Date.parse(p.updatedAt)));
  return {
    id: p.id,
    kind: p.kind,
    title: p.title,
    slug: p.slug,
    slugTouched: true,
    excerpt: p.excerpt,
    body: p.body,
    cover: p.cover,
    coverAlt: p.coverAlt,
    tags: p.tags.join(", "),
    author: p.author,
    featured: p.featured,
    mode: state === "draft" ? "draft" : state === "scheduled" ? "schedule" : "now",
    at: toLocalInput(p.publishAt),
    publishedAt: state === "live" ? p.publishAt : undefined,
  };
}

const STATE_PILL = { live: { tone: "ok", label: "Live" }, scheduled: { tone: "warn", label: "Scheduled" }, draft: { tone: "soft", label: "Draft" } } as const;

export function News({ posts, ai, db, author }: { posts: Post[]; ai: boolean; db: boolean; author: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Draft | null>(null);

  // the panel's clock moves once a minute, and the server's may run a little ahead of this computer's: a post saved
  // just now ("Publish now") would read as scheduled. Nothing saved can be later than now, so the latest save is a floor.
  const tick = useNow();
  const now = useMemo(() => Math.max(tick, ...posts.map((p) => Date.parse(p.updatedAt))), [tick, posts]);
  const states = useMemo(() => new Map(posts.map((p) => [p.id, postState(p, now)])), [posts, now]);
  const count = (s: string) => posts.filter((p) => states.get(p.id) === s).length;

  // the last 7 days: did something go out each day?
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now - (6 - i) * DAY);
    const key = d.toDateString();
    return { key, label: d.toLocaleDateString("en-GB", { weekday: "short" }), n: posts.filter((p) => states.get(p.id) === "live" && new Date(p.publishAt).toDateString() === key).length };
  });
  const next = posts
    .filter((p) => states.get(p.id) === "scheduled")
    .sort((a, b) => a.publishAt.localeCompare(b.publishAt))[0];

  const shown = posts.filter((p) => {
    const s = states.get(p.id);
    const okFilter = filter === "all" || filter === p.kind || filter === s;
    const needle = q.trim().toLowerCase();
    return okFilter && (!needle || `${p.title} ${p.tags.join(" ")} ${p.excerpt}`.toLowerCase().includes(needle));
  });

  type R = { ok: true; id: string; slug: string } | { ok: false; error: string };
  const act = (fn: () => Promise<R>, done: string, after?: (r: Extract<R, { ok: true }>) => void) =>
    start(async () => {
      try {
        const r = await fn();
        if (!r.ok) return setError(r.error);
        setError(null);
        flash(done);
        after?.(r);
        router.refresh();
      } catch {
        setError("Couldn't reach the server. Check your connection and try again.");
      }
    });

  if (edit) return <Editor key={edit.id ?? "new"} initial={edit} ai={ai} pending={pending} error={error} onCancel={() => (setEdit(null), setError(null))} act={act} />;

  return (
    <div className="grid gap-4">
      {!db && <ErrorLine error="No database is connected (MONGODB_URI), so posts can't be saved." />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card i={0} tone="dark">
          <Stat dark label="Live posts" value={count("live")} sub={`${posts.filter((p) => p.kind === "news" && states.get(p.id) === "live").length} news · ${posts.filter((p) => p.kind === "blog" && states.get(p.id) === "live").length} blog`} />
        </Card>
        <Card i={1}>
          <Stat label="Scheduled" value={count("scheduled")} sub={next ? `Next: ${when(next.publishAt)}` : "Nothing queued"} />
        </Card>
        <Card i={2}>
          <Stat label="Drafts" value={count("draft")} sub="Saved, not on the site" />
        </Card>
        <Card i={3}>
          <p className="text-[12.5px] font-semibold text-ink/60">Daily updates, last 7 days</p>
          <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label="Posts that went live each of the last 7 days">
            {week.map((d) => (
              <li key={d.key} className="grid justify-items-center gap-1.5" title={`${d.label}: ${d.n} ${d.n === 1 ? "post" : "posts"}`}>
                <span className={`grid size-8 place-items-center rounded-full text-[12px] font-semibold tabular-nums ${d.n ? "bg-[#2f8f5b] text-white" : "bg-ink/[0.06] text-ink/40"}`}>{d.n || "·"}</span>
                <span className="text-[11px] text-ink/50">{d.label}</span>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Card i={4}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            label="Show posts"
            value={filter}
            onChange={setFilter}
            options={[
              { id: "all", label: "All", n: posts.length },
              { id: "news", label: "News" },
              { id: "blog", label: "Blog" },
              { id: "scheduled", label: "Scheduled", n: count("scheduled") },
              { id: "draft", label: "Drafts", n: count("draft") },
            ]}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Input label="Search posts" hideLabel value={q} onChange={setQ} placeholder="Search posts…" className="w-56" />
            <Btn onClick={() => setEdit(blank(author))} disabled={!db}>
              New post
            </Btn>
          </div>
        </div>
        <ErrorLine error={error} />

        {shown.length === 0 ? (
          <div className="mt-4">
            <Empty>{posts.length ? "No posts match." : "No posts yet. Write the first one: news from the factory, a new season, a trade show, or advice for buyers."}</Empty>
          </div>
        ) : (
          <ul className="mt-4 grid gap-2">
            {shown.map((p) => {
              const s = states.get(p.id)!;
              return (
                <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white/70 p-3 ring-1 ring-ink/[0.06]">
                  <span className="relative block h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-ink/[0.06]">
                    {p.cover && <Image src={p.cover} alt="" fill sizes="96px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <Pill tone={STATE_PILL[s].tone}>{STATE_PILL[s].label}</Pill>
                      <Pill>{KIND_LABEL[p.kind]}</Pill>
                      {p.featured && <Pill tone="dark">Featured</Pill>}
                    </span>
                    <button type="button" onClick={() => setEdit(fromPost(p))} className="mt-1 block max-w-full truncate text-left text-[15px] font-semibold hover:underline">
                      {p.title}
                    </button>
                    <span className="block text-[12.5px] text-ink/55">
                      {s === "draft" ? `Edited ${when(p.updatedAt)}` : `${s === "scheduled" ? "Goes live" : "Published"} ${when(p.publishAt)}`}
                      {p.author && ` · ${p.author}`}
                    </span>
                  </span>
                  <span className="flex flex-wrap gap-1.5">
                    <Btn tone="light" onClick={() => setEdit(fromPost(p))}>
                      Edit
                    </Btn>
                    {s === "draft" ? (
                      <Btn tone="ghost" disabled={pending} onClick={() => act(() => setPostStatusAction(p.id, "published"), "Published")}>
                        Publish now
                      </Btn>
                    ) : (
                      <Btn tone="ghost" disabled={pending} onClick={() => act(() => setPostStatusAction(p.id, "draft"), "Moved to drafts")}>
                        Unpublish
                      </Btn>
                    )}
                    {s === "live" && (
                      <a href={`/news/${p.slug}`} target="_blank" rel="noreferrer" className="grid min-h-9 place-items-center rounded-full px-3.5 text-[13px] font-semibold text-ink/70 hover:text-ink">
                        View ↗
                      </a>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}

type Act = (fn: () => Promise<{ ok: true; id: string; slug: string } | { ok: false; error: string }>, done: string, after?: (r: { ok: true; id: string; slug: string }) => void) => void;

function Editor({ initial, ai, pending, error, onCancel, act }: { initial: Draft; ai: boolean; pending: boolean; error: string | null; onCancel: () => void; act: Act }) {
  const [d, setD] = useState(initial);
  const [preview, setPreview] = useState(false);
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const inlineFile = useRef<HTMLInputElement>(null);
  const bodyBox = useRef<HTMLTextAreaElement>(null);
  const set = <K extends keyof Draft>(k: K) => (v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const slug = d.slugTouched ? d.slug : slugify(d.title);
  const dirty = JSON.stringify(d) !== JSON.stringify(initial);

  const save = () => {
    setLocalError(null);
    let publishAt: string | undefined;
    if (d.mode === "schedule") {
      const t = new Date(d.at);
      if (!d.at || Number.isNaN(t.getTime())) return setLocalError("Pick the day and time it should go live.");
      if (t.getTime() < Date.now()) return setLocalError("That time has passed: choose a time ahead, or Publish now.");
      publishAt = t.toISOString();
    } else if (d.mode === "now") publishAt = d.publishedAt;
    const label = d.mode === "draft" ? "Draft saved" : d.mode === "schedule" ? `Scheduled for ${when(publishAt!)}` : d.publishedAt ? "Post updated" : "Published";
    act(
      () =>
        savePostAction({
          id: d.id,
          kind: d.kind,
          title: d.title,
          slug,
          excerpt: d.excerpt,
          body: d.body,
          cover: d.cover,
          coverAlt: d.coverAlt,
          tags: cleanTags(d.tags),
          author: d.author,
          status: d.mode === "draft" ? "draft" : "published",
          featured: d.featured,
          publishAt,
        }),
      label,
      () => onCancel(),
    );
  };

  const upload = async (f: File | undefined) => {
    if (!f) return;
    setBusy("Uploading the photo…");
    setLocalError(null);
    try {
      const url = await uploadImage(f, 2000);
      setD((x) => ({ ...x, cover: url, coverAlt: x.coverAlt || x.title }));
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "The photo couldn't be uploaded.");
    } finally {
      setBusy(null);
      if (file.current) file.current.value = "";
    }
  };

  /** Uploads a photo and puts it in the text, on its own line where the cursor is (or at the end). */
  const addPhotoToText = async (f: File | undefined) => {
    if (!f) return;
    setBusy("Uploading the photo…");
    setLocalError(null);
    try {
      const url = await uploadImage(f, 2000);
      const at = preview ? d.body.length : (bodyBox.current?.selectionEnd ?? d.body.length);
      setD((x) => {
        const before = x.body.slice(0, at).replace(/\s+$/, "");
        const after = x.body.slice(at).replace(/^\s+/, "");
        const line = `![${f.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").replace(/[[\]]/g, "").trim() || "Photo"}](${url})`;
        return { ...x, body: [before, line, after].filter(Boolean).join("\n\n") };
      });
      flash("Photo added to the text. Change the words in [ ] to say what it shows.");
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "The photo couldn't be uploaded.");
    } finally {
      setBusy(null);
      if (inlineFile.current) inlineFile.current.value = "";
    }
  };

  const draft = async () => {
    if (d.body.trim() && !window.confirm("Replace the title, summary and text with the AI's draft?")) return;
    setBusy("Writing a draft…");
    setLocalError(null);
    try {
      const r = await draftPostAction(topic, d.kind);
      if (!r.ok) return setLocalError(r.error);
      setD((x) => ({ ...x, title: r.draft.title, excerpt: r.draft.excerpt, body: r.draft.body, tags: r.draft.tags.join(", "), mode: "draft" }));
      flash("Draft written: check every fact, then publish");
    } catch {
      setLocalError("Couldn't reach the server. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const remove = () => {
    if (!d.id || !window.confirm(`Delete “${initial.title}” for good? This can't be undone.`)) return;
    act(() => deletePostAction(d.id), "Post deleted", () => onCancel());
  };

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => (!dirty || window.confirm("Leave without saving your changes?")) && onCancel()} className="min-h-9 text-[13.5px] font-semibold text-ink/60 hover:text-ink">
          ← All posts
        </button>
        <div className="flex flex-wrap gap-2">
          {d.id && (
            <Btn tone="danger" onClick={remove} disabled={pending}>
              Delete
            </Btn>
          )}
          <Btn onClick={save} disabled={pending || !!busy}>
            {pending ? "Saving…" : d.mode === "draft" ? "Save draft" : d.mode === "schedule" ? "Schedule" : d.publishedAt ? "Update post" : "Publish"}
          </Btn>
        </div>
      </div>
      <ErrorLine error={localError ?? error} />
      {busy && <p className="text-[13px] font-medium text-ink/60" role="status">{busy}</p>}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid content-start gap-4">
          {ai && (
            <Card i={0} tone="dark">
              <CardHead dark title="Write a first draft with AI" sub="Say what it's about. The AI writes a draft for you to check; nothing goes on the site until you publish it." />
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-0 flex-1">
                  <input
                    aria-label="What the post is about"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Our 2027 winter boot line is ready for sampling"
                    className="w-full rounded-2xl bg-white/10 px-4 py-3 text-[14.5px] text-white ring-1 ring-white/15 outline-none placeholder:text-white/40 focus:ring-2 focus:ring-white"
                  />
                </div>
                <Btn tone="light" onClick={draft} disabled={!!busy || topic.trim().length < 4}>
                  Write draft
                </Btn>
              </div>
            </Card>
          )}

          <Card i={1}>
            <div className="grid gap-4">
              <Segmented label="Kind of post" value={d.kind} onChange={set("kind")} options={[{ id: "news", label: "News" }, { id: "blog", label: "Blog" }]} />
              <Field label="Title" value={d.title} onChange={set("title")} max={LIMITS.title} placeholder="What happened, or what the reader learns" />
              <Field label="Summary (shown on the list and in search results)" value={d.excerpt} onChange={set("excerpt")} max={LIMITS.excerpt} multiline placeholder="One or two sentences" />
              <div>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <label htmlFor="post-body" className="text-[12.5px] font-semibold text-ink/70">
                    Text
                  </label>
                  <Segmented label="Text view" value={preview ? "preview" : "write"} onChange={(v) => setPreview(v === "preview")} options={[{ id: "write", label: "Write" }, { id: "preview", label: "Preview" }]} />
                </div>
                {preview ? (
                  <div className="min-h-[420px] rounded-2xl bg-white/80 p-5 ring-1 ring-ink/10">
                    {d.body.trim() ? <PostBody body={d.body} className="grid gap-4 text-[15.5px] leading-[1.7] text-ink-2" /> : <p className="text-ink/45">Nothing written yet.</p>}
                  </div>
                ) : (
                  <textarea
                    ref={bodyBox}
                    id="post-body"
                    rows={20}
                    value={d.body}
                    onChange={(e) => set("body")(e.target.value)}
                    placeholder={"Write the post here. Leave a blank line between paragraphs.\n\n## A subheading\n\n- A bullet point\n- Another one\n\nUse **bold** for a key phrase, and [a link](https://…)."}
                    className="w-full rounded-2xl bg-white/80 px-4 py-3 font-mono text-[13.5px] leading-relaxed ring-1 ring-ink/10 outline-none placeholder:text-ink/35 focus:ring-2 focus:ring-ink"
                  />
                )}
                <div className="mt-1.5 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <p className="text-[12px] text-ink/50">
                    <code>## </code> subheading · <code>- </code> bullet · <code>1. </code> step · <code>&gt; </code> quote · <code>**bold**</code> · <code>*italic*</code> · <code>[text](link)</code> · <code>![what it shows](photo)</code> photo
                  </p>
                  <input ref={inlineFile} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => addPhotoToText(e.target.files?.[0])} />
                  <Btn tone="light" onClick={() => inlineFile.current?.click()} disabled={!!busy}>
                    Add photo to text
                  </Btn>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid content-start gap-4">
          <Card i={2}>
            <CardHead title="Publishing" />
            <div className="grid gap-3">
              <Segmented
                label="When it goes on the site"
                value={d.mode}
                onChange={set("mode")}
                options={[
                  { id: "draft", label: "Draft" },
                  { id: "now", label: d.publishedAt ? "Live" : "Now" },
                  { id: "schedule", label: "Schedule" },
                ]}
              />
              <p className="text-[12.5px] text-ink/55">
                {d.mode === "draft"
                  ? "Saved here only; not on the site."
                  : d.mode === "schedule"
                    ? "Goes live by itself at this time (your computer's time zone)."
                    : d.publishedAt
                      ? `On the site since ${when(d.publishedAt)}.`
                      : "Goes on the site as soon as you publish."}
              </p>
              {d.mode === "schedule" && <Input label="Goes live at" type="datetime-local" value={d.at} onChange={set("at")} />}
              <Toggle label="Feature at the top of the News page" checked={d.featured} onChange={set("featured")} />
            </div>
          </Card>

          <Card i={3}>
            <CardHead title="Cover photo" sub="Wide photos look best (about 3:2)." />
            <div className="grid gap-3">
              <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-ink/[0.06]">
                {d.cover ? <Image src={d.cover} alt={d.coverAlt} fill sizes="340px" className="object-cover" /> : <span className="grid h-full place-items-center text-[13px] text-ink/45">No photo</span>}
              </div>
              <input ref={file} type="file" accept="image/*" className="sr-only" id="post-cover" tabIndex={-1} aria-hidden="true" onChange={(e) => upload(e.target.files?.[0])} />
              <div className="flex gap-2">
                <Btn tone="light" onClick={() => file.current?.click()} disabled={!!busy}>
                  {d.cover ? "Change photo" : "Add photo"}
                </Btn>
                {d.cover && (
                  <Btn tone="ghost" onClick={() => setD((x) => ({ ...x, cover: "", coverAlt: "" }))}>
                    Remove
                  </Btn>
                )}
              </div>
              {d.cover && <Field label="What the photo shows" value={d.coverAlt} onChange={set("coverAlt")} max={LIMITS.alt} />}
            </div>
          </Card>

          <Card i={4}>
            <CardHead title="Details" />
            <div className="grid gap-3">
              <Input label="Tags, separated by commas" value={d.tags} onChange={set("tags")} placeholder="Winter boots, Trade shows" />
              <Input label="Author" value={d.author} onChange={set("author")} placeholder="Chime Long team" />
              <Input
                label="Web address"
                value={slug}
                onChange={(v) => setD((x) => ({ ...x, slug: v, slugTouched: true }))}
                hint={<span className="break-all">/news/{slugify(slug) || "…"}</span>}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
