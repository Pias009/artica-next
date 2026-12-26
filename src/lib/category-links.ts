/**
 * Which categories have a landing page of their own (/catalog/<slug>), and where a category link goes. Kept apart from
 * the pages' words (category-pages.ts) so the menu doesn't ship them to the browser.
 */
const SLUGS: Record<string, string> = {
  "women:Chelsea boots": "womens-chelsea-boots",
  "women:Ankle boots": "womens-ankle-boots",
  "women:Lace-up boots": "womens-lace-up-boots",
  "women:Loafers": "womens-loafers",
  "women:Sneakers": "womens-sneakers",
  "women:Sandals & slides": "womens-sandals",
  "kids:Snow boots": "kids-snow-boots",
  "kids:Hiker boots": "kids-snow-boots",
  "kids:Sneakers": "kids-sneakers",
};

export const categorySlug = (line: string, category: string): string | undefined => SLUGS[`${line}:${category}`];

/** The category's own page, or the catalog filtered to it when it has none. */
export function categoryHref(line: string, category: string) {
  const slug = categorySlug(line, category);
  return slug ? `/catalog/${slug}` : `/catalog?line=${line}&q=${encodeURIComponent(category)}`;
}
