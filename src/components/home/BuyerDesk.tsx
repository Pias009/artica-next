import clsx from "clsx";
import { Txt } from "../ui/Txt";
import { DataCatalog, SectionImage } from "../ui/SectionData";
import Link from "next/link";
import { Icon } from "../Icon";
import { ArrowLink, SectionHead } from "../ui/SectionHead";
import { DESK, type DeskTool } from "@/lib/desk-tools";

/** A card's key in the admin panel: its page, e.g. "size-guide". */
const slug = (href: string) => href.replace(/^\//, "");

const photos = (tools: DeskTool[]) =>
  tools.filter((d) => d.image.fit !== "map").map((d) => ({ k: slug(d.href), label: `${d.title}: photo`, kind: "image" as const, value: d.image.src }));

/** The buyer desk on the home page: the tools the page has no section of its own for, one card each. */
export function BuyerDesk() {
  const tools = DESK.filter((d) => d.home);
  return (
    <section id="buyer-desk" aria-labelledby="h-desk" className="mt-sec scroll-mt-24">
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
      <DeskCards tools={tools} />
      <DataCatalog items={photos(tools)} />
    </section>
  );
}

const GROUPS = [
  { id: "plan", title: "Plan the order" },
  { id: "check", title: "Check us first" },
] as const;

/** Every tool on the buyer desk page, under what it's for. */
export function DeskTools() {
  return (
    <section aria-label="Buyer desk tools" className="mt-sec grid gap-12">
      {GROUPS.map((g) => (
        <div key={g.id}>
          <Txt as="h2" k={`group-${g.id}`} label={`Group: ${g.title}`} className="type-section">
            {g.title}
          </Txt>
          {/* no line as built: it shows once the admin writes one */}
          <Txt as="p" k={`group-${g.id}-sub`} label={`Group: ${g.title}, line`} className="mt-3 text-[17px] text-ink-2 empty:hidden" />
          <div className="mt-6 md:mt-7">
            <DeskCards tools={DESK.filter((d) => d.group === g.id)} />
          </div>
        </div>
      ))}
      <DataCatalog items={photos(DESK)} />
    </section>
  );
}

/** Small cards: a thumbnail, the page's name and its one fact, the whole card a link. */
function DeskCards({ tools }: { tools: DeskTool[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((d) => (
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
              <Txt k={`${slug(d.href)}.name`} label={`${d.title}: title`} className="block font-headline text-[18px] leading-snug font-semibold tracking-[-0.01em]">{d.title}</Txt>
              <Txt k={`${slug(d.href)}.fact`} label={`${d.title}: fact`} className="mt-1 block text-[14px] leading-snug text-ink-2">{d.fact}</Txt>
              {/* no third line as built: it shows once the admin writes one */}
              <Txt k={`${slug(d.href)}.text`} label={`${d.title}: text`} className="mt-1 block text-[13px] leading-snug text-muted empty:hidden" />
              <span className="sr-only">
                <Txt k={`${slug(d.href)}.link`} label={`${d.title}: link`}>{d.cta}</Txt>
              </span>
            </span>
            <Icon name="arrow" className="size-4 shrink-0 text-ink-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-ink motion-reduce:transition-none" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
