import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { Icon } from "@/components/Icon";
import { postDate, PostCardTile } from "@/components/news/PostCards";
import { PostBody } from "@/components/news/PostBody";
import { ShareLinks } from "@/components/news/ShareLinks";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { COMPANY } from "@/lib/company";
import { extractFaq, KIND_LABEL, plainText, summaryOf } from "@/lib/news/model";
import { livePost, livePosts } from "@/lib/news/store";
import { absoluteUrl, ORG_ID, pageMeta, SITE_NAME } from "@/lib/site";

/*
 * One News or Blog post. Rendered at each visit from the cached post (store.ts), never kept as a finished page: a
 * scheduled post then goes live at its time exactly, and a link opened before then doesn't stay a "not found".
 */

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await livePost((await params).slug);
  if (!post) return { title: "Post not found", robots: { index: false } };
  const meta = pageMeta({ title: post.title, description: summaryOf(post, 150), path: `/news/${post.slug}`, ...(post.cover && { image: post.cover }) });
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: "article", publishedTime: post.publishAt, modifiedTime: post.updatedAt, tags: post.tags },
  };
}

export default async function PostPage({ params }: Props) {
  const post = await livePost((await params).slug);
  if (!post) notFound();

  const all = await livePosts();
  const others = all.filter((p) => p.id !== post.id);
  // more on the same kind and tags first, then the newest
  const score = (p: (typeof others)[number]) => (p.kind === post.kind ? 1 : 0) + p.tags.filter((t) => post.tags.includes(t)).length * 2;
  const related = [...others].sort((a, b) => score(b) - score(a) || b.publishAt.localeCompare(a.publishAt)).slice(0, 3);
  const url = absoluteUrl(`/news/${post.slug}`);
  // the stories either side of this one by date (the list is newest first)
  const at = all.findIndex((p) => p.id === post.id);
  const newer = at > 0 ? all[at - 1] : undefined;
  const older = at >= 0 ? all[at + 1] : undefined;
  const author = post.author || `${SITE_NAME} team`;
  const faqs = extractFaq(post.body);
  const personAuthor = post.author && !/\bteam$/i.test(post.author.trim()) ? { "@type": "Person", name: post.author } : { "@id": ORG_ID };

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": post.kind === "news" ? "NewsArticle" : "BlogPosting",
          headline: post.title,
          description: summaryOf(post, 150),
          datePublished: post.publishAt,
          dateModified: post.updatedAt,
          mainEntityOfPage: url,
          url,
          ...(post.cover && { image: [absoluteUrl(post.cover)] }),
          author: personAuthor,
          publisher: { "@id": ORG_ID },
          keywords: post.tags.join(", ") || undefined,
          articleSection: KIND_LABEL[post.kind],
          wordCount: plainText(post.body).split(" ").length,
          inLanguage: "en",
        }}
      />
      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${url}#faq`,
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }}
        />
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
            { "@type": "ListItem", position: 2, name: "News & blog", item: absoluteUrl("/news") },
            { "@type": "ListItem", position: 3, name: post.title, item: url },
          ],
        }}
      />

      <div aria-hidden="true" className="read-progress pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px] bg-brand" />

      <article>
        <header className="mx-auto max-w-[820px] pt-4 text-center md:pt-8">
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center justify-center gap-2 text-[14px] text-ink-2 max-md:[&_a]:-my-2.5 max-md:[&_a]:inline-block max-md:[&_a]:py-2.5">
            <Link href="/" className="hover:text-ink hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/news" className="hover:text-ink hover:underline">
              News &amp; blog
            </Link>
          </nav>
          <Link
            href={`/news?kind=${post.kind}`}
            className="inline-flex h-8 items-center rounded-full bg-brand-soft px-3.5 text-[13px] font-semibold text-brand transition-colors hover:bg-brand-soft/70 max-md:-my-1.5 max-md:h-11"
          >
            {KIND_LABEL[post.kind]}
          </Link>
          <h1 className="mx-auto mt-5 max-w-[22ch] font-headline text-[clamp(34px,5vw,62px)] leading-[1.05] font-semibold tracking-[-0.025em] text-balance">{post.title}</h1>
          {post.excerpt && <p className="mx-auto mt-6 max-w-[60ch] text-[clamp(17px,1.6vw,20px)] leading-relaxed text-ink-2 text-pretty">{post.excerpt}</p>}

          <div className="mx-auto mt-9 flex max-w-[680px] flex-wrap items-center justify-between gap-x-6 gap-y-4 border-y border-line py-4 text-left">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="grid size-11 flex-none place-items-center rounded-full bg-ink font-headline text-[16px] font-semibold text-white">
                {initials(author)}
              </span>
              <div className="text-[14px] leading-tight">
                <p className="font-semibold text-ink">{author}</p>
                <p className="mt-1 text-ink-2">
                  <time dateTime={post.publishAt}>{postDate(post.publishAt)}</time>
                  <span aria-hidden="true" className="mx-1.5 text-ink/30">·</span>
                  {post.minutes} min read
                </p>
              </div>
            </div>
            <ShareLinks url={url} title={post.title} />
          </div>
        </header>

        {post.cover && (
          <figure className="relative mx-auto mt-12 aspect-[16/9] max-w-[1200px] overflow-hidden rounded-shell bg-tile">
            <Image src={post.cover} alt={post.coverAlt} fill priority sizes="(min-width: 1260px) 1200px, 100vw" className="object-cover" />
          </figure>
        )}

        <div className="mx-auto mt-14 grid max-w-[1040px] gap-10 lg:grid-cols-[200px_minmax(0,680px)] lg:justify-between">
          <aside aria-label="About this post" className="max-lg:hidden">
            <dl className="sticky top-32 grid gap-6 text-[14px]">
              <div>
                <dt className="text-ink-2">Published</dt>
                <dd className="mt-1 font-semibold text-ink">
                  <time dateTime={post.publishAt}>{postDate(post.publishAt)}</time>
                </dd>
              </div>
              <div>
                <dt className="text-ink-2">Reading time</dt>
                <dd className="mt-1 font-semibold text-ink">{post.minutes} min</dd>
              </div>
              {post.tags.length > 0 && (
                <div>
                  <dt className="text-ink-2">Topics</dt>
                  <dd className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                    {post.tags.map((t) => (
                      <Link key={t} href={`/news?tag=${encodeURIComponent(t)}`} className="font-medium text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink">
                        #{t}
                      </Link>
                    ))}
                  </dd>
                </div>
              )}
              <div className="border-t border-line pt-6">
                <dt className="text-ink-2">Share</dt>
                <dd className="mt-3">
                  <ShareLinks url={url} title={post.title} className="grid w-max grid-cols-3 gap-2" />
                </dd>
              </div>
            </dl>
          </aside>

          <div className="min-w-0">
            <PostBody
              body={post.body}
              className="grid gap-6 text-[18px] leading-[1.75] text-ink-2 [&>p:first-child]:text-[20px] [&>p:first-child]:leading-[1.65] [&>p:first-child]:text-ink"
            />

            {post.tags.length > 0 && (
              <ul aria-label="Tags" className="mt-12 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <li key={t}>
                    <Link href={`/news?tag=${encodeURIComponent(t)}`} className="inline-flex min-h-11 items-center rounded-full bg-chip px-4 text-[14px] font-medium transition-colors hover:bg-chip-hover">
                      #{t}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 lg:hidden">
              <p className="text-[15px] font-semibold">Share this post</p>
              <ShareLinks url={url} title={post.title} />
            </div>
          </div>
        </div>
      </article>

      <SectionScope id="post-cta" path="/news">
        <aside className="mx-auto mt-16 grid max-w-[1040px] items-center gap-6 rounded-shell bg-tile p-7 sm:p-10 md:grid-cols-[1fr_auto] md:gap-10">
          <div className="flex items-start gap-4">
            <span aria-hidden="true" className="grid size-12 flex-none place-items-center rounded-full bg-white text-brand shadow-soft">
              <Icon name="chat" className="size-5" />
            </span>
            <div>
              <Txt as="p" k="title" label="Under each post: heading" className="font-headline text-[clamp(22px,2.2vw,28px)] leading-tight font-semibold">
                Buying for next season?
              </Txt>
              <Txt as="p" k="text" label="Under each post: line" className="mt-2 max-w-[52ch] text-[16px] text-ink-2">
                Ask the trade desk for the line sheet, tier pricing and sample timing.
              </Txt>
              <p className="mt-2 text-[14px] text-ink-2">
                Or write to{" "}
                <a href={`mailto:${COMPANY.email.general}`} className="font-medium text-ink underline decoration-ink/30 underline-offset-2 hover:decoration-ink">
                  {COMPANY.email.general}
                </a>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 max-md:pl-16 max-sm:pl-0">
            <OpenInquiryButton note={`About your post “${post.title}”: `} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white transition-colors hover:bg-accent-hover">
              <Txt k="button" label="Under each post: button">
                Send an inquiry
              </Txt>
              <Icon name="arrow" className="size-4" />
            </OpenInquiryButton>
            <Link href="/catalog" className="inline-flex min-h-12 shrink-0 items-center rounded-full bg-white px-6 text-[15px] font-semibold text-ink shadow-soft transition-colors hover:bg-chip">
              Browse the catalog
            </Link>
          </div>
        </aside>
      </SectionScope>

      {(newer || older) && (
        <nav aria-label="Next and previous posts" className="mx-auto mt-16 grid max-w-[1040px] gap-px overflow-hidden rounded-card bg-line sm:grid-cols-2">
          {[
            { p: older, label: "Previous story", align: "" },
            { p: newer, label: "Next story", align: "sm:text-right" },
          ].map(({ p, label, align }) =>
            p ? (
              <Link key={label} href={`/news/${p.slug}`} className={`group flex flex-col gap-2 bg-white p-6 transition-colors hover:bg-tile ${align}`}>
                <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-2 ${align ? "sm:justify-end" : ""}`}>
                  {label === "Previous story" && <Icon name="arrow" className="size-4 rotate-180 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none" />}
                  {label}
                  {label === "Next story" && <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />}
                </span>
                <span className="font-headline text-[19px] leading-snug font-semibold text-balance">{p.title}</span>
              </Link>
            ) : (
              <span key={label} aria-hidden="true" className="hidden bg-white sm:block" />
            ),
          )}
        </nav>
      )}

      {related.length > 0 && (
        <section aria-labelledby="h-more" className="mt-sec">
          <div className="mb-8 flex items-end justify-between gap-4 border-t border-line pt-8">
            <h2 id="h-more" className="font-headline text-[clamp(26px,2.8vw,36px)] leading-tight font-semibold tracking-[-0.02em]">
              More from the news desk
            </h2>
            <Link href="/news" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold">
              All posts
              <Icon name="arrow" className="size-4" />
            </Link>
          </div>
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.id}>
                <PostCardTile post={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** "Chime Long team" → "CL". */
const initials = (name: string) =>
  name
    .replace(/^the\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w) && w.toLowerCase() !== "team")
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "CL";
