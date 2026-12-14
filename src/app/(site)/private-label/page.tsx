import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { PageLd } from "@/components/JsonLd";
import { ORG_ID } from "@/lib/site";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Icon, type IconName } from "@/components/Icon";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { AskInquiryButton } from "@/components/inquiry/AskInquiry";
import { ClosingBand } from "@/components/ui/ClosingBand";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { SectionText } from "@/components/ui/SectionText";
import { Txt } from "@/components/ui/Txt";
import { MOQ_PAIRS, PRIVATE_LABEL_MIN } from "@/lib/products";

/** The page's own search title and description; the admin panel (Pages) can write over both. */
const META = {
    title: "Private label and OEM footwear manufacturing",
    description: "Bespoke footwear development for private-label retailers and brands. MOQ from 600 pairs, custom outsoles, leathers, hardware and packaging.",
    path: "/private-label",
  };

/** What the page offers, as a service of the company, for search and answer engines. */
const SERVICE = {
  "@type": "Service",
  name: META.title,
  serviceType: "Private label footwear manufacturing",
  description: META.description,
  provider: { "@id": ORG_ID },
  areaServed: "Worldwide",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

const CAPABILITIES: {
  title: string;
  tag: string;
  desc: string;
  icon: IconName;
  items: string[];
}[] = [
  {
    title: "Custom uppers and leathers",
    tag: "Materials",
    desc: "Leathers, suedes and waterproof linings chosen for your style.",
    icon: "shield",
    items: [
      "Full-grain waterproof cowhide",
      "Water-resistant nubuck and suede",
      "Water-resistant nylon panels",
      "Merino wool and natural shearling lining",
    ],
  },
  {
    title: "Outsole tooling and moulds",
    tag: "Traction and lasts",
    desc: "Cold-rated rubber soles that keep their grip in winter.",
    icon: "sole",
    items: [
      "Exclusive tread mould CAD and prototyping",
      "Winter grip rubber compounds",
      "Dual-density shock-absorbing EVA midsoles",
      "Deep-lug siped snow geometries",
    ],
  },
  {
    title: "Hardware and brand detailing",
    tag: "Branding",
    desc: "Precision hardware finishes that stand up to salt, snow and moisture.",
    icon: "tag",
    items: [
      "Debossed genuine leather pull tabs",
      "Matte black and gunmetal speed-lace eyelets",
      "Water-resistant zips",
      "Woven damask tongue badges and custom aglets",
    ],
  },
  {
    title: "Retail packaging and barcodes",
    tag: "Packaging",
    desc: "Shelf-ready presentation set up to your distribution spec.",
    icon: "box",
    items: [
      "Rigid gift and kraft shoe boxes",
      "Pre-applied GS1 / UPC / EAN labels",
      "Branded tissue paper and care booklets",
      "Case-pack ratios sorted to your size curve",
    ],
  },
];

const TIERS = [
  {
    name: "Branded archive",
    moq: `${MOQ_PAIRS} pairs`,
    leadTime: "30–35 days",
    desc: "Pick any proven Chime Long silhouette and add your branded insole, heel emboss and retail box.",
    features: ["Existing tested lasts and outsoles", "Branded insole and foil-stamped heel", "Your branded outer shoe box", "Prototype confirmed in 10 days"],
    recommended: false,
  },
  {
    name: "Custom colourway and spec",
    moq: `${PRIVATE_LABEL_MIN} pairs`,
    leadTime: "40–45 days",
    desc: "Pantone-dyed leathers, custom hardware finishes and your choice of lining, on our proven lasts.",
    features: [
      "Your leather and collar-trim combinations",
      "Coloured metal eyelets and zip pulls",
      "Custom outsole rubber colour",
      "Polybag or shoe bag per pair",
      "Pre-production sample in 14 days",
    ],
    recommended: true,
  },
  {
    name: "Full bespoke tooling",
    moq: "1,200+ pairs",
    leadTime: "60–75 days",
    desc: "Ground-up development: your own last shapes, sole mould tooling and upper construction.",
    features: [
      "100% exclusive mould ownership",
      "3D CAD modelling and wooden test lasts",
      "Custom hardware tooling",
      "Waterproof and cold rating tests on samples",
      "A dedicated senior development lead",
    ],
    recommended: false,
  },
];

const STEPS = [
  {
    title: "Brief and tech pack",
    time: "Days 1–3",
    desc: "Send sketches and references, or start from one of our base styles. We return 2D/3D specs and material swatches.",
  },
  { title: "Prototype and fit", time: "Days 4–14", desc: "Our sample room builds fit and wear prototypes and sends them by express air for your approval." },
  {
    title: "Tooling and bulk run",
    time: "Days 15–55",
    desc: "Cutting, lasting and vulcanising, with quality checks throughout and photo or video reports before shipping.",
  },
  {
    title: "Customs and delivery",
    time: "Days 56–75",
    desc: "Container or LCL freight, cleared through customs and delivered to your 3PL or distribution centre.",
  },
];

/* Every word here is the admin panel's to change (Pages → Private label): each part is a SectionScope. */
const PATH = "/private-label";

export default function PrivateLabelPage() {
  return (
    <>
      <PageLd path={META.path} name={META.title} description={META.description} main={SERVICE} />
      <PageIntro
        crumbs={[{ href: "/", label: "Home" }, { label: "Private label" }]}
        eyebrow="OEM and custom footwear"
        title="Private label footwear, under your brand."
        text="OEM and private-label manufacturing for retailers, apparel brands and department stores."
      />

      {/* Overview */}
      <SectionScope id="h-overview" path={PATH}>
        <section
          aria-labelledby="h-overview"
          className="bg-studio relative overflow-hidden rounded-shell border border-line/60 p-[clamp(24px,4vw,56px)] shadow-soft"
        >
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
            <div>
              <Txt as="p" k="eyebrow" label="Small label" className="eyebrow">
                Turnkey production
              </Txt>
              <SectionText as="h2" part="title" id="h-overview" className="type-section mt-3">
                One partner, <em>sketch to shelf.</em>
              </SectionText>
              <SectionText part="sub" className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-ink-2">
                We handle the whole product lifecycle: pattern design, cold-rated soles, selected leathers, and DDP customs
                clearance to your warehouse door.
              </SectionText>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <OpenInquiryButton buyerType="Private label brand" className="btn btn-dark">
                  <Txt k="cta-brief" label="Button: submit a brief">
                    Submit a private label brief
                  </Txt>{" "}
                  <Icon name="arrow" />
                </OpenInquiryButton>
                <Link href="/catalog" className="btn btn-line">
                  <Txt k="cta-catalog" label="Button: base silhouettes">
                    Explore base silhouettes
                  </Txt>
                </Link>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3">
              {[
                [`${PRIVATE_LABEL_MIN} pr`, "Starting custom MOQ"],
                ["14 days", "Prototype turnaround"],
                ["QC", "Orders checked before shipping"],
                ["DDP", "Import customs handled for you"],
              ].map(([val, label], i) => (
                <div key={label} className="glass-card flex flex-col-reverse justify-end rounded-card p-5 shadow-xs">
                  <dt className="mt-1 text-[14px] text-muted">
                    <Txt k={`fact-${i + 1}-label`} label={`Figure ${i + 1}: label`}>
                      {label}
                    </Txt>
                  </dt>
                  <dd className="font-headline text-[clamp(26px,2.4vw,32px)] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                    <Txt k={`fact-${i + 1}-value`} label={`Figure ${i + 1}: number`}>
                      {val}
                    </Txt>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </SectionScope>

      {/* Capabilities */}
      <SectionScope id="h-capabilities" path={PATH}>
        <section aria-labelledby="h-capabilities" className="mt-sec">
          <SectionHead
            id="h-capabilities"
            eyebrow="Manufacturing scope"
            title={
              <>
                Every component, <em>made to your spec.</em>
              </>
            }
            sub="Each one tested for sub-zero flex, water immersion and abrasion."
          />
          <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((c, i) => (
              <li key={c.title} className="flex flex-col rounded-card bg-tile p-6">
                <span className="flex items-center justify-between gap-3">
                  <Icon name={c.icon} className="size-6! stroke-[1.4] text-brand" />
                  <Txt k={`cap-${i + 1}-tag`} label={`Capability ${i + 1}: tag`} className="type-label text-muted">
                    {c.tag}
                  </Txt>
                </span>
                <Txt as="h3" k={`cap-${i + 1}-title`} label={`Capability ${i + 1}: title`} className="mt-6 text-[16px] font-semibold">
                  {c.title}
                </Txt>
                <Txt as="p" k={`cap-${i + 1}-text`} label={`Capability ${i + 1}: text`} className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
                  {c.desc}
                </Txt>
                <ul className="mt-5 grid gap-2 border-t border-line pt-4 text-[14px] text-ink-2">
                  {c.items.map((it, j) => (
                    <li key={it} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-2 size-1.5 flex-none rounded-full bg-brand" />
                      <Txt k={`cap-${i + 1}-item-${j + 1}`} label={`Capability ${i + 1}: point ${j + 1}`}>
                        {it}
                      </Txt>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </SectionScope>

      {/* Programme tiers */}
      <SectionScope id="h-tiers" path={PATH}>
        <section aria-labelledby="h-tiers" className="mt-sec">
          <SectionHead
            id="h-tiers"
            eyebrow="Programme options"
            title={
              <>
                Three ways <em>to start.</em>
              </>
            }
          />
          <ul className="grid gap-3.5 lg:grid-cols-3">
            {TIERS.map((t, i) => (
              <li
                key={t.name}
                className={`flex flex-col rounded-shell p-7 ${t.recommended ? "bg-white shadow-[inset_0_0_0_2px_var(--color-ink)]" : "bg-tile"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <Txt as="h3" k={`tier-${i + 1}-name`} label={`Option ${i + 1}: name`} className="text-[16px] font-semibold">
                    {t.name}
                  </Txt>
                  {t.recommended && (
                    <Txt k="popular" label="Badge on the recommended option" className="type-label shrink-0 rounded-full bg-ink px-3 py-1.5 whitespace-nowrap text-white">
                      Most popular
                    </Txt>
                  )}
                </div>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-b border-line pb-5">
                  <Txt
                    k={`tier-${i + 1}-moq`}
                    label={`Option ${i + 1}: minimum`}
                    className="font-headline text-[clamp(32px,3vw,40px)] leading-none font-semibold tracking-[-0.02em] tabular-nums"
                  >
                    {t.moq}
                  </Txt>
                  <Txt k={`tier-${i + 1}-lead`} label={`Option ${i + 1}: lead time`} className="text-[14px] text-muted">
                    {`min. · ${t.leadTime}`}
                  </Txt>
                </p>
                <Txt as="p" k={`tier-${i + 1}-text`} label={`Option ${i + 1}: text`} className="mt-5 text-[14px] leading-relaxed text-ink-2">
                  {t.desc}
                </Txt>
                <ul className="mt-5 grid flex-1 content-start gap-2.5 text-[14px] text-ink-2">
                  {t.features.map((f, j) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Icon name="check" className="mt-0.5 size-4 flex-none text-brand" />
                      <Txt k={`tier-${i + 1}-item-${j + 1}`} label={`Option ${i + 1}: point ${j + 1}`}>
                        {f}
                      </Txt>
                    </li>
                  ))}
                </ul>
                <OpenInquiryButton
                  buyerType="Private label brand"
                  note={`Private label programme: ${t.name} (${t.moq}).`}
                  className={`btn mt-7 w-full ${t.recommended ? "btn-dark" : "btn-line"}`}
                >
                  <Txt k="cta-tier" label="Button on each option">
                    Start with this tier
                  </Txt>{" "}
                  <Icon name="arrow" />
                </OpenInquiryButton>
              </li>
            ))}
          </ul>
        </section>
      </SectionScope>

      {/* Development roadmap */}
      <SectionScope id="h-roadmap" path={PATH}>
        <section aria-labelledby="h-roadmap" className="mt-sec">
          <SectionHead
            id="h-roadmap"
            eyebrow="Development roadmap"
            title={
              <>
                From first sketch <em>to delivered carton.</em>
              </>
            }
          />
          <ol className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-card bg-tile p-6">
                <span className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-semibold text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <Txt k={`step-${i + 1}-time`} label={`Step ${i + 1}: when`} className="text-[13px] font-semibold text-brand tabular-nums">
                    {s.time}
                  </Txt>
                </span>
                <Txt as="p" k={`step-${i + 1}-title`} label={`Step ${i + 1}: title`} className="mt-6 text-[16px] font-semibold">
                  {s.title}
                </Txt>
                <Txt as="p" k={`step-${i + 1}-text`} label={`Step ${i + 1}: text`} className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
                  {s.desc}
                </Txt>
              </li>
            ))}
          </ol>
        </section>
      </SectionScope>

      <SectionScope id="h-close" path={PATH}>
        <ClosingBand
          id="h-close"
          eyebrow="Ready to build your line?"
          title="Talk directly with our OEM technical lead."
          text="Send your moodboard or volume plan. We sign an NDA on request."
          action={
            <div className="flex flex-none flex-wrap gap-2">
              <OpenInquiryButton buyerType="Private label brand" className="btn flex-none bg-white text-ink hover:bg-white/85">
                <Txt k="cta-brief" label="Button: start a brief">
                  Start a private label brief
                </Txt>{" "}
                <Icon name="arrow" />
              </OpenInquiryButton>
              <AskInquiryButton className="btn flex-none text-white ring-1 ring-white/30 hover:bg-white/10" />
            </div>
          }
        />
      </SectionScope>
    </>
  );
}
