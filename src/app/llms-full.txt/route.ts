import { CARTON, CONTAINERS, DOCUMENTS, MARKETS, QUALITY_STEPS, SIZE_CHART, VERIFY_STEPS } from "@/lib/buyer-desk";
import { COMPANY } from "@/lib/company";
import { pageCopy } from "@/lib/content/live";
import { loadContent } from "@/lib/content/store";
import { FAQ } from "@/lib/faq";
import { livePosts } from "@/lib/news/store";
import { aboutStyle, lc } from "@/lib/product-copy";
import { CASE_PACK, CASES_PER_PALLET, categoryOf, LEAD, LINE_LABEL, MOQ_CASES, MOQ_PAIRS, PACK, PRIVATE_LABEL_MIN, products, type ProductLine } from "@/lib/products";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { SITE_PAGES } from "@/lib/site-pages";

export const revalidate = 3600;

const LINES: ProductLine[] = ["women", "men", "kids"];
const days = (code: string) => parseInt(code, 10);

/**
 * llms-full.txt: complete standalone Markdown reference of Chime Long's company facts, wholesale terms, shipping
 * lanes, size charts, FAQ, full product catalog and live posts for RAG and answer-engine retrieval.
 */
export async function GET() {
  const [content, posts] = await Promise.all([loadContent(), livePosts()]);
  const visible = SITE_PAGES.filter((p) => content.pages[p.path]?.published !== false);

  const lines: string[] = [
    `# ${COMPANY.name} (${SITE_NAME}) — Complete Wholesale Reference`,
    "",
    `> ${COMPANY.name} (${SITE_NAME}) is a factory-direct wholesale footwear supplier founded in 2016 in Guangzhou, China, with offices in Guangzhou and Wenzhou. ${SITE_NAME} supplies wholesale boots, sneakers, loafers, pumps and sandals across ${products.length} styles for women, men and kids to retailers, distributors and private-label brands worldwide.`,
    "",
    `- Website: ${absoluteUrl("/")}`,
    `- Summary index: ${absoluteUrl("/llms.txt")}`,
    `- Trade desk email: ${COMPANY.email.general}`,
    `- Phone: ${COMPANY.phone}`,
    `- Working hours: ${COMPANY.hours}`,
    "",
    "## Wholesale order terms and lead times",
    "",
    `- Standard minimum order quantity (MOQ): ${MOQ_PAIRS} pairs per style and colourway (${MOQ_CASES} cases of ${PACK} pairs).`,
    `- Order increments: 5 cases (${5 * PACK} pairs) above the minimum.`,
    `- Private label and OEM minimum: from ${PRIVATE_LABEL_MIN} pairs per style for custom colourways and materials; 1,200+ pairs for exclusive outsole mould tooling.`,
    `- Tier pricing: volume pricing starts at 1,000 pairs per style.`,
    `- Quote turnaround: within ${days(LEAD.quote)} hours.`,
    `- Samples: ready in about ${days(LEAD.samples)} days; sample fees are credited 100% against confirmed bulk orders of ${MOQ_PAIRS}+ pairs.`,
    `- Bulk production: about ${days(LEAD.bulk)} days after sample approval and 30% deposit.`,
    `- Delivery: about ${days(LEAD.delivery)} days door-to-door on standard routes.`,
    "- Payment terms: 30% deposit on order confirmation, 70% balance against Bill of Lading and pre-shipment inspection report. Net 30/60 terms are available for approved established accounts, and Letters of Credit (LC at sight) for orders over $50,000 USD.",
    "- Defect policy: every batch is inspected before shipping; verified manufacturing defects are replaced or credited 100% on the next dispatch.",
    "",
    "## Shipping, Incoterms and container loads",
    "",
    "- DDP (Delivered Duty Paid): Chime Long handles ocean freight, destination import customs clearance, duties and delivery to the buyer's loading dock.",
    "- FOB (Free on Board): delivered to Ningbo or Shanghai export port and cleared for export to the buyer's freight forwarder.",
    "- EXW (Ex Works): collected from the factory gate for consolidated distributor loads (minimum 2,400 pairs / 200 cases).",
    `- Master carton specs: ${PACK} pairs per carton, ${CARTON.kg} kg gross weight, ${CARTON.cbm} CBM volume.`,
    `- Pallet load: ${CASES_PER_PALLET} master cartons (${CASES_PER_PALLET * PACK} pairs) on heat-treated ISPM-15 40\" × 48\" GMA pallets.`,
    ...CONTAINERS.map((c) => `- ${c.name}: about ${c.cases} cases (${(c.cases * PACK).toLocaleString("en-US")} pairs).`),
    "",
    "### Markets and trade lanes",
    "",
    ...MARKETS.flatMap((m) => [
      `- **${m.name}** (${m.countries.join(", ")}): arrives at ${m.port}; ocean transit ${m.transit}; terms ${m.terms.join(", ")}. Import notes: ${m.rules.join("; ")}.`,
    ]),
    "",
    "## Size conversions and 12-pair case pack ratios",
    "",
    ...LINES.flatMap((line) => {
      const packMap = new Map(CASE_PACK[line]);
      return [
        `### ${LINE_LABEL[line]}'s sizing`,
        "",
        ...SIZE_CHART[line].map((r) => `- US ${r.us} = EU ${r.eu} = UK ${r.uk} (${r.cm} cm): ${packMap.get(r.us) ?? 0} pairs per 12-pair case`),
        "",
      ];
    }),
    "## Quality control, compliance documents and verification",
    "",
    ...QUALITY_STEPS.map((s, i) => `${i + 1}. **${s.title}**: ${s.text}`),
    "",
    "Requestable test reports and export documents:",
    ...DOCUMENTS.map((d) => `- ${d.title} (${d.for})`),
    "",
    "Supplier verification before paying:",
    ...VERIFY_STEPS.map((v, i) => `${i + 1}. **${v.title}**: ${v.text}`),
    "",
    "## Wholesale buyer FAQ",
    "",
    ...FAQ.flatMap((cat, i) => [
      `### ${cat.name}`,
      "",
      ...cat.faqs.flatMap((f, j) => {
        const q = pageCopy("/faq", `faq-${i + 1}.q-${j + 1}`) ?? f.q;
        const a = pageCopy("/faq", `faq-${i + 1}.a-${j + 1}`) ?? f.a;
        return [`#### ${q}`, "", a, ""];
      }),
    ]),
    "## Indexable pages",
    "",
    ...visible.map((p) => `- [${p.name}](${absoluteUrl(p.path)}): ${p.summary}`),
    "",
    "## Product catalog specifications",
    "",
    ...LINES.flatMap((line) => [
      `### ${LINE_LABEL[line]}'s collection`,
      "",
      ...products
        .filter((p) => p.line === line)
        .flatMap((p) => [
          `#### ${SITE_NAME} ${p.name} ${lc(p.type)} (${p.id.toUpperCase()})`,
          "",
          `- URL: ${absoluteUrl(`/products/${p.slug}`)}`,
          `- Category: ${categoryOf(p)} | Colour: ${p.color.name} | Sizes: ${p.sizes}`,
          `- Materials: ${p.materials.map((m) => `${m.label}: ${m.value}`).join("; ")}`,
          ...aboutStyle(p).map((para) => `- ${para}`),
          "",
        ]),
    ]),
  ];

  if (content.pages["/news"]?.published !== false && posts.length) {
    lines.push(
      "## News and buyer advice",
      "",
      ...posts.flatMap((p) => [
        `### ${p.title}`,
        "",
        `- URL: ${absoluteUrl(`/news/${p.slug}`)} | Published: ${p.publishAt}`,
        ...(p.excerpt ? [`- Summary: ${p.excerpt}`] : []),
        "",
      ]),
    );
  }

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
