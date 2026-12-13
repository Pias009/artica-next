import Link from "next/link";
import { PostCardTile } from "../news/PostCards";
import { ArrowLink, SectionHead } from "../ui/SectionHead";
import { Txt } from "../ui/Txt";
import { livePosts } from "@/lib/news/store";
import { NewsTrack } from "./NewsTrack";

const SHOWN = 8;

/**
 * The newest posts from News & blog in one sliding row; each card opens its story at /news/[slug]. Left out of the
 * page while nothing is published. The list is cached under NEWS_TAG, so a save in Admin → News refreshes it here too.
 */
export async function NewsSlider() {
  const list = (await livePosts()).slice(0, SHOWN);
  if (list.length === 0) return null;

  return (
    <section id="news" aria-labelledby="h-news" className="mt-sec scroll-mt-24">
      <SectionHead
        id="h-news"
        title={
          <>
            News from the factory, <em>and ideas for your shelves.</em>
          </>
        }
        sub="New styles, factory and season updates, trade shows, and advice for wholesale buyers."
        right={
          <Link href="/news">
            <ArrowLink>
              <Txt k="link" label="Link on the right">
                All news & blog
              </Txt>
            </ArrowLink>
          </Link>
        }
      />
      <NewsTrack label="news">
        {list.map((p) => (
          <li key={p.id} className="w-[82%] flex-none snap-start sm:w-[46%] lg:w-[31.5%]">
            <PostCardTile post={p} />
          </li>
        ))}
      </NewsTrack>
    </section>
  );
}
