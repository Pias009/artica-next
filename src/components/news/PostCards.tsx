import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { KIND_LABEL, type PostCard } from "@/lib/news/model";

/*
 * The News & blog tiles: the lead story, the "Latest" rows beside it, the grid cards (also the home page's news
 * slider) and the meta line they share. Each whole tile is one link (the title's ::after covers it).
 */

/** "12 Dec 2026", in the company's own time zone (Guangzhou), the same on the server and in the browser. */
export const postDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Shanghai" });

const ease = "transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100";

function Cover({ post, sizes, eager }: { post: PostCard; sizes: string; eager?: boolean }) {
  return post.cover ? (
    <Image src={post.cover} alt={post.coverAlt} fill sizes={sizes} priority={eager} className={`object-cover ${ease}`} />
  ) : (
    <span aria-hidden="true" className="grid h-full place-items-center bg-[linear-gradient(135deg,var(--color-tile),var(--color-sand))] font-headline text-[clamp(28px,4vw,44px)] font-semibold text-ink/15">
      {KIND_LABEL[post.kind]}
    </span>
  );
}

/** The kind as a small white pill over a photo. */
function KindBadge({ post }: { post: Pick<PostCard, "kind"> }) {
  return (
    <span className="absolute top-3 left-3 z-[1] inline-flex h-7 items-center rounded-full bg-white/95 px-3 text-[12.5px] font-semibold text-ink shadow-soft">
      {KIND_LABEL[post.kind]}
    </span>
  );
}

/** "News · 12 Dec 2026 · 3 min read"; `kind={false}` leaves the kind out where a badge already shows it. */
export function PostMeta({ post, className, kind = true }: { post: Pick<PostCard, "kind" | "publishAt" | "minutes">; className?: string; kind?: boolean }) {
  return (
    <p className={className ?? "flex flex-wrap items-center gap-x-2 text-[13px] text-ink-2"}>
      {kind && (
        <>
          <span className="font-semibold text-brand">{KIND_LABEL[post.kind]}</span>
          <span aria-hidden="true" className="text-ink/30">·</span>
        </>
      )}
      <time dateTime={post.publishAt}>{postDate(post.publishAt)}</time>
      <span aria-hidden="true" className="text-ink/30">·</span>
      <span>{post.minutes} min read</span>
    </p>
  );
}

function ReadMore({ children = "Read the story" }: { children?: string }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink">
      {children}
      <Icon name="arrow" className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
    </span>
  );
}

/** The lead story. `wide`: photo and text side by side (a list too short for the Latest column); else stacked. */
export function PostLead({ post, wide }: { post: PostCard; wide?: boolean }) {
  return (
    <article className={`group relative grid rounded-card outline-offset-4 outline-brand has-[a:focus-visible]:outline-2 ${wide ? "gap-6 md:grid-cols-[1.3fr_1fr] md:items-center md:gap-10" : "gap-6"}`}>
      <div className={`relative overflow-hidden rounded-card bg-tile ${wide ? "aspect-[3/2]" : "aspect-[16/10]"}`}>
        <Cover post={post} sizes={wide ? "(min-width: 768px) 56vw, 100vw" : "(min-width: 1024px) 62vw, 100vw"} eager />
        {post.featured && (
          <span className="absolute top-4 left-4 z-[1] inline-flex h-8 items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-[13px] font-semibold text-ink shadow-soft">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
            Featured
          </span>
        )}
      </div>
      <div className="flex flex-col gap-3.5">
        <PostMeta post={post} />
        <h2 className="max-w-[24ch] font-headline text-[clamp(28px,3.2vw,44px)] leading-[1.08] font-semibold tracking-[-0.02em] text-balance">
          <Link href={`/news/${post.slug}`} className="outline-none after:absolute after:inset-0 after:z-[2]">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="line-clamp-3 max-w-[60ch] text-[17px] leading-relaxed text-ink-2">{post.excerpt}</p>}
        <span className="mt-1">
          <ReadMore />
        </span>
      </div>
    </article>
  );
}

/** A compact row for the Latest column: text first, small photo on the right. */
export function PostRow({ post }: { post: PostCard }) {
  return (
    <article className="group relative flex items-start gap-4 py-5 outline-offset-2 outline-brand has-[a:focus-visible]:outline-2">
      <div className="min-w-0 flex-1">
        <PostMeta post={post} className="flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-ink-2" />
        <h3 className="mt-1.5 line-clamp-3 font-headline text-[18px] leading-snug font-semibold text-balance">
          <Link href={`/news/${post.slug}`} className="outline-none after:absolute after:inset-0 after:z-[2] group-hover:underline group-hover:decoration-ink/30 group-hover:underline-offset-4">
            {post.title}
          </Link>
        </h3>
      </div>
      <div className="relative aspect-square w-[88px] flex-none overflow-hidden rounded-ph bg-tile">
        <Cover post={post} sizes="88px" />
      </div>
    </article>
  );
}

export function PostCardTile({ post, eager }: { post: PostCard; eager?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col rounded-card outline-offset-4 outline-brand has-[a:focus-visible]:outline-2">
      <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-tile">
        <Cover post={post} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" eager={eager} />
        <KindBadge post={post} />
      </div>
      <PostMeta post={post} kind={false} className="mt-4 flex flex-wrap items-center gap-x-2 text-[13px] text-ink-2" />
      <h3 className="mt-2 line-clamp-3 font-headline text-[21px] leading-[1.25] font-semibold tracking-[-0.01em] text-balance">
        <Link href={`/news/${post.slug}`} className="outline-none after:absolute after:inset-0 after:z-[2] group-hover:underline group-hover:decoration-ink/30 group-hover:underline-offset-4">
          {post.title}
        </Link>
      </h3>
      {post.excerpt && <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-ink-2">{post.excerpt}</p>}
      <span className="mt-auto pt-4">
        <ReadMore>Read more</ReadMore>
      </span>
    </article>
  );
}
