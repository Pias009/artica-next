import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

const AI_CRAWLERS = ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "Google-Extended", "PerplexityBot", "ClaudeBot", "Claude-Web", "Applebot-Extended"];

/**
 * Open to search engines and AI answer engines, while keeping admin and API endpoints out of crawl budgets.
 * The inquiry list, quote pages and season copies of "/" carry their own noindex, which crawlers can only read if
 * they may fetch those pages, so only /admin/ and /api/ are disallowed here.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: ["/admin/", "/api/"] })),
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
