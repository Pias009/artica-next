// The category landing pages, and the specs a style may claim: `npm test`.
import "./helpers/resolve-ts.mjs";
import assert from "node:assert/strict";
import { test } from "node:test";

const { CATEGORY_PAGES, categoryPage, stylesOn } = await import("../src/lib/category-pages.ts");
const { categoryHref } = await import("../src/lib/category-links.ts");
const { byId, CASE_PACK, categoryOf, products } = await import("../src/lib/products.ts");
const { specsFor } = await import("../src/lib/tech.ts");
const { FAQ } = await import("../src/lib/faq.ts");
const all = Object.values(byId);
const grips = (p) => specsFor(p).some((t) => t.title === "Grip outsole");
const sole = (p) => p.materials.find((m) => /sole/i.test(m.label))?.value ?? "";

test("every category page has styles, all from its own line", () => {
  for (const c of CATEGORY_PAGES) {
    assert.ok(stylesOn(c).length >= 2, c.slug);
    assert.ok(stylesOn(c).every((p) => p.line === c.line), c.slug);
  }
});

test("titles, descriptions and addresses are unique and fit a search result", () => {
  for (const key of ["slug", "title", "h1", "description", "intro"]) assert.equal(new Set(CATEGORY_PAGES.map((c) => c[key])).size, CATEGORY_PAGES.length, key);
  for (const c of CATEGORY_PAGES) {
    assert.ok(`${c.title} · Chime Long`.length <= 60, c.title);
    assert.ok(c.description.length >= 110 && c.description.length <= 160, `${c.slug}: ${c.description.length}`);
    for (const s of c.see) assert.ok(categoryPage(s) && s !== c.slug, `${c.slug} → ${s}`);
  }
});

test("a category link opens its page, or the filtered catalog when there is none", () => {
  assert.equal(categoryHref("women", "Loafers"), "/catalog/womens-loafers");
  assert.equal(categoryHref("women", "Derbies & Mary Janes"), "/catalog?line=women&q=Derbies%20%26%20Mary%20Janes");
  for (const p of products) {
    const slug = /^\/catalog\/(.+)$/.exec(categoryHref(p.line, categoryOf(p)))?.[1];
    if (slug) assert.ok(categoryPage(slug), slug);
  }
});

test("snow-and-ice grip is claimed only for boots with a lug outsole", () => {
  for (const p of all.filter(grips)) {
    assert.match(categoryOf(p), /boot/i, p.name);
    assert.match(sole(p), /lug/i, p.name);
  }
  assert.ok(all.some(grips));
  assert.ok(!all.some((p) => /sandal|pump|flat|loafer|sneaker/i.test(categoryOf(p)) && grips(p)));
});

test("the FAQ's men's size split is the real case pack", () => {
  const text = JSON.stringify(FAQ);
  assert.ok(text.includes(CASE_PACK.men.map(([, n]) => n).join("-")));
  assert.equal(CASE_PACK.men.reduce((n, [, x]) => n + x, 0), 12);
});
