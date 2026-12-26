import type { MetadataRoute } from "next";
import { loadContent } from "@/lib/content/store";
import { livePosts } from "@/lib/news/store";
import { liveCategoryPages } from "@/lib/category-pages";
import { products } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";
import { SITE_PAGES } from "@/lib/site-pages";

/** Every page search engines should find, product photos included. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // without the styles and pages the admin panel has hidden
  const [content, posts] = await Promise.all([loadContent(), livePosts()]);
  return [
    ...SITE_PAGES.filter((p) => content.pages[p.path]?.published !== false).map((p) => ({ url: absoluteUrl(p.path), changeFrequency: p.changeFrequency, priority: p.priority })),
    ...(content.pages["/catalog"]?.published === false ? [] : liveCategoryPages()).map((c) => ({
      url: absoluteUrl(`/catalog/${c.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/products/${p.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: [absoluteUrl(p.outer.src), ...(p.zip ? [absoluteUrl(p.zip.src)] : [])],
    })),
    // News & blog posts (Admin → News), once they're live
    ...(content.pages["/news"]?.published === false ? [] : posts).map((p) => ({
      url: absoluteUrl(`/news/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...(p.cover && { images: [absoluteUrl(p.cover)] }),
    })),
  ];
}
