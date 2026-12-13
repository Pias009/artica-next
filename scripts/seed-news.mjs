/**
 * Puts the starter News & blog posts (scripts/news-seed-posts.mjs) into the site's database, published, so /news,
 * the home page's news row and Admin → News & blog all show them:
 *
 *   npm run news:seed             (reads .env.local)
 *
 * Safe to run again: a post whose slug already exists is left exactly as it is, so edits made in the admin panel are
 * never overwritten, and a post deleted there comes back only if you run this again. The public pages cache the
 * post list for up to 5 minutes; saving any post in the admin panel refreshes it at once.
 */
import { MongoClient } from "mongodb";
import { SEED_POSTS } from "./news-seed-posts.mjs";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Set MONGODB_URI in .env.local");
const dbName = process.env.MONGODB_DB || "chimelong";

const client = new MongoClient(uri);
try {
  const posts = client.db(dbName).collection("posts");
  // the same indexes as ensurePostIndexes() in src/lib/news/store.ts
  await posts.createIndex({ slug: 1 }, { unique: true });
  await posts.createIndex({ status: 1, publishAt: -1 });

  let added = 0;
  for (const p of SEED_POSTS) {
    const at = new Date(p.publishAt);
    const doc = { ...p, status: "published", publishAt: at, createdAt: at, updatedAt: at, by: "seed" };
    const r = await posts.updateOne({ slug: p.slug }, { $setOnInsert: doc }, { upsert: true });
    if (r.upsertedCount) added++;
    console.log(r.upsertedCount ? "added  " : "exists ", p.slug);
  }
  console.log(`${added} added, ${SEED_POSTS.length - added} already there (left unchanged).`);
} finally {
  await client.close();
}
