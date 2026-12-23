import clsx from "clsx";
import { Txt } from "../ui/Txt";
import { DataCatalog, SectionImage } from "../ui/SectionData";
import Link from "next/link";
import { Icon, type IconName } from "../Icon";
import { ArrowLink, SectionHead } from "../ui/SectionHead";
import { aboutPhoto } from "@/lib/about-photos";
import { CONTAINERS, MARKET_COUNTRIES, MARKETS, SIZE_CHART } from "@/lib/buyer-desk";

/** A photo from the company's own factory and showroom shoot (Cloudinary). */
const own = (slug: string) => aboutPhoto(slug)!.src;

const men9 = SIZE_CHART.men.find((r) => r.us === "9")!;
const hc = CONTAINERS[CONTAINERS.length - 1];

/** A card's picture: a photo filling the frame, a cutout boot on the card ground, or the dotted world map. */
type DeskImage = { src: string; fit: "cover" | "contain" | "map" };

/** A card's key in the admin panel: its page, e.g. "size-guide". */
const slug = (href: string) => href.replace(/^\//, "");

/** Each buyer-desk page with the one fact that sells it, so the home page carries the main point of every page. */
export const DESK: { href: string; icon: IconName; title: string; fact: string; text: string; cta: string; image: DeskImage }[] = [
  {
    href: "/size-guide",
    icon: "rows",
    image: { src: "/images/workshop-boot-men.webp", fit: "contain" },
    title: "Size guide",
    fact: `US ${men9.us} = EU ${men9.eu} = UK ${men9.uk}`,
    text: "Every size in US, EU, UK and centimetres, with the pairs of each size in a case.",
    cta: "See all sizes",
  },
  {
    href: "/container-planner",
    icon: "box",
    image: { src: own("step-cartons"), fit: "cover" },
    title: "Container planner",
    fact: `${hc.cases} cases fill a ${hc.name}`,
    text: "Turn cases into pairs, pallets and containers, and see how much room is left.",
    cta: "Plan a load",
  },
  {
    href: "/ship-to",
    icon: "truck",
    image: { src: "/images/world-dots.svg", fit: "map" },
    title: "Ships to your country",
    fact: `${MARKET_COUNTRIES.length} countries, ${MARKETS.length} trade lanes`,
    text: "Port, transit time, trade terms and what your import needs, country by country.",
    cta: "Check your country",
  },
  {
    href: "/quality",
    icon: "shield",
    image: { src: own("room-testing-1"), fit: "cover" },
    title: "Quality and documents",
    fact: "Every batch inspected",
    text: "How each pair is checked, and the test reports you can ask for.",
    cta: "How we check",
  },
  {
    href: "/verify",
    icon: "lock",
    image: { src: "/images/hero-gallery-bg.jpg", fit: "cover" },
    title: "Verify us",
    fact: "We never change bank details by email",
    text: "Check who you're paying before the first deposit.",
    cta: "Ways to verify",
  },
  {
    href: "/meet",
    icon: "camera",
    image: { src: own("showroom-table"), fit: "cover" },
    title: "Meet us",
    fact: "Factory tours on a video call",
    text: "Walk the line live, or visit us in Guangzhou.",
    cta: "Book a call",
  },
];

/** The buyer desk: tools to plan the order and ways to check the supplier, one card each, every card a page. */
export function BuyerDesk({ heading = true }: { heading?: boolean }) {
  return (
    <section id="buyer-desk" aria-labelledby={heading ? "h-desk" : undefined} aria-label={heading ? undefined : "Buyer desk"} className={heading ? "mt-sec scroll-mt-24" : undefined}>
      {heading && (
        <SectionHead
          id="h-desk"
          eyebrow="Buyer desk"
          title={
            <>
              Plan the order, <em>check the supplier.</em>
            </>
          }
          sub="Shoe sizes, container loads, import rules, quality checks and our company details, ready before you email us."
          right={
            <Link href="/buyer-desk">
              <ArrowLink><Txt k="link" label="Link on the right">Open the buyer desk</Txt></ArrowLink>
            </Link>
          }
        />
      )}
      {/* small cards: a thumbnail, the page's one fact and a line, the whole card a link */}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DESK.map((d) => (
          <li key={d.href}>
            <Link href={d.href} className="group flex h-full items-center gap-3 rounded-card sm:gap-4 bg-tile p-2.5 pr-4 transition-colors hover:bg-chip-hover">
              <span className={clsx("relative block size-[84px] shrink-0 overflow-hidden rounded-ph sm:size-[92px]", d.image.fit === "cover" ? "bg-photo" : "bg-frost/70")}>
                <SectionImage
                  k={slug(d.href)}
                  src={d.image.src}
                  alt=""
                  fill
                  sizes="92px"
                  className={clsx(
                    "transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none",
                    d.image.fit === "cover" && "object-cover",
                    d.image.fit === "contain" && "object-contain p-[12%] drop-shadow-boot",
                    d.image.fit === "map" && "object-contain p-[8%] opacity-70",
                  )}
                />
              </span>
              <span className="min-w-0 flex-1 py-1">
                <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-2">
                  <Icon name={d.icon} className="size-4! shrink-0 stroke-[1.6] text-brand" />
                  <Txt k={`${slug(d.href)}.name`} label={`${d.title}: title`}>{d.title}</Txt>
                </span>
                <Txt k={`${slug(d.href)}.fact`} label={`${d.title}: big line`} className="mt-1 line-clamp-2 font-headline text-[17px] leading-snug font-semibold tracking-[-0.01em]">{d.fact}</Txt>
                <Txt k={`${slug(d.href)}.text`} label={`${d.title}: text`} className="mt-0.5 block text-[13px] leading-snug text-muted sm:line-clamp-1">{d.text}</Txt>
                <span className="sr-only">
                  <Txt k={`${slug(d.href)}.link`} label={`${d.title}: link`}>{d.cta}</Txt>
                </span>
              </span>
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-ink shadow-soft transition-transform duration-300 group-hover:translate-x-0.5">
                <Icon name="arrow" className="size-3.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <DataCatalog items={DESK.filter((d) => d.image.fit !== "map").map((d) => ({ k: slug(d.href), label: `${d.title}: photo`, kind: "image" as const, value: d.image.src }))} />
    </section>
  );
}
