import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { PageIntro } from "@/components/PageIntro";
import { ProductCard } from "@/components/product/ProductCard";
import { CATEGORY_PAGES, categoryPage, stylesOn, type CategoryPage } from "@/lib/category-pages";
import { loadContent } from "@/lib/content/store";
import { CASE_PACK, LEAD, MOQ_CASES, MOQ_PAIRS, PACK, type Product } from "@/lib/products";
import { absoluteUrl, ORG_ID, pageMeta, SITE_NAME } from "@/lib/site";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return CATEGORY_PAGES.map((c) => ({ category: c.slug }));
}

/** The page and its styles; not found when the catalog is unpublished or every style on it is hidden. */
async function load(params: Props["params"]) {
  const content = await loadContent();
  const c = categoryPage((await params).category);
  if (!c || content.pages["/catalog"]?.published === false) return null;
  const styles = stylesOn(c);
  return styles.length ? { c, styles } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load(params);
  if (!found) return {};
  const { c, styles } = found;
  return pageMeta({ title: c.title, description: c.description, path: `/catalog/${c.slug}`, image: styles[0].outer.src });
}

function structuredData(c: CategoryPage, styles: Product[]) {
  const url = absoluteUrl(`/catalog/${c.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    name: c.title,
    description: c.description,
    url,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", url: absoluteUrl("/") },
    about: { "@id": ORG_ID },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Catalog", item: absoluteUrl("/catalog") },
        { "@type": "ListItem", position: 3, name: c.name, item: url },
      ],
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: styles.length,
      itemListElement: styles.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${SITE_NAME} ${p.name}`,
        url: absoluteUrl(`/products/${p.slug}`),
      })),
    },
  };
}

const days = (lead: string) => `${parseInt(lead, 10)} days`;
/** Heel is left out: only some styles state one, and their own pages do. */
const SPEC_COLUMNS = ["Upper", "Lining", "Closure", "Outsole"];
const H2 = "font-headline text-[clamp(22px,2.2vw,28px)] leading-tight font-semibold tracking-[-0.015em]";
const PANEL = "rounded-shell bg-tile p-[clamp(24px,3.4vw,44px)]";

export default async function CategoryLandingPage({ params }: Props) {
  const found = await load(params);
  if (!found) notFound();
  const { c, styles } = found;
  const spec = (p: Product, label: string) => p.materials.find((m) => m.label === label)?.value;
  // a column no style here fills in (the lining of a sandal) is left out
  const columns = SPEC_COLUMNS.filter((label) => styles.some((p) => spec(p, label)));
  const facts = [
    ["Minimum order", `${MOQ_PAIRS} pairs per style`],
    ["Case pack", `${PACK} pairs, mixed sizes`],
    ["First order", `${MOQ_CASES} cases`],
    ["Sizes", styles[0].sizes],
    ["Samples", `about ${days(LEAD.samples)}`],
    ["Production", `about ${days(LEAD.bulk)}`],
    ["Trade terms", "DDP, FOB or EXW"],
  ];

  return (
    <>
      <JsonLd data={structuredData(c, styles)} />
      <PageIntro
        crumbs={[{ href: "/", label: "Home" }, { href: "/catalog", label: "Catalog" }, { label: c.name }]}
        title={c.h1}
        text={c.intro}
      />

      <section aria-labelledby="h-styles">
        <h2 id="h-styles" className="h-sec mb-5">
          {styles.length === 1 ? "The style" : `${styles.length} styles to choose from`}
        </h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-3.5 lg:grid-cols-4">
          {styles.map((p) => (
            <ProductCard key={p.id} p={p} single sizes="(max-width: 1023px) 50vw, 340px" className="h-full" />
          ))}
        </div>
      </section>

      <section aria-labelledby="h-compare" className="mt-sec">
        <h2 id="h-compare" className="h-sec">Compare the styles</h2>
        {/* wide on a phone, so it scrolls inside its own box; focusable so the keyboard can scroll it too */}
        <div tabIndex={0} role="region" aria-labelledby="h-compare" className="mt-5 overflow-x-auto rounded-shell bg-tile px-[clamp(16px,2.4vw,32px)] py-3">
          <table className="w-full min-w-[680px] text-left text-[14px]">
            <thead>
              <tr className="border-b border-line text-ink-2">
                {["Style", "Colour", ...columns].map((h) => (
                  <th key={h} scope="col" className="py-3 pr-4 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {styles.map((p) => (
                <tr key={p.id}>
                  <th scope="row" className="py-3 pr-4 font-semibold">
                    <Link href={`/products/${p.slug}`} className="underline underline-offset-2 hover:text-brand">{p.name}</Link>
                  </th>
                  <td className="py-3 pr-4">{p.color.name}</td>
                  {columns.map((label) => (
                    <td key={label} className="py-3 pr-4 text-ink-2">{spec(p, label) ?? "—"}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-sec grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
        <article className="grid gap-3.5">
          {c.sections.map((s) => (
            <section key={s.h} className={PANEL}>
              <h2 className={H2}>{s.h}</h2>
              <div className="mt-4 grid max-w-[68ch] gap-3 text-[16px] leading-relaxed text-ink-2">
                {s.p.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </section>
          ))}
          <section aria-labelledby="h-questions" className={PANEL}>
            <h2 id="h-questions" className={H2}>Questions buyers ask</h2>
            <div className="mt-2 divide-y divide-line">
              {c.faqs.map((f) => (
                <div key={f.q} className="py-5 last:pb-0">
                  <h3 className="text-[17px] font-semibold">{f.q}</h3>
                  <p className="mt-1.5 max-w-[68ch] text-[15px] leading-relaxed text-ink-2">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        </article>

        <aside className="grid gap-3.5 lg:sticky lg:top-28">
          <div className="rounded-shell bg-tile p-7">
            <h2 className="text-[17px] font-semibold">Ordering</h2>
            <dl className="mt-3 divide-y divide-line text-[14px]">
              {facts.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink-2">{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[13px] leading-relaxed text-ink-2">
              One case holds {CASE_PACK[c.line].map(([size, n]) => `${n} × ${size}`).join(", ")}. See the{" "}
              <Link href="/size-guide" className="font-semibold underline underline-offset-2">size guide</Link> for EU, UK and centimetres.
            </p>
            <OpenInquiryButton className="btn btn-dark mt-5 w-full">
              Get wholesale pricing <Icon name="arrow" />
            </OpenInquiryButton>
          </div>
          <nav aria-labelledby="h-more" className="rounded-shell bg-tile p-7">
            <h2 id="h-more" className="text-[17px] font-semibold">Keep planning</h2>
            <ul className="mt-2 text-[15px]">
              {[
                ...c.see.map((slug) => categoryPage(slug)).filter((x) => x !== undefined && stylesOn(x).length > 0).map((x) => [`/catalog/${x!.slug}`, x!.name]),
                ["/buying-guide", "How to buy from China"],
                ["/order-calendar", "Order calendar"],
                ["/ship-to", "Shipping by country"],
                ["/private-label", "Private label"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-10 items-center font-medium underline underline-offset-2 hover:text-brand">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </>
  );
}
