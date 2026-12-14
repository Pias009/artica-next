import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanTags, extractFaq, isPostPhoto, isSlug, LIMITS, parseBody, parseInline, plainText, postState, readMinutes, safeHref, slugify, summaryOf } from "../src/lib/news/model.ts";
import { SEED_POSTS } from "../scripts/news-seed-posts.mjs";

test("slugs come from titles: lower case, dashes, no accents or symbols", () => {
  assert.equal(slugify("Winter boots: what sells in 2027?"), "winter-boots-what-sells-in-2027");
  assert.equal(slugify("  Café & Crème  "), "cafe-and-creme");
  assert.equal(slugify("!!!"), "");
  assert.ok(slugify("a".repeat(200)).length <= 80);
  assert.ok(isSlug("spring-line-2"));
  assert.ok(!isSlug("Spring line"));
  assert.ok(!isSlug("-x"));
});

test("a post is a draft, scheduled until its time, then live", () => {
  const now = Date.parse("2026-12-12T10:00:00Z");
  assert.equal(postState({ status: "draft", publishAt: "2026-01-01T00:00:00Z" }, now), "draft");
  assert.equal(postState({ status: "published", publishAt: "2026-12-13T00:00:00Z" }, now), "scheduled");
  assert.equal(postState({ status: "published", publishAt: "2026-12-12T09:59:00Z" }, now), "live");
});

test("tags are trimmed, deduplicated case-insensitively and capped", () => {
  assert.deepEqual(cleanTags(" Boots, boots ,Trade  shows,,"), ["Boots", "Trade shows"]);
  assert.equal(cleanTags(Array.from({ length: 20 }, (_, i) => `t${i}`)).length, 8);
});

test("the body format: paragraphs, headings, lists and quotes", () => {
  const blocks = parseBody("Intro line one\nline two\n\n## Heading\n- a\n- b\n\n1. first\n2. second\n\n> quoted\n### Small\nEnd");
  assert.deepEqual(blocks, [
    { type: "p", text: "Intro line one line two" },
    { type: "h2", text: "Heading" },
    { type: "ul", items: ["a", "b"] },
    { type: "ol", items: ["first", "second"] },
    { type: "quote", text: "quoted" },
    { type: "h3", text: "Small" },
    { type: "p", text: "End" },
  ]);
});

test("inline marks, and only safe links become links", () => {
  assert.deepEqual(parseInline("A **bold** and *soft* [site](/catalog) [bad](javascript:alert(1))"), [
    { t: "text", v: "A " },
    { t: "b", v: "bold" },
    { t: "text", v: " and " },
    { t: "i", v: "soft" },
    { t: "text", v: " " },
    { t: "a", v: "site", href: "/catalog" },
    { t: "text", v: " " },
    { t: "text", v: "bad" },
    { t: "text", v: ")" },
  ]);
  assert.equal(safeHref("//evil.example"), null);
  assert.equal(safeHref("https://example.com"), "https://example.com");
  assert.equal(safeHref("mailto:sales@example.com"), "mailto:sales@example.com");
});

test("plain text, summaries and reading time", () => {
  assert.equal(plainText("## Hi\n\nSome **bold** [link](https://x.y) text"), "Hi Some bold link text");
  assert.equal(summaryOf({ excerpt: " Own summary ", body: "x" }), "Own summary");
  assert.ok(summaryOf({ excerpt: "", body: "word ".repeat(100) }, 40).endsWith("…"));
  assert.equal(readMinutes("one two"), 1);
  assert.equal(readMinutes("w ".repeat(1100)), 5);
});

test("a photo on its own line becomes a photo block, only from the site's own photos", () => {
  const up = "/api/img/0123456789abcdef01234567";
  const cdn = "https://res.cloudinary.com/doulxmmm/image/upload/v1795585611/chime-long/about/showroom-table.jpg";
  assert.deepEqual(parseBody(`Before\n\n![ The line ](${up})\nAfter\n![](${cdn})`), [
    { type: "p", text: "Before" },
    { type: "img", src: up, alt: "The line" },
    { type: "p", text: "After" },
    { type: "img", src: cdn, alt: "" },
  ]);
  assert.deepEqual(parseBody("![x](https://evil.example/a.jpg)\n![x](javascript:void)"), []);
  assert.equal(plainText(`Words\n\n![alt](${up})`), "Words");
  assert.equal(readMinutes(`one\n![${"word ".repeat(400)}](${up})`), 1);
  assert.ok(isPostPhoto("/images/hero-boot-left.jpg"));
  assert.ok(!isPostPhoto("https://res.cloudinary.com/someone-else/image/upload/a.jpg"));
  assert.ok(!isPostPhoto("/api/img/../../etc"));
});

test("the starter posts fit the post rules and use only allowed photos", () => {
  const slugs = new Set();
  for (const p of SEED_POSTS) {
    assert.ok(isSlug(p.slug) && !slugs.has(p.slug), p.slug);
    slugs.add(p.slug);
    assert.ok(["news", "blog"].includes(p.kind));
    assert.ok(p.title.length <= LIMITS.title && p.excerpt.length <= LIMITS.excerpt && p.body.length <= LIMITS.body, p.slug);
    assert.ok(p.coverAlt.length <= LIMITS.alt && p.tags.length <= LIMITS.tags, p.slug);
    assert.ok(isPostPhoto(p.cover), p.cover);
    assert.ok(!Number.isNaN(Date.parse(p.publishAt)));
    const lines = p.body.split("\n").filter((l) => l.startsWith("!["));
    const photos = parseBody(p.body).filter((b) => b.type === "img");
    assert.equal(photos.length, lines.length, `${p.slug}: every photo line is allowed`);
    assert.ok(photos.length >= 1, `${p.slug}: has a photo in the text`);
  }
  assert.equal(SEED_POSTS.filter((p) => p.featured).length, 1);
});

test("extractFaq parses Q&A pairs from a Frequently asked questions section", () => {
  const sample = [
    "Intro text.",
    "",
    "## Frequently asked questions",
    "",
    "### What is the MOQ?",
    "",
    "The **minimum order** is [300 pairs](/buying-guide).",
    "",
    "### How fast do samples ship?",
    "",
    "Samples ship in 10 days.",
    "",
    "## Next steps",
    "",
    "### Ignored heading",
    "",
    "Outside FAQ.",
  ].join("\n");
  assert.deepEqual(extractFaq(sample), [
    { q: "What is the MOQ?", a: "The minimum order is 300 pairs." },
    { q: "How fast do samples ship?", a: "Samples ship in 10 days." },
  ]);
  for (const p of SEED_POSTS) {
    assert.doesNotMatch(p.body, /—/);
    assert.doesNotMatch(p.body, /\b(delve|tapestry|landscape|elevate|empower|unlock|navigate|crucial|pivotal|vital|testament|beacon|quietly|grounded in|furthermore|moreover)\b/i);
  }
});
