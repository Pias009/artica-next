import { Icon } from "@/components/Icon";
import Link from "next/link";
import type { Metadata } from "next";
import { loadContent } from "@/lib/content/store";
import { cookies } from "next/headers";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { CatalogIntroPanel, CatalogTerms } from "@/components/product/CatalogIntroPanel";
import { CatalogView } from "@/components/product/CatalogView";
import { EMPTY, parseCatalogParams, type CatalogState } from "@/lib/catalog-filters";
import { categoryOf, MOQ_PAIRS, PACK, products, type Product, type ProductLine } from "@/lib/products";
import { NEW_NOW_PATH, newNowPageWords } from "@/lib/merch";
import { isSeason, SEASON_COOKIE, SEASONS } from "@/lib/season";
import { inSeason } from "@/lib/season-products";
import { absoluteUrl, ORG_ID, pageMeta, SITE_NAME } from "@/lib/site";
import { liveCategoryPages } from "@/lib/category-pages";
import { CATALOG_VIEWS, fill, words } from "@/lib/site-words";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const SIZES: Record<ProductLine, string> = { women: "US 5–10", men: "US 7–13", kids: "Youth 11–4" };
const count = (line: ProductLine) => products.filter((p) => p.line === line).length;
/** A line's categories, most styles first: "Ankle boots, Sandals & slides, …" */
function categories(line: ProductLine, n = 5) {
  const tally = new Map<string, number>();
  for (const p of products) if (p.line === line) tally.set(categoryOf(p), (tally.get(categoryOf(p)) ?? 0) + 1);
  return [...tally].sort((a, b) => b[1] - a[1]).slice(0, n).map(([c]) => c.toLowerCase());
}
const terms = `from ${MOQ_PAIRS} pairs per style, ${PACK} pairs per case`;

/**
 * Each single view of the catalog is a landing page of its own (a search for "wholesale women's boots" should land on
 * the women's view), with its own title, words and canonical. Combined filters, searches and sorts point back to
 * /catalog so search engines don't index every combination.
 */
function view(s: CatalogState) {
  // their words are the admin's to rewrite (Pages → Wholesale footwear catalog); {placeholders} filled in here
  const w = words(CATALOG_VIEWS);
  const base = { moq: MOQ_PAIRS, pack: PACK };
  const only = (k: keyof CatalogState) =>
    (Object.keys(EMPTY) as (keyof CatalogState)[]).every((x) => x === k || JSON.stringify(s[x]) === JSON.stringify(EMPTY[x]));
  // its words are set in the admin panel (Pages → New & Now page), its own until then
  if (s.fresh && only("fresh")) return { path: NEW_NOW_PATH, ...newNowPageWords() };
  if (s.season && only("season")) {
    const t = SEASONS[s.season];
    const n = products.filter((p) => inSeason(p, t.id)).length;
    const lead = `${n} wholesale styles for ${t.name.toLowerCase()}: ${t.line.charAt(0).toLowerCase()}${t.line.slice(1)}`;
    const withTerms = `${lead} ${terms[0].toUpperCase()}${terms.slice(1)}.`;
    return {
      path: `/catalog?season=${t.id}`,
      title: fill(w["season-title"], { season: t.name.toLowerCase() }),
      h1: fill(w["season-h1"], { season: t.name }),
      text: t.line,
      // the terms only when they fit within 150 characters
      description: withTerms.length <= 150 ? withTerms : lead,
    };
  }
  if (s.features.length === 1 && s.line === "all" && only("features")) {
    const f = s.features[0];
    const n = products.filter((p) => p.tags.includes(f)).length;
    const v = { ...base, n };
    return {
      path: `/catalog?line=${f}`,
      title: fill(w[`${f}-title`], v),
      h1: fill(w[`${f}-h1`], v),
      text: fill(w[`${f}-text`], v),
      description: fill(w[`${f}-desc`], v),
    };
  }
  if (s.line !== "all" && only("line")) {
    const line = s.line;
    const who = { women: "women's", men: "men's", kids: "kids'" }[line];
    const cats = categories(line);
    const n = count(line);
    const v = { ...base, n, line: who, sizes: SIZES[line] };
    const one = (t: string) => (n === 1 ? t.replace(/^1 (\S+) styles/, "1 $1 style") : t);
    return {
      path: `/catalog?line=${line}`,
      title: fill(w[`${line}-title`], v),
      h1: fill(w[`${line}-h1`], v),
      text: one(fill(w[`${line}-text`], { ...v, categories: cats.join(", ") })),
      description: fill(w[`${line}-desc`], { ...v, categories: cats.slice(0, 4).join(", ") }),
    };
  }
  return {
    path: "/catalog",
    title: "Wholesale footwear catalog",
    h1: "Wholesale footwear catalog.",
    text: "Women's, men's and kids' footwear for trade buyers. Filter by line, build, category and colour, then add styles to your inquiry.",
    description: `${products.length} wholesale footwear styles for women, men and kids: boots, sneakers, loafers and sandals. ${terms[0].toUpperCase()}${terms.slice(1)}.`,
  };
}

