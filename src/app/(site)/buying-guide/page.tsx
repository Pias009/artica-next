import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { PageIntro } from "@/components/PageIntro";
import { editableMeta } from "@/lib/content/meta";
import { LEAD, MOQ_CASES, MOQ_PAIRS, PACK, PRIVATE_LABEL_MIN } from "@/lib/products";
import { absoluteUrl, ORG_ID, SITE_NAME } from "@/lib/site";

/*
 * A buyer's guide to ordering wholesale shoes from China, written to be quoted: each section opens with a short,
 * complete answer to the question in its heading (what search snippets and AI answer engines lift), then the detail.
 * Every figure comes from the same constants the catalog, FAQ and quotes use, so the guide never drifts from the terms.
 */
const PATH = "/buying-guide";
const META = {
  title: "How to buy wholesale shoes from China: a buyer's guide",
  description: `How ordering wholesale shoes from China works, step by step: MOQ (${MOQ_PAIRS} pairs per style), samples, lead times, payment, DDP, FOB and EXW shipping, and quality checks.`,
  path: PATH,
};
export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

const days = (d: string) => d.replace("d", " days").replace("h", " hours");
const QUOTE = days(LEAD.quote);
const SAMPLES = days(LEAD.samples);
const BULK = days(LEAD.bulk);
const DELIVERY = days(LEAD.delivery);

/** The order, start to finish: the steps the guide walks through and the article's outline. */
const STEPS: { title: string; text: string; link?: { href: string; label: string } }[] = [
  {
    title: "Choose your styles",
    text: `Browse the catalog by line (women, men, kids), category and season, and add the styles you want to an inquiry. Each style is ordered in cases of ${PACK} pairs in a set size run.`,
    link: { href: "/catalog", label: "Open the catalog" },
  },
  {
    title: "Request a quote",
    text: `Send the inquiry with your quantities, destination and preferred trade term. The trade desk replies with pricing within ${QUOTE}.`,
    link: { href: "/inquiry", label: "Start an inquiry" },
  },
  {
    title: "Approve samples",
    text: `Samples are ready in about ${SAMPLES}. Check fit, materials and finish before you commit to bulk; sample fees are credited against a bulk order of ${MOQ_PAIRS} pairs or more.`,
  },
  {
    title: "Confirm the order and pay the deposit",
    text: "Production starts on a 30% deposit once the order and its specification are signed off.",
  },
  {
    title: "Production and quality control",
    text: `Bulk production takes about ${BULK}. Each order is checked during production and inspected before it ships.`,
    link: { href: "/quality", label: "How orders are checked" },
  },
  {
    title: "Pay the balance and ship",
    text: `The 70% balance is due against the bill of lading and the pre-shipment inspection certificate. Delivery takes about ${DELIVERY} on DDP, FOB or EXW terms.`,
    link: { href: "/shipping", label: "Shipping and trade terms" },
  },
];

