import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanTags, isSlug, parseBody, parseInline, plainText, postState, readMinutes, safeHref, slugify, summaryOf } from "../src/lib/news/model.ts";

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
