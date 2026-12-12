import type { Metadata } from "next";
import Link from "next/link";
import { PostCardTile, PostLead } from "@/components/news/PostCards";
import { PageIntro } from "@/components/PageIntro";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { editableMeta } from "@/lib/content/meta";
import { KIND_LABEL, POST_KINDS, type PostKind } from "@/lib/news/model";
import { livePosts } from "@/lib/news/store";

/*
 * News & blog: daily updates from the factory and articles for buyers. The posts are written, scheduled and published
 * in the admin panel (Admin → News); the words around them are the Pages section's (Pages → News & blog).
 */

const PATH = "/news";
const PER_PAGE = 12;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const kind = POST_KINDS.find((k) => k === one(sp.kind));
  const meta = await editableMeta({
    title: kind === "blog" ? "Blog: advice for footwear buyers" : kind === "news" ? "Factory news and updates" : "News and blog",
    description: "Daily updates from Chime Long: new styles, factory and season news, trade shows, and practical advice for wholesale footwear buyers.",
    path: PATH,
  });
  // filtered and older pages point search engines at the main list
  return one(sp.tag) || Number(one(sp.page)) > 1 ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function NewsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const kind = POST_KINDS.find((k) => k === one(sp.kind)) as PostKind | undefined;
  const tag = one(sp.tag)?.slice(0, 40);
  const page = Math.max(1, Math.floor(Number(one(sp.page)) || 1));

  const all = await livePosts();
  const list = all.filter((p) => (!kind || p.kind === kind) && (!tag || p.tags.some((t) => t.toLowerCase() === tag.toLowerCase())));
  // the lead story: the featured post if it's in this list, else the newest; only on the first page
  const lead = page === 1 ? (list.find((p) => p.featured) ?? list[0]) : undefined;
  const rest = list.filter((p) => p !== lead);
  const pages = Math.max(1, Math.ceil(rest.length / PER_PAGE));
  const shown = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const href = (o: { kind?: PostKind; tag?: string; page?: number }) => {
    const q = new URLSearchParams();
    if (o.kind) q.set("kind", o.kind);
    if (o.tag) q.set("tag", o.tag);
    if (o.page && o.page > 1) q.set("page", String(o.page));
    const s = q.toString();
    return s ? `${PATH}?${s}` : PATH;
  };
  const chip = "inline-flex min-h-11 items-center rounded-full px-4 text-[14px] font-medium transition-colors";

  return (
    <>
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { label: "News & blog" }]}
          title="News from the factory, and ideas for your shelves."
          text="Daily updates from Chime Long: new styles and seasons, what's happening at the factory, trade shows, and practical advice for buying footwear wholesale."
        />
      </SectionScope>

      <SectionScope id="list" path={PATH}>
        <nav aria-label="Show posts" className="mb-8 flex flex-wrap items-center gap-2">
          <Link href={href({})} aria-current={!kind && !tag ? "page" : undefined} className={`${chip} ${!kind && !tag ? "bg-ink text-white" : "bg-chip hover:bg-chip-hover"}`}>
            <Txt k="all" label="Filter: everything">
              All posts
            </Txt>
          </Link>
          {POST_KINDS.map((k) => (
            <Link key={k} href={href({ kind: k })} aria-current={kind === k && !tag ? "page" : undefined} className={`${chip} ${kind === k && !tag ? "bg-ink text-white" : "bg-chip hover:bg-chip-hover"}`}>
              <Txt k={`kind-${k}`} label={`Filter: ${KIND_LABEL[k]}`}>
                {KIND_LABEL[k]}
              </Txt>
            </Link>
          ))}
          {tag && (
            <Link href={href({ kind })} className={`${chip} bg-ink text-white`} aria-label={`Remove the ${tag} filter`}>
              #{tag} <span aria-hidden="true" className="ml-2 opacity-70">×</span>
            </Link>
          )}
        </nav>

        {list.length === 0 ? (
          <div className="rounded-card bg-tile px-6 py-14 text-center">
            <Txt as="p" k="empty-title" label="No posts yet: heading" className="font-headline text-[24px] font-semibold">
              The first stories are on their way.
            </Txt>
            <Txt as="p" k="empty-text" label="No posts yet: line" className="mx-auto mt-2 max-w-[46ch] text-ink-2">
              Meanwhile, browse this season&apos;s styles or ask the trade desk anything.
            </Txt>
            <Link href="/catalog" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-ink px-6 text-[15px] font-semibold text-white">
              <Txt k="empty-button" label="No posts yet: button">
                Browse the catalog
              </Txt>
            </Link>
          </div>
        ) : (
          <>
            {lead && <PostLead post={lead} />}
            {shown.length > 0 && (
              <section aria-labelledby="h-posts" className={lead ? "mt-12" : undefined}>
                <h2 id="h-posts" className="sr-only">
                  {lead ? "More posts" : `Posts, page ${page}`}
                </h2>
                <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((p, i) => (
                  <li key={p.id}>
                    <PostCardTile post={p} eager={!lead && i < 3} />
                  </li>
                ))}
                </ul>
              </section>
            )}
            {pages > 1 && (
              <nav aria-label="More posts" className="mt-12 flex items-center justify-between gap-4 text-[15px] font-semibold">
                {page > 1 ? (
                  <Link href={href({ kind, tag, page: page - 1 })} className="inline-flex min-h-11 items-center rounded-full bg-chip px-5 hover:bg-chip-hover">
                    ← Newer
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-[14px] font-normal text-ink-2">
                  Page {page} of {pages}
                </span>
                {page < pages ? (
                  <Link href={href({ kind, tag, page: page + 1 })} className="inline-flex min-h-11 items-center rounded-full bg-chip px-5 hover:bg-chip-hover">
                    Older →
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </>
        )}
      </SectionScope>
    </>
  );
}
