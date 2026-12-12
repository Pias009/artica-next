import Image from "next/image";
import Link from "next/link";
import { KIND_LABEL, type PostCard } from "@/lib/news/model";

/* The News & blog list's tiles: the lead story across the top, then the grid. */

/** "12 Dec 2026", in the company's own time zone (Guangzhou), the same on the server and in the browser. */
export const postDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Shanghai" });

function Cover({ post, sizes, eager }: { post: PostCard; sizes: string; eager?: boolean }) {
  return post.cover ? (
    <Image
      src={post.cover}
      alt={post.coverAlt}
      fill
      sizes={sizes}
      priority={eager}
      className="object-cover transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    />
  ) : (
    <span aria-hidden="true" className="grid h-full place-items-center bg-[linear-gradient(135deg,var(--color-tile),var(--color-sand))] font-headline text-[clamp(28px,4vw,44px)] font-semibold text-ink/15">
      {KIND_LABEL[post.kind]}
    </span>
  );
}

export function PostMeta({ post, className }: { post: Pick<PostCard, "kind" | "publishAt" | "minutes">; className?: string }) {
  return (
    <p className={className ?? "flex flex-wrap items-center gap-x-2 text-[13px] text-ink-2"}>
      <span className="font-semibold text-brand">{KIND_LABEL[post.kind]}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={post.publishAt}>{postDate(post.publishAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{post.minutes} min read</span>
    </p>
  );
}

export function PostLead({ post }: { post: PostCard }) {
  return (
    <article className="group relative grid overflow-hidden rounded-card bg-tile outline-offset-4 outline-brand has-[a:focus-visible]:outline-2 md:grid-cols-[1.25fr_1fr]">
      <div className="relative aspect-[3/2] md:aspect-auto md:min-h-[380px]">
        <Cover post={post} sizes="(min-width: 768px) 56vw, 100vw" eager />
      </div>
      <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
        <PostMeta post={post} />
        <h2 className="font-headline text-[clamp(26px,3vw,40px)] leading-[1.1] font-semibold tracking-[-0.015em] text-balance">
          <Link href={`/news/${post.slug}`} className="outline-none after:absolute after:inset-0">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="line-clamp-4 text-[16px] text-ink-2">{post.excerpt}</p>}
        <span className="mt-1 text-[15px] font-semibold underline decoration-ink/25 underline-offset-4 group-hover:decoration-ink">Read the story</span>
      </div>
    </article>
  );
}

export function PostCardTile({ post, eager }: { post: PostCard; eager?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col rounded-card outline-offset-4 outline-brand has-[a:focus-visible]:outline-2">
      <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-tile">
        <Cover post={post} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" eager={eager} />
      </div>
      <PostMeta post={post} className="mt-4 flex flex-wrap items-center gap-x-2 text-[13px] text-ink-2" />
      <h3 className="mt-2 text-[19px] leading-snug font-semibold text-balance">
        <Link href={`/news/${post.slug}`} className="outline-none after:absolute after:inset-0 group-hover:underline">
          {post.title}
        </Link>
      </h3>
      {post.excerpt && <p className="mt-2 line-clamp-3 text-[15px] text-ink-2">{post.excerpt}</p>}
    </article>
  );
}