/** The guide's questions, each with the short answer that opens its section. */
const SECTIONS: { id: string; q: string; a: string; more: ReactNode }[] = [
  {
    id: "moq",
    q: "What is the minimum order for wholesale shoes from China?",
    a: `At ${SITE_NAME} the minimum order is ${MOQ_PAIRS} pairs per style, which is ${MOQ_CASES} cases of ${PACK} pairs. Private-label orders, with your own branding, colours or materials, start at ${PRIVATE_LABEL_MIN} pairs per style.`,
    more: (
      <>
        <p>
          The minimum applies to each colourway, because each production lot is cut, dyed and lasted per colour. An order of one style in two colours is therefore{" "}
          {MOQ_PAIRS * 2} pairs. Mixing several styles in one shipment is normal: each style simply meets its own minimum.
        </p>
        <p>
          Cases ship in set size runs (for example US 7–13 for men), so you order cases rather than single sizes. Orders of 1,000 pairs or more can have a custom
          size ratio per case. Sizes for every line are in the <Link href="/size-guide">size guide</Link>.
        </p>
      </>
    ),
  },
  {
    id: "lead-time",
    q: "How long does it take to import shoes from China?",
    a: `Plan for about three months from first inquiry to delivery: a quote within ${QUOTE}, samples in about ${SAMPLES}, bulk production in about ${BULK}, then about ${DELIVERY} in transit.`,
    more: (
      <>
        <p>
          The longest part is production, so the date that matters is when you confirm bulk. Work back from the day the stock must be on your shelves: add transit,
          production and a margin for sample changes. The <Link href="/order-calendar">order calendar</Link> does this for each season and market.
        </p>
        <p>Transit varies by destination and trade term; ocean freight to Europe or the Americas takes longer than to nearby Asian ports. Every quote confirms the timing for your port.</p>
      </>
    ),
  },
  {
    id: "payment",
    q: "How do you pay a shoe supplier in China?",
    a: "The standard terms are a 30% deposit when the order is confirmed and the 70% balance against the bill of lading and pre-shipment inspection certificate, paid only to the company's own bank account. Letters of credit at sight are accepted for larger orders.",
    more: (
      <>
        <p>
          Paying the balance only once the goods are inspected and loaded protects you: you see the inspection result and the shipping document before the final
          payment. Established accounts can apply for Net 30 or Net 60 terms.
        </p>
        <p>
          Before any first payment, check who you are paying. The <Link href="/verify">verify us</Link> page lists the ways to confirm the company: registration,
          a live video tour, the bank account and independent inspection.
        </p>
      </>
    ),
  },
  {
    id: "incoterms",
    q: "What is the difference between DDP, FOB and EXW?",
    a: "They decide where the supplier's responsibility ends. EXW: you collect from the warehouse and handle everything after. FOB: the supplier delivers to the export port and clears export customs; your forwarder takes over. DDP: the supplier delivers to your door with import duties and customs paid.",
    more: (
      <>
        <p>
          DDP is the simplest for a first order or a small store: the price on the invoice is the landed cost, with no customs paperwork on your side. FOB suits
          buyers who already work with a freight forwarder and want to control the shipping. EXW gives you the most control and the most work.
        </p>
        <p>
          Which terms are available depends on your country. <Link href="/ship-to">Shipping by country</Link> lists the port, transit time and terms for each
          market, and the <Link href="/container-planner">container planner</Link> turns cases into cartons, volume and the container that fits.
        </p>
      </>
    ),
  },
  {
    id: "samples",
    q: "Should I order samples before a bulk order?",
    a: `Yes. Samples show the real fit, leather, lining and finish before you commit to ${MOQ_PAIRS} pairs or more. They are ready in about ${SAMPLES}, and their cost is credited against your bulk order.`,
    more: (
      <p>
        Check the samples against what you will sell: try the size run on real feet, flex the sole, and look at stitching, glue lines and the inside of the boot. Note
        any change you need before confirming bulk, because changes after production starts cost time.
      </p>
    ),
  },
  {
    id: "private-label",
    q: "Can I put my own brand on wholesale shoes?",
    a: `Yes. Private-label orders start at ${PRIVATE_LABEL_MIN} pairs per style and can carry your logo, your own colourways and materials, and your packaging, made on our existing lasts and soles.`,
    more: (
      <p>
        Private label takes a development round more than a catalog order, since the sample is made to your specification. The{" "}
        <Link href="/private-label">private label page</Link> covers the options and the process.
      </p>
    ),
  },
  {
    id: "quality",
    q: "How do I avoid quality problems when buying shoes from China?",
    a: "Approve a sample first, agree the specification in writing, and pay the balance only after a pre-shipment inspection. If a pair still arrives with a manufacturing defect, it is credited or replaced on your next shipment.",
    more: (
      <p>
        Ask for the checks made during production as well as the final inspection, and for the test reports your market requires. The{" "}
        <Link href="/quality">quality page</Link> explains each step and which reports buyers can request.
      </p>
    ),
  },
];

