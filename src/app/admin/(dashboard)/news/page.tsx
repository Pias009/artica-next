import type { Metadata } from "next";
import { News } from "@/components/admin/views/News";
import { requireAdmin } from "@/lib/admin/auth";
import { aiReady } from "@/lib/assistant/model";
import { dbReady } from "@/lib/leads/db";
import { allPosts } from "@/lib/news/store";

export const metadata: Metadata = { title: "News & blog" };

/** News & blog: write, schedule and publish the posts on the site's /news page. */
export default async function NewsAdminPage() {
  const who = await requireAdmin("news");
  const posts = await allPosts();
  return <News posts={posts} ai={aiReady()} db={dbReady()} author={who.admin.name || ""} />;
}