/** The styles a landing view lists, for its structured data; null for views that point back to /catalog. */
function listed(s: CatalogState, path: string): Product[] | null {
  if (path === "/catalog") return products;
  if (path === NEW_NOW_PATH) return null;
  if (s.season) return products.filter((p) => inSeason(p, s.season!));
  if (s.features.length === 1) return products.filter((p) => p.tags.includes(s.features[0]));
  if (s.line !== "all") return products.filter((p) => p.line === s.line);
  return null;
}

/**
 * The view as a collection page with its styles in order, so search and answer engines read the range as a list of
 * products from one supplier, not as a page of loose links. Only the view's own landing address gets it.
 */
function structuredData(v: ReturnType<typeof view>, items: Product[]) {
  const url = absoluteUrl(v.path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    name: v.title,
    description: v.description,
    url,
    inLanguage: "en",
    isPartOf: { "@type": "WebSite", url: absoluteUrl("/") },
    about: { "@id": ORG_ID },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Catalog", item: absoluteUrl("/catalog") },
        ...(v.path === "/catalog" ? [] : [{ "@type": "ListItem", position: 3, name: v.title, item: url }]),
      ],
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${SITE_NAME} ${p.name}`,
        url: absoluteUrl(`/products/${p.slug}`),
      })),
    },
  };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const edit = (await loadContent()).pages["/catalog"];
  const v = view(parseCatalogParams(await searchParams));
  // the admin panel's search title and description apply to the catalog itself, not its filtered views
  const own = v.path === "/catalog";
  return pageMeta({ title: (own && edit?.title) || v.title, description: (own && edit?.description) || v.description, path: v.path });
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  await loadContent();
  const initial = parseCatalogParams(await searchParams);
  const v = view(initial);
  // the visitor's season, from the proxy (or their own pick): it leads the featured order
  const jar = await cookies();
  const picked = jar.get(SEASON_COOKIE.pick)?.value ?? jar.get(SEASON_COOKIE.season)?.value;
  const season = isSeason(picked) ? picked : null;
  const items = listed(initial, v.path);
  // the kinds of shoe with a page of their own, for the line being looked at (all of them on the whole catalog)
  const kinds = liveCategoryPages().filter((c) => initial.line === "all" || c.line === initial.line);

  return (
    <>
      {items && items.length > 0 && <JsonLd data={structuredData(v, items)} />}
      {/* the colour field the glass toolbar, filters and cards sit on */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-aurora" />
      <PageIntro
        tone="clear"
        crumbs={[{ href: "/", label: "Home" }, { label: "Catalog" }]}
        title={v.h1}
        text={v.text}
        // the admin's rewrite of the catalog's intro (Pages → catalog) is for the catalog itself, not its filtered views
        copyPath={v.path}
        aside={<CatalogIntroPanel />}
      >
        <CatalogTerms />
      </PageIntro>
      {/* key: remount when the header nav changes the query */}
      <div className="wrap">
        <CatalogView key={JSON.stringify(initial)} initial={initial} season={season} />
        {kinds.length > 0 && (
          <nav aria-labelledby="h-kinds" className="mt-sec">
            <h2 id="h-kinds" className="h-sec">Shop by type</h2>
            <ul className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {kinds.map((c) => (
                <li key={c.slug}>
                  <Link href={`/catalog/${c.slug}`} className="flex h-full min-h-14 items-center justify-between gap-3 rounded-card bg-white/70 px-5 py-4 text-[15px] font-semibold ring-1 ring-line hover:text-brand">
                    {c.name} <Icon name="arrow" className="size-4 flex-none" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
