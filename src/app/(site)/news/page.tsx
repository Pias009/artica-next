import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { PageLd } from "@/components/JsonLd";
import { PostCardTile, PostLead, PostRow } from "@/components/news/PostCards";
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
const LATEST = 4;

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
  // the lead story: the featured post if it's in this list, else the newest
  const top = list.find((p) => p.featured) ?? list[0];
  const rest = list.filter((p) => p !== top);
  // beside it, the next few in a "Latest" column, when there are enough to fill one; the grid then pages through the others
  const latest = rest.length >= 3 ? rest.slice(0, LATEST) : [];
  const flow = rest.slice(latest.length);
  const pages = Math.max(1, Math.ceil(flow.length / PER_PAGE));
  const shown = flow.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const lead = page === 1 ? top : undefined;

  const counts = { all: all.length, ...Object.fromEntries(POST_KINDS.map((k) => [k, all.filter((p) => p.kind === k).length])) } as Record<PostKind | "all", number>;
  // the topics: every tag on a live post, the most used first
  const topics = Object.entries(
    all.flatMap((p) => p.tags).reduce<Record<string, number>>((m, t) => ((m[t] = (m[t] ?? 0) + 1), m), {}),
  )
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([t]) => t);

  const href = (o: { kind?: PostKind; tag?: string; page?: number }) => {
    const q = new URLSearchParams();
    if (o.kind) q.set("kind", o.kind);
    if (o.tag) q.set("tag", o.tag);
    if (o.page && o.page > 1) q.set("page", String(o.page));
    const s = q.toString();
    return s ? `${PATH}?${s}` : PATH;
  };

  return (
    <>
      <PageLd
        type="CollectionPage"
        path={PATH}
        name={kind === "blog" ? "Blog: advice for footwear buyers" : kind === "news" ? "Factory news and updates" : "News and blog"}
        description="Daily updates from Chime Long: new styles, factory and season news, trade shows, and practical advice for wholesale footwear buyers."
      />
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { label: "News & blog" }]}
          title="News from the factory, and ideas for your shelves."
          text="Daily updates from Chime Long: new styles and seasons, what's happening at the factory, trade shows, and practical advice for buying footwear wholesale."
        />
      </SectionScope>

      <SectionScope id="list" path={PATH}>
        <div className="mb-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line pb-4">
          <nav aria-label="Show posts" className="-mx-1 flex flex-wrap items-center gap-1">
            <Tab href={href({})} active={!kind && !tag} count={counts.all}>
              <Txt k="all" label="Filter: everything">
                All posts
              </Txt>
            </Tab>
            {POST_KINDS.map((k) => (
              <Tab key={k} href={href({ kind: k })} active={kind === k && !tag} count={counts[k]}>
                <Txt k={`kind-${k}`} label={`Filter: ${KIND_LABEL[k]}`}>
                  {KIND_LABEL[k]}
                </Txt>
              </Tab>
            ))}
            {tag && (
              <Link
                href={href({ kind })}
                aria-label={`Remove the ${tag} filter`}
                className="ml-1 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-soft px-4 text-[14px] font-semibold text-brand transition-colors hover:bg-brand-soft/70"
              >
                #{tag}
                <Icon name="close" className="size-4" />
              </Link>
            )}
          </nav>
          <p className="text-[14px] text-ink-2" aria-live="polite">
            {list.length === 1 ? "1 story" : `${list.length} stories`}
            {pages > 1 && ` · page ${page} of ${pages}`}
          </p>
        </div>

        {list.length === 0 ? (
          <div className="rounded-card bg-tile px-6 py-16 text-center">
            <span aria-hidden="true" className="mx-auto mb-5 grid size-12 place-items-center rounded-full bg-white text-brand shadow-soft">
              <Icon name="list" />
            </span>
            <Txt as="p" k="empty-title" label="No posts yet: heading" className="font-headline text-[26px] font-semibold">
              The first stories are on their way.
            </Txt>
            <Txt as="p" k="empty-text" label="No posts yet: line" className="mx-auto mt-2 max-w-[46ch] text-ink-2">
              Meanwhile, browse this season&apos;s styles or ask the trade desk anything.
            </Txt>
            <Link href="/catalog" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover">
              <Txt k="empty-button" label="No posts yet: button">
                Browse the catalog
              </Txt>
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
        ) : (
          <>
            {lead &&
              (latest.length > 0 ? (
                <div className="grid gap-12 lg:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)] lg:gap-14">
                  <PostLead post={lead} />
                  <aside aria-labelledby="h-latest" className="lg:border-l lg:border-line lg:pl-10">
                    <h2 id="h-latest" className="font-headline text-[22px] font-semibold tracking-[-0.01em]">
                      Latest
                    </h2>
                    <ul className="mt-1 divide-y divide-line">
                      {latest.map((p) => (
                        <li key={p.id}>
                          <PostRow post={p} />
                        </li>
                      ))}
                    </ul>
                    {topics.length > 0 && (
                      <div className="mt-6 border-t border-line pt-6">
                        <h2 className="text-[15px] font-semibold">Browse by topic</h2>
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {topics.map((t) => (
                            <li key={t}>
                              <Link href={href({ tag: t })} className="inline-flex min-h-11 items-center rounded-full bg-chip px-4 text-[14px] font-medium text-ink-2 transition-colors hover:bg-chip-hover hover:text-ink">
                                #{t}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </aside>
                </div>
              ) : (
                <PostLead post={lead} wide />
              ))}

            {shown.length > 0 && (
              <section aria-labelledby="h-posts" className={lead ? "mt-sec" : undefined}>
                {lead ? (
                  <div className="mb-8 flex items-end justify-between gap-4 border-t border-line pt-8">
                    <h2 id="h-posts" className="font-headline text-[clamp(26px,2.8vw,36px)] leading-tight font-semibold tracking-[-0.02em]">
                      More stories
                    </h2>
                  </div>
                ) : (
                  <h2 id="h-posts" className="sr-only">
                    Posts, page {page}
                  </h2>
                )}
                <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {shown.map((p, i) => (
                    <li key={p.id}>
                      <PostCardTile post={p} eager={!lead && i < 3} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {pages > 1 && (
              <nav aria-label="More posts" className="mt-14 flex flex-wrap items-center justify-center gap-2 border-t border-line pt-8 text-[15px] font-semibold">
                <PageLink href={page > 1 ? href({ kind, tag, page: page - 1 }) : undefined} label="Newer posts">
                  <Icon name="arrow" className="size-4 rotate-180" />
                  <span className="max-sm:sr-only">Newer</span>
                </PageLink>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
                  n === page ? (
                    <span key={n} aria-current="page" className="grid size-11 place-items-center rounded-full bg-ink text-white">
                      {n}
                    </span>
                  ) : (
                    <Link key={n} href={href({ kind, tag, page: n })} aria-label={`Page ${n}`} className="grid size-11 place-items-center rounded-full transition-colors hover:bg-chip">
                      {n}
                    </Link>
                  ),
                )}
                <PageLink href={page < pages ? href({ kind, tag, page: page + 1 }) : undefined} label="Older posts">
                  <span className="max-sm:sr-only">Older</span>
                  <Icon name="arrow" className="size-4" />
                </PageLink>
              </nav>
            )}
          </>
        )}
      </SectionScope>
    </>
  );
}

/** A filter tab: a pill with the number of posts it shows. */
function Tab({ href, active, count, children }: { href: string; active: boolean; count: number; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors ${active ? "bg-ink text-white" : "text-ink-2 hover:bg-chip hover:text-ink"}`}
    >
      {children}
      <span className={`min-w-6 rounded-full px-1.5 text-center text-[12px] leading-5 tabular-nums ${active ? "bg-white/15 text-white" : "bg-chip text-ink-2"}`}>{count}</span>
    </Link>
  );
}

/** Newer / Older: a link, or a quiet placeholder at either end. */
function PageLink({ href, label, children }: { href?: string; label: string; children: ReactNode }) {
  const cls = "inline-flex min-h-11 items-center gap-2 rounded-full px-4";
  return href ? (
    <Link href={href} aria-label={label} className={`${cls} bg-chip transition-colors hover:bg-chip-hover`}>
      {children}
    </Link>
  ) : (
    <span aria-hidden="true" className={`${cls} text-ink/30`}>
      {children}
    </span>
  );
}
