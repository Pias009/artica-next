import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PostCardTile, PostMeta } from "@/components/news/PostCards";
import { PostBody } from "@/components/news/PostBody";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { COMPANY } from "@/lib/company";
import { KIND_LABEL, plainText, summaryOf } from "@/lib/news/model";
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
  const meta = pageMeta({ title: post.title, description: summaryOf(post, 160), path: `/news/${post.slug}`, ...(post.cover && { image: post.cover }) });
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

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": post.kind === "news" ? "NewsArticle" : "BlogPosting",
          headline: post.title,
          description: summaryOf(post, 160),
          datePublished: post.publishAt,
          dateModified: post.updatedAt,
          mainEntityOfPage: url,
          url,
          ...(post.cover && { image: [absoluteUrl(post.cover)] }),
          author: post.author ? { "@type": "Person", name: post.author } : { "@id": ORG_ID },
          publisher: { "@id": ORG_ID },
          keywords: post.tags.join(", ") || undefined,
          articleSection: KIND_LABEL[post.kind],
          wordCount: plainText(post.body).split(" ").length,
          inLanguage: "en",
        }}
      />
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

      <article>
        <header className="mx-auto max-w-[760px]">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[14px] text-ink-2 max-md:[&_a]:-my-2.5 max-md:[&_a]:inline-block max-md:[&_a]:py-2.5">
            <Link href="/" className="hover:text-ink hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/news" className="hover:text-ink hover:underline">
              News &amp; blog
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/news?kind=${post.kind}`} className="hover:text-ink hover:underline">
              {KIND_LABEL[post.kind]}
            </Link>
          </nav>
          <PostMeta post={post} />
          <h1 className="mt-4 font-headline text-[clamp(32px,4.6vw,56px)] leading-[1.06] font-semibold tracking-[-0.02em] text-balance">{post.title}</h1>
          {post.excerpt && <p className="mt-5 text-[19px] leading-relaxed text-ink-2">{post.excerpt}</p>}
          <p className="mt-6 text-[14px] text-ink-2">
            By <span className="font-semibold text-ink">{post.author || `the ${SITE_NAME} team`}</span>
          </p>
        </header>

        {post.cover && (
          <figure className="relative mx-auto mt-10 aspect-[3/2] max-w-[1040px] overflow-hidden rounded-card bg-tile">
            <Image src={post.cover} alt={post.coverAlt} fill priority sizes="(min-width: 1100px) 1040px, 100vw" className="object-cover" />
          </figure>
        )}

        <div className="mx-auto mt-10 max-w-[680px]">
          <PostBody body={post.body} />

          {post.tags.length > 0 && (
            <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <li key={t}>
                  <Link href={`/news?tag=${encodeURIComponent(t)}`} className="inline-flex min-h-11 items-center rounded-full bg-chip px-4 text-[14px] font-medium transition-colors hover:bg-chip-hover">
                    #{t}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>

      <SectionScope id="post-cta" path="/news">
        <aside className="mx-auto mt-14 flex max-w-[760px] flex-col items-start gap-4 rounded-card bg-tile p-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Txt as="p" k="title" label="Under each post: heading" className="text-[19px] font-semibold">
              Buying for next season?
            </Txt>
            <Txt as="p" k="text" label="Under each post: line" className="mt-1 text-[15px] text-ink-2">
              Ask the trade desk for the line sheet, tier pricing and sample timing.
            </Txt>
            <p className="mt-1 text-[14px] text-ink-2">
              <a href={`mailto:${COMPANY.email.general}`} className="underline underline-offset-2 hover:text-ink">
                {COMPANY.email.general}
              </a>
            </p>
          </div>
          <OpenInquiryButton note={`About your post “${post.title}”: `} className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-ink px-6 text-[15px] font-semibold text-white">
            <Txt k="button" label="Under each post: button">
              Send an inquiry
            </Txt>
          </OpenInquiryButton>
        </aside>
      </SectionScope>

      {related.length > 0 && (
        <section aria-labelledby="h-more" className="mt-sec">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 id="h-more" className="font-headline text-[clamp(24px,2.6vw,32px)] font-semibold">
              More from the news desk
            </h2>
            <Link href="/news" className="text-[15px] font-semibold underline underline-offset-4">
              All posts
            </Link>
          </div>
          <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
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