/** The guide as an article from the company, with its questions answered, for search and AI answer engines. */
const structuredData = () => {
  const url = absoluteUrl(PATH);
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      headline: META.title,
      description: META.description,
      url,
      mainEntityOfPage: url,
      inLanguage: "en",
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      about: ["Wholesale footwear", "Importing shoes from China", "Minimum order quantity", "Incoterms"],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: SECTIONS.map((s) => ({ "@type": "Question", name: s.q, acceptedAnswer: { "@type": "Answer", text: s.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Buying guide", item: url },
      ],
    },
  ];
};

const FACTS: [string, string][] = [
  ["Minimum order", `${MOQ_PAIRS} pairs per style`],
  ["Case pack", `${PACK} pairs per case`],
  ["Private label", `from ${PRIVATE_LABEL_MIN} pairs`],
  ["Quote", `within ${QUOTE}`],
  ["Samples", `about ${SAMPLES}`],
  ["Bulk production", `about ${BULK}`],
  ["Delivery", `about ${DELIVERY}`],
  ["Trade terms", "DDP, FOB, EXW"],
];

export default function BuyingGuidePage() {
  return (
    <>
      {structuredData().map((d, i) => (
        <JsonLd key={i} data={d} />
      ))}
      <PageIntro
        crumbs={[{ href: "/", label: "Home" }, { label: "Buying guide" }]}
        title="How to buy wholesale shoes from China."
        text={`A plain guide to ordering footwear from a supplier in Guangzhou: minimums, samples, lead times, payment, shipping terms and quality, with the numbers we work to.`}
      />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
        <article className="grid gap-3.5">
          {/* the short answer first: the whole process in one paragraph */}
          <section aria-labelledby="h-answer" className="rounded-shell bg-tile p-[clamp(24px,3.4vw,44px)]">
            <h2 id="h-answer" className="font-headline text-[clamp(24px,2.4vw,30px)] leading-tight font-semibold tracking-[-0.015em]">
              The short answer
            </h2>
            <p className="mt-4 max-w-[68ch] text-[17px] leading-relaxed text-ink-2">
              To buy wholesale shoes from China, choose your styles, request a quote, approve samples, pay a 30% deposit, and pay the balance once the order has been
              inspected and shipped. With {SITE_NAME}, orders start at {MOQ_PAIRS} pairs per style in cases of {PACK}, quotes come within {QUOTE}, samples take about{" "}
              {SAMPLES}, production about {BULK} and delivery about {DELIVERY}.
            </p>
          </section>

          <section aria-labelledby="h-steps" className="rounded-shell bg-tile p-[clamp(24px,3.4vw,44px)]">
            <h2 id="h-steps" className="font-headline text-[clamp(24px,2.4vw,30px)] leading-tight font-semibold tracking-[-0.015em]">
              The order, step by step
            </h2>
            <ol className="mt-5 divide-y divide-line border-t border-line">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4 py-5 last:pb-0">
                  <span className="grid size-8 flex-none place-items-center rounded-full bg-ink text-[13px] font-semibold text-white tabular-nums">{i + 1}</span>
                  <div>
                    <h3 className="text-[17px] font-semibold tracking-[-0.005em]">{s.title}</h3>
                    <p className="mt-1.5 max-w-[64ch] text-[15px] leading-relaxed text-ink-2">{s.text}</p>
                    {s.link && (
                      <Link href={s.link.href} className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-[14px] font-semibold hover:text-brand">
                        {s.link.label} <Icon name="arrow" className="size-3.5" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className="scroll-mt-28 rounded-shell bg-tile p-[clamp(24px,3.4vw,44px)]">
              <h2 id={`h-${s.id}`} className="font-headline text-[clamp(22px,2.2vw,28px)] leading-tight font-semibold tracking-[-0.015em]">
                {s.q}
              </h2>
              <p className="mt-4 max-w-[68ch] text-[16px] leading-relaxed font-medium text-ink">{s.a}</p>
              <div className="mt-3 grid max-w-[68ch] gap-3 text-[15px] leading-relaxed text-ink-2 [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-brand">
                {s.more}
              </div>
            </section>
          ))}
        </article>

        {/* the numbers at a glance and the way to start, kept in view while reading */}
        <aside className="grid gap-3.5 lg:sticky lg:top-28">
          <div className="rounded-shell bg-tile p-7">
            <p className="type-label text-muted">At a glance</p>
            <dl className="mt-3 divide-y divide-line text-[14px]">
              {FACTS.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-2">{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div data-deco="card" className="rounded-shell bg-studio p-7">
            <p className="eyebrow">Trade desk</p>
            <h2 className="mt-3 font-headline text-[24px] leading-tight font-semibold tracking-[-0.01em]">Ready for a quote?</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">Tell us the styles and quantities; pricing comes back within {QUOTE}.</p>
            <OpenInquiryButton className="btn btn-dark mt-5 w-full">
              Get wholesale pricing <Icon name="arrow" />
            </OpenInquiryButton>
            <Link href="/faq" className="btn btn-line mt-2 w-full">
              Read the buyer FAQ
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
