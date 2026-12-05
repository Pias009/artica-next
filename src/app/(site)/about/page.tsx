import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AboutGallery } from "@/components/about/AboutGallery";
import { SewingFilm, WalkFilm } from "@/components/about/AboutFilms";
import { AboutHero } from "@/components/about/AboutHero";
import { ProcessSteps, type Step } from "@/components/about/ProcessSteps";
import { Icon } from "@/components/Icon";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { AskInquiryButton } from "@/components/inquiry/AskInquiry";
import { ClosingBand } from "@/components/ui/ClosingBand";
import { EditableImage } from "@/components/ui/SectionData";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { SectionText } from "@/components/ui/SectionText";
import { Txt } from "@/components/ui/Txt";
import { aboutPhoto, aboutPhotos } from "@/lib/about-photos";
import { LEAD, MOQ_PAIRS, PACK } from "@/lib/products";

export const generateMetadata = (): Promise<Metadata> => editableMeta({
  title: "About us: wholesale footwear supplier in Guangzhou since 2016",
  description:
    "Guangzhou Chime Long Trading Co., Ltd. sources and exports wholesale shoes, boots and leather goods from Guangzhou and Wenzhou, with in-house sample development, production follow-up and quality control.",
  path: "/about",
});

/*
 * Every word and photo on this page is the admin panel's to change (Pages → About): each section is a SectionScope,
 * and its text (Txt, SectionText, SectionHead) and photos (EditableImage, PhotoMark) mark themselves for the panel and
 * show the admin's version when there is one. What's written here is the page as built.
 */
const PATH = "/about";
const Part = ({ id, children }: { id: string; children: ReactNode }) => (
  <SectionScope id={id} path={PATH}>
    {children}
  </SectionScope>
);

const days = (code: string) => code.replace(/^(\d+)d$/, "$1 days").replace(/^(\d+)h$/, "$1 hours");

/** The company at a glance, from its own profile. */
const GLANCE: [string, string][] = [
  ["Founded", "2016, Guangzhou"],
  ["Offices", "Guangzhou and Wenzhou"],
  ["We supply", "Shoes, boots and leather goods"],
  ["Buyers", "Retailers, distributors and private-label brands"],
];

/** What the team does for a buyer, from sourcing to the container. */
const SERVICES: { icon: "search" | "sample" | "layers" | "shield" | "truck"; title: string; text: string }[] = [
  { icon: "search", title: "Sourcing and supply chain", text: "The right factory for each style, from a network we have built across Guangzhou and Wenzhou since 2016." },
  { icon: "sample", title: "Sample development", text: "Our development team turns your idea, photo or tech pack into an accurate sample before you commit." },
  { icon: "layers", title: "Production follow-up", text: "A project manager follows your order on the factory floor and keeps you updated at every stage." },
  { icon: "shield", title: "Quality control", text: "Our inspectors check materials, the line and the finished pairs, so every pair is made properly." },
  { icon: "truck", title: "Export and shipping", text: "Packing, paperwork and container loading handled, to your port or your door." },
];

/** The terms every buyer asks about first, from the site's own numbers (lib/products.ts). */
const TERMS: [string, string][] = [
  ["Samples", `About ${days(LEAD.samples)}, one pair per style`],
  ["Production", `About ${days(LEAD.bulk)} after you confirm`],
  ["Minimum order", `${MOQ_PAIRS} pairs per style`],
  ["Case pack", `${PACK} pairs, mixed size run`],
  ["Quote", `Within ${days(LEAD.quote)}`],
];

const PILLARS = [
  {
    title: "Tannery integrity",
    subtitle: "LWG Gold Certified",
    desc: "We exclusively source premium 2.0–2.2mm heavy-gauge cowhides and full-grain suedes from Leather Working Group Gold-rated tanneries, ensuring non-toxic vegetable tanning and water recycling.",
  },
  {
    title: "Sub-zero rubber chemistry",
    subtitle: "Flexible to -25°C",
    desc: "Standard commercial boot outsoles harden and become slick below freezing. Our custom vulcanized nitrile compounds retain Shore A 60 elasticity in extreme sub-zero blizzard conditions.",
  },
  {
    title: "Waterproof bootie sealing",
    subtitle: "4-hour immersion rating",
    desc: "Unlike topical water-repellent sprays, every Chime Long style is constructed with a sealed hydrophilic inner membrane bootie with heat-welded tape over all needle puncture seams.",
  },
  {
    title: "Thermal foil strobel",
    subtitle: "Ground-cold decoupling",
    desc: "Over 70% of conductive heat loss occurs directly through cold pavement. Our soles integrate an aluminum thermal foil strobel board that radiates warmth back into the footbed.",
  },
];

const LAB_TESTS = [
  { test: "SATRA TM144", label: "Slip resistance on ice and wet floors", standard: "Coefficient > 0.42 on wet ice tile" },
  { test: "ISO 20344 §5.13", label: "Upper leather water penetration", standard: "Zero water ingress after 180 min" },
  { test: "Bally Penetrometer", label: "Dynamic sole flexing in water", standard: "50,000 flex cycles without leakage" },
  { test: "ASTM F2413", label: "Cold insulation at −25°C", standard: "< 5°C temp drop after 30 min exposure" },
];

const BADGES = ["BSCI audited", "SMETA 4-pillar", "LWG tannery Gold", "REACH compliant", "ISO 9001 certified"];

const NUMBERS: [string, string][] = [
  ["85,000 pr", "Monthly seasonal capacity across 4 lines"],
  ["100%", "Pre-shipment batch inspection before sealing"],
  ["120+", "Retail partners stocking Chime Long across NA"],
  ["0.4%", "Industry-lowest defect rate"],
];

/** A pair from leather to container, with the floor's own photo of each step. */
const STEPS: { slug: string; title: string; text: string }[] = [
  { slug: "step-materials", title: "Materials", text: "Leather, suede and linings are checked for grain, thickness and colour before anything is cut." },
  { slug: "step-cutting", title: "Cutting", text: "Pattern pieces are cut by machine, so every pair in a run matches." },
  { slug: "step-stitching", title: "Stitching", text: "Uppers are stitched on dedicated sewing lines, one stage per station." },
  { slug: "step-lasting", title: "Lasting and soles", text: "Each upper is pulled over its last, then the sole is attached and pressed." },
  { slug: "step-finishing", title: "Finishing", text: "Pairs are cleaned, checked and laced before they are boxed." },
  { slug: "step-cartons", title: "Packed in cases", text: `Boxed pairs go into export cartons, ${PACK} pairs to a case in a mixed size run.` },
  { slug: "floor-22", title: "Labelling", text: "Every carton is marked with your shipping marks, style, colour, size run and carton number, with your own labels and barcodes as ordered." },
  { slug: "step-container", title: "Container loading", text: "Cartons are loaded and sealed into the container for the trip to your port." },
];

/** The hero's photos, in the order they show: the showroom first, then the floors. */
const HERO = ["hero-showroom", "hero-sewing-hall", "hero-production-floor", "hero-warehouse"].map((slug) => aboutPhoto(slug)!);

/** The rooms behind the production floor, each with its photos. */
const ROOMS: { group: string; title: string; text: string }[] = [
  { group: "warehouse", title: "Raw material warehouse", text: "Leather and materials wait on automated racks and come to the line when a run needs them, so a reorder uses the same hides as the first." },
  { group: "sample", title: "Sample room", text: "Where our development team makes and corrects your samples before any bulk order starts. Changes to a last, a colour or a sole are made here." },
  { group: "testing", title: "Testing room", text: "Where materials and finished pairs are checked on the bench before a run is released." },
];

/** The showroom collage: the room wide, a tall wall of boots beside it, the display table and the meeting room under. */
const SHOWROOM_TILES = [
  { slug: "showroom-wide", caption: "The showroom", sizes: "(min-width: 1024px) 44vw, 100vw", className: "col-span-2 aspect-video lg:col-span-4 lg:row-span-3 lg:aspect-auto" },
  { slug: "showroom-boots", caption: "Boots on the wall", sizes: "(min-width: 1024px) 22vw, 50vw", className: "row-span-2 lg:col-span-2 lg:row-span-5" },
  { slug: "showroom-table", caption: "The display table", sizes: "(min-width: 1024px) 22vw, 50vw", className: "aspect-[4/3] lg:col-span-2 lg:row-span-2 lg:aspect-auto" },
  { slug: "showroom-meeting", caption: "The meeting room", sizes: "(min-width: 1024px) 22vw, 50vw", className: "aspect-[4/3] lg:col-span-2 lg:row-span-2 lg:aspect-auto" },
];

const VISIT = ["Handle every style in the range", "Compare leathers, linings and soles side by side", "Sit down with the trade desk and choose your size runs"];

/** A two-column fact list (label, value), each pair the admin's to rewrite as "<name>-<n>-label|value". */
function FactList({ name, title, rows }: { name: string; title: string; rows: [string, string][] }) {
  return (
    <>
      <Txt as="h3" k={`${name}-title`} label={`${title}: heading`} className="block text-[14px] font-semibold text-ink-2">
        {title}
      </Txt>
      <dl className="mt-3 border-t border-ink">
        {rows.map(([k, v], i) => (
          <div key={k} className="grid grid-cols-[minmax(0,140px)_minmax(0,1fr)] gap-4 border-b border-line py-3.5">
            <dt className="text-[14px] text-muted">
              <Txt k={`${name}-${i + 1}-label`} label={`${title} ${i + 1}: label`}>
                {k}
              </Txt>
            </dt>
            <dd className="text-[15px] font-semibold">
              <Txt k={`${name}-${i + 1}-value`} label={`${title} ${i + 1}: value`}>
                {v}
              </Txt>
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export default function AboutPage() {
  const steps: Step[] = STEPS.map((s) => ({ ...s, photo: aboutPhoto(s.slug) }));
  const band = aboutPhoto("band-factory-floor");
  const showroom = aboutPhotos("showroom");
  return (
    <>
      <Part id="intro">
        <AboutHero slides={HERO} />
      </Part>

      {/* who we are, in the company's own words, with the facts and terms buyers ask about first */}
      <Part id="h-intro">
        <section aria-labelledby="h-intro" className="mt-sec grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionText as="h2" part="title" id="h-intro" className="type-section max-w-[22ch]">
              Rooted in Guangzhou, the city of the kapok flower.
            </SectionText>
            <div className="mt-6 grid max-w-[62ch] gap-4 text-[17px] leading-relaxed text-ink-2">
              <Txt as="p" k="para-1" label="Paragraph 1">
                Founded in 2016, Guangzhou Chime Long Trading Co., Ltd. is an international trading company specialising in wholesale shoes, boots and leather goods for retailers, distributors and private-label brands around the world.
              </Txt>
              <Txt as="p" k="para-2" label="Paragraph 2">
                With offices in Guangzhou and Wenzhou, China&rsquo;s two leading shoe manufacturing centres, we work hand in hand with experienced factories. Our development team turns your ideas into accurate samples, and our project managers and quality inspectors follow every production run closely, so each pair leaves the line made right.
              </Txt>
              <Txt as="p" k="para-3" label="Paragraph 3">
                Like the kapok tree that blooms red across Guangzhou every spring, tough and brilliant, we bring the best of Chinese footwear to buyers everywhere, built on integrity and partnerships where both sides win.
              </Txt>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalog" className="btn btn-dark">
                <Txt k="cta-collection" label="Button: collection">
                  View current collection
                </Txt>{" "}
                <Icon name="arrow" />
              </Link>
              <OpenInquiryButton className="btn btn-line">
                <Txt k="cta-visit" label="Button: showroom visit">
                  Book a showroom visit
                </Txt>
              </OpenInquiryButton>
            </div>
          </div>
          <aside aria-label="Company facts and trade terms" className="grid gap-9 lg:col-span-5 lg:pt-2">
            <div>
              <FactList name="glance" title="At a glance" rows={GLANCE} />
            </div>
            <div>
              <FactList name="term" title="Working with us" rows={TERMS} />
              <Link href="/terms" className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-ink-2 hover:text-ink">
                <Txt k="terms-link" label="Link: full terms">
                  Full terms of trade
                </Txt>{" "}
                <Icon name="arrow" className="size-4" />
              </Link>
            </div>
          </aside>
        </section>
      </Part>

      {/* what the team does for a buyer: small cards, one row of five on wide screens */}
      <Part id="h-services">
        <section aria-labelledby="h-services" className="mt-sec">
          <SectionHead id="h-services" title="Your team on the ground in China." sub="One partner from the first sample to the sealed container, so doing business in China is simpler and more effective." />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {SERVICES.map((v, i) => (
              <li key={v.title} className="rounded-card bg-tile p-5">
                <span className="grid size-10 place-items-center rounded-full bg-white text-brand shadow-soft">
                  <Icon name={v.icon} className="size-[18px]" />
                </span>
                <Txt as="h3" k={`service-${i + 1}-title`} label={`Service ${i + 1}: title`} className="mt-4 block text-[15.5px] font-semibold">
                  {v.title}
                </Txt>
                <Txt as="p" k={`service-${i + 1}-text`} label={`Service ${i + 1}: text`} className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
                  {v.text}
                </Txt>
              </li>
            ))}
          </ul>
        </section>
      </Part>

      {/* how a pair is made: the steps stay put while their photos pass */}
      <Part id="h-steps">
        <section aria-labelledby="h-steps" className="mt-sec">
          <ProcessSteps steps={steps} />
        </section>
      </Part>

      {/* film 01: the sewing floor, the tall clip beside notes on how the uppers are made */}
      <Part id="h-sewing">
        <SewingFilm />
      </Part>

      {/* the floor itself, edge to edge, captioned like a figure */}
      <Part id="wide-floor-photo">
        <figure id="wide-floor-photo" className="bleed relative mt-sec h-[clamp(340px,58vw,780px)] overflow-hidden">
          <EditableImage k={band.slug} label="Wide photo" src={band.src} alt={band.alt} fill sizes="100vw" className="object-cover" />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgb(12_13_14/.55),transparent)]" />
          <figcaption className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1440px] items-end justify-between gap-6 px-(--shell-pad) pb-5 text-[13.5px] text-white/85">
            <Txt k="caption" label="Caption">
              A production floor we work with: cutting, stitching, lasting and packing under one roof.
            </Txt>
            <Txt k="place" label="Place (right of the caption)" className="hidden shrink-0 sm:inline">
              Guangzhou &middot; Wenzhou
            </Txt>
          </figcaption>
        </figure>
      </Part>

      {/* the rooms most buyers never see, one per row */}
      <Part id="h-rooms">
        <section aria-labelledby="h-rooms" className="mt-sec">
          <SectionHead id="h-rooms" title="Behind the production line." sub="Three rooms at the factories we work with that decide whether a reorder matches the first run." />
          <div className="border-t border-line">
            {ROOMS.map((r, k) => {
              const [main, ...more] = aboutPhotos(r.group);
              return (
                <article key={r.group} className="grid items-center gap-6 border-b border-line py-8 lg:grid-cols-12 lg:gap-12 lg:py-10">
                  <span className={`relative block aspect-[16/10] overflow-hidden rounded-shell bg-photo lg:col-span-7 ${k % 2 ? "lg:order-2" : ""}`}>
                    <EditableImage k={main.slug} label={`${r.title}: main photo`} src={main.src} alt={main.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
                  </span>
                  <div className={`lg:col-span-5 ${k % 2 ? "lg:order-1" : ""}`}>
                    <p className="text-[13px] font-semibold text-brand tabular-nums">{String(k + 1).padStart(2, "0")}</p>
                    <Txt
                      as="h3"
                      k={`title-${r.group}`}
                      label={`Room ${k + 1}: name`}
                      className="mt-2 block font-headline text-[clamp(24px,2.4vw,32px)] leading-tight font-semibold tracking-[-0.015em]"
                    >
                      {r.title}
                    </Txt>
                    <Txt as="p" k={`text-${r.group}`} label={`Room ${k + 1}: text`} className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-ink-2">
                      {r.text}
                    </Txt>
                    {more.length > 0 && (
                      <ul className="mt-6 grid max-w-[420px] grid-cols-3 gap-2">
                        {more.map((p, j) => (
                          <li key={p.slug} className="relative aspect-[4/3] overflow-hidden rounded-ph bg-photo">
                            <EditableImage k={p.slug} label={`${r.title}: photo ${j + 2}`} src={p.src} alt={p.alt} fill sizes="140px" className="object-cover" />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </Part>

      {/* film 02: the walk along the assembly line, full width on a dark band */}
      <Part id="h-walk">
        <WalkFilm />
      </Part>

      {/* everything else from the floor, as a contact sheet */}
      <Part id="h-floor">
        <section aria-labelledby="h-floor" className="mt-sec">
          <SectionHead id="h-floor" title="On the factory floor." sub="Lines, machines, packing and the people who run them. Open any photo to see it large." />
          <AboutGallery photos={aboutPhotos("gallery")} shown={12} />
        </section>
      </Part>

      {/* the showroom: what a visit is for in a panel as tall as the collage of the room beside it */}
      <Part id="h-showroom">
        <section aria-labelledby="h-showroom" className="mt-sec grid gap-5 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col rounded-shell bg-white p-7 shadow-soft sm:p-9 lg:col-span-4 lg:p-10">
            <SectionText as="h2" part="title" id="h-showroom" className="type-section">
              Visit the showroom.
            </SectionText>
            <SectionText part="sub" className="mt-4 text-[17px] leading-relaxed text-ink-2">
              Every style in the range on one floor, so a buying trip takes a day, not a week. We look forward to meeting you in China.
            </SectionText>
            <ul className="mt-7 grid gap-3.5 border-t border-line pt-6">
              {VISIT.map((v, i) => (
                <li key={v} className="flex gap-3 text-[15px]">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-brand" />
                  <Txt k={`visit-${i + 1}`} label={`Visit point ${i + 1}`}>
                    {v}
                  </Txt>
                </li>
              ))}
            </ul>
            {/* keeps the facts and buttons at the foot of the panel, never closer than 32px to the list */}
            <span aria-hidden="true" className="min-h-8 flex-1" />
            <dl className="grid grid-cols-[auto_auto] justify-start gap-x-10 gap-y-4 border-t border-line pt-6 text-[14px]">
              <div>
                <dt className="text-muted">
                  <Txt k="offices-label" label="Offices: label">
                    Offices
                  </Txt>
                </dt>
                <dd className="mt-0.5 font-semibold text-balance">
                  <Txt k="offices-value" label="Offices: value">
                    Guangzhou &middot; Wenzhou
                  </Txt>
                </dd>
              </div>
              <div>
                <dt className="text-muted">
                  <Txt k="visits-label" label="Visits: label">
                    Visits
                  </Txt>
                </dt>
                <dd className="mt-0.5 font-semibold">
                  <Txt k="visits-value" label="Visits: value">
                    By appointment
                  </Txt>
                </dd>
              </div>
            </dl>
            <div className="mt-7 flex flex-wrap gap-3">
              <OpenInquiryButton className="btn btn-dark">
                <Txt k="cta-book" label="Button: book a visit">
                  Book a visit
                </Txt>{" "}
                <Icon name="arrow" />
              </OpenInquiryButton>
              <Link href="/meet" className="btn btn-line">
                <Txt k="cta-tour" label="Button: video tour">
                  Video tour instead
                </Txt>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-8 lg:h-full lg:min-h-[clamp(580px,47vw,700px)] lg:grid-cols-6 lg:grid-rows-5">
            {SHOWROOM_TILES.map((t, i) => {
              const ph = showroom.find((p) => p.slug === t.slug);
              return ph ? (
                <figure key={t.slug} className={`group relative overflow-hidden rounded-card bg-photo ${t.className}`}>
                  <EditableImage
                    k={ph.slug}
                    label={`Showroom photo ${i + 1}`}
                    src={ph.src}
                    alt={ph.alt}
                    fill
                    sizes={t.sizes}
                    className="object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.04]"
                  />
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/55 to-transparent" />
                  <Txt as="figcaption" k={`caption-${ph.slug}`} label={`Showroom photo ${i + 1}: caption`} className="absolute bottom-3.5 left-4 text-[14px] font-semibold text-white">
                    {t.caption}
                  </Txt>
                </figure>
              ) : null;
            })}
          </div>
        </section>
      </Part>

      {/* the standards, laid out as a spec sheet */}
      <Part id="h-standards">
        <section aria-labelledby="h-standards" className="mt-sec">
          <SectionHead id="h-standards" title="Standards and testing." sub="How the boots are built for the cold, and the tests they are held to." />
          <div className="grid gap-12 border-t border-ink pt-8 lg:grid-cols-12 lg:gap-16">
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-7">
              {PILLARS.map((p, i) => (
                <div key={p.title}>
                  <dt>
                    <Txt k={`pillar-${i + 1}-tag`} label={`Standard ${i + 1}: tag`} className="block text-[13px] font-semibold text-brand">
                      {p.subtitle}
                    </Txt>
                    <Txt k={`pillar-${i + 1}-title`} label={`Standard ${i + 1}: title`} className="mt-1.5 block text-[17px] font-semibold">
                      {p.title}
                    </Txt>
                  </dt>
                  <dd className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
                    <Txt k={`pillar-${i + 1}-text`} label={`Standard ${i + 1}: text`}>
                      {p.desc}
                    </Txt>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="lg:col-span-5">
              <div className="flex items-baseline justify-between gap-3">
                <Txt as="h3" k="tests-title" label="Tests: heading" className="block text-[14px] font-semibold text-ink-2">
                  Laboratory tests
                </Txt>
                <Txt as="p" k="tests-note" label="Tests: note" className="text-[12.5px] text-muted">
                  Third-party SATRA &amp; Intertek verified
                </Txt>
              </div>
              <dl className="mt-3 border-t border-line">
                {LAB_TESTS.map((t, i) => (
                  <div key={t.test} className="border-b border-line py-3.5">
                    <dt className="flex items-baseline justify-between gap-3">
                      <Txt k={`test-${i + 1}-name`} label={`Test ${i + 1}: what it checks`} className="text-[15px] font-semibold">
                        {t.label}
                      </Txt>
                      <Txt k={`test-${i + 1}-code`} label={`Test ${i + 1}: standard`} className="shrink-0 text-[12.5px] font-semibold text-brand tabular-nums">
                        {t.test}
                      </Txt>
                    </dt>
                    <dd className="mt-0.5 text-[14px] text-ink-2">
                      <Txt k={`test-${i + 1}-result`} label={`Test ${i + 1}: result`}>
                        {t.standard}
                      </Txt>
                    </dd>
                  </div>
                ))}
              </dl>
              <Txt as="p" k="compliance" label="Compliance note" className="mt-6 text-[13.5px] leading-relaxed text-muted">
                Our partner factories work to European social compliance guidelines: fair living wages, dust-extracted bonding rooms, zero forced labour, and leather cutting scraps recycled into bonded insoles.
              </Txt>
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[13.5px] font-semibold">
                {BADGES.map((badge, i) => (
                  <li key={badge} className="inline-flex items-center gap-1.5">
                    <Icon name="check" className="size-3.5 text-brand" />
                    <Txt k={`badge-${i + 1}`} label={`Certification ${i + 1}`}>
                      {badge}
                    </Txt>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <dl className="mt-12 grid grid-cols-2 border-t border-line lg:grid-cols-4">
            {NUMBERS.map(([v, k], i) => (
              <div key={k} className={`flex flex-col-reverse justify-end gap-1 py-6 pr-4 ${i % 2 ? "border-l border-line pl-4 lg:pl-6" : ""} ${i === 2 ? "lg:border-l lg:border-line lg:pl-6" : ""}`}>
                <dt className="text-[13.5px] text-muted">
                  <Txt k={`number-${i + 1}-label`} label={`Figure ${i + 1}: label`}>
                    {k}
                  </Txt>
                </dt>
                <dd className="font-headline text-[clamp(28px,2.8vw,38px)] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                  <Txt k={`number-${i + 1}-value`} label={`Figure ${i + 1}: number`}>
                    {v}
                  </Txt>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </Part>

      <Part id="h-close">
        <ClosingBand
          id="h-close"
          title="Let's make your business in China easier."
          text="Request the line sheet and samples, or meet us in Guangzhou or Wenzhou. We're here for you any time."
          action={
            <div className="flex flex-none flex-wrap gap-2">
              <OpenInquiryButton className="btn flex-none bg-white text-ink hover:bg-white/85">
                <Txt k="cta-line-sheet" label="Button: line sheet">
                  Request line sheet
                </Txt>{" "}
                <Icon name="arrow" />
              </OpenInquiryButton>
              <AskInquiryButton className="btn flex-none text-white ring-1 ring-white/30 hover:bg-white/10">
                <Icon name="mail" className="size-4" />{" "}
                <Txt k="cta-ask" label="Button: ask">
                  Ask inquiry
                </Txt>
              </AskInquiryButton>
            </div>
          }
        />
      </Part>
    </>
  );
}
