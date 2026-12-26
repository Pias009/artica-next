// The admin panel's Pages view: the words around the pages (lib/site-words.ts), and that saving never loses an edit.
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import "./helpers/resolve-ts.mjs";

const { SITE_PARTS, SITE_PART_IDS, PAGE_PARTS } = await import("../src/lib/admin/site-parts.ts");
const { toEdits, toPages } = await import("../src/lib/admin/pages-edit.ts");
const { FOOTER, HEADER, SAFE_LINK, SEASON_NAMES, fill, menuLink, nCases, nStyles, partHidden, SPECS, words } = await import("../src/lib/site-words.ts");
const { setLive } = await import("../src/lib/content/live.ts");
const { publicContent, withDefaults } = await import("../src/lib/content/model.ts");
const { HOME_SECTIONS, FOOTER_BLOCK, homeOrder } = await import("../src/lib/home-sections.ts");
const { EDITABLE_PAGES } = await import("../src/lib/site-pages.ts");
const { SEASONS } = await import("../src/lib/season.ts");

const show = (pages) => setLive(publicContent(withDefaults({ pages })));
afterEach(() => show({}));

const data = (pages = {}) => ({
  content: { pages },
  pages: EDITABLE_PAGES.filter((p) => !p.path.includes("?")).map((p) => ({ path: p.path, name: p.name, summary: p.summary, group: p.section, views: 0 })),
  homeSections: HOME_SECTIONS.map((s) => ({ ...s })),
});
const faq = { id: "intro", label: "Page intro", kind: "Intro", title: "Buyer FAQ", sub: "Answers", hideable: false, fields: [{ key: "intro.eyebrow", label: "Label", text: "FAQ" }] };
const talk = { id: FOOTER_BLOCK.id, label: "", kind: "Section", title: "Talk", sub: null, hideable: false, fields: [{ key: "talk.button", label: "Button", text: "Send" }] };
const blocks = { "/": [talk], "/faq": [faq] };

test("every part and word has its own key, one the server accepts", () => {
  assert.equal(SITE_PART_IDS.size, SITE_PARTS.length);
  for (const p of SITE_PARTS) {
    assert.match(p.id, /^site-[\w-]+$/);
    for (const [k, w] of Object.entries(p.words)) {
      assert.match(`${p.id}.${k}`, /^[\w-]{1,40}\.[\w-]{1,40}$/);
      assert.ok(w.label, `${p.id}.${k} has a label`);
      assert.ok(w.built.length <= 600);
      if (w.kind === "link") assert.match(w.built, SAFE_LINK);
      if (w.kind === "switch") assert.match(w.built, /^(on|off)$/);
    }
  }
});

test("parts are listed with pages that exist", () => {
  const paths = new Set(EDITABLE_PAGES.map((p) => p.path));
  for (const path of Object.keys(PAGE_PARTS)) assert.ok(paths.has(path), path);
});

test("links may not run scripts or leave by a disguised address", () => {
  for (const ok of ["", "/faq", "/catalog?line=men#top", "#footer", "https://wa.me/86", "mailto:a@b.co", "tel:+86 10"]) assert.match(ok, SAFE_LINK);
  for (const bad of ["javascript:alert(1)", "//evil.com", "/\\evil.com", "http://x.co", "data:text/html,x", "https://x\"onclick="]) assert.doesNotMatch(bad, SAFE_LINK);
});

test("the site shows the admin's words, links and switches, else its own", () => {
  assert.equal(words(HEADER).men, "Men's");
  show({ "/": { copy: { "site-header.men": "For him", "site-header.link-men": "javascript:alert(1)", "site-footer.show-c2-1": "off" }, hidden: ["site-specs"] } });
  assert.equal(words(HEADER).men, "For him");
  assert.equal(words(HEADER)["link-men"], "/catalog?line=men");
  assert.equal(menuLink(words(FOOTER), "c2-1"), null);
  assert.equal(partHidden(SPECS), true);
  show({});
  assert.equal(words(HEADER).men, "Men's");
  assert.equal(menuLink(words(FOOTER), "c2-1").href, "/send-inquiry");
});

test("a season's new name reaches every place that reads it, and goes back", () => {
  show({ "/": { copy: { "site-seasons.winter": "Cold months" } } });
  assert.equal(SEASONS.winter.name, "Cold months");
  show({});
  assert.equal(SEASONS.winter.name, "Winter");
  assert.deepEqual(SEASONS.winter.title, ["Warm, dry feet ", "down to −25°C."]);
  assert.equal(words(SEASON_NAMES).winter, "Winter");
});

test("counts and placeholders", () => {
  assert.equal(nStyles(1), "1 style");
  assert.equal(nCases(1200), "1,200 cases");
  assert.equal(fill("{n} of {unknown}", { n: 2 }), "2 of {unknown}");
});

test("the panel lists the header, the footer with its form, and each page's own parts", () => {
  const pages = toPages(data(), blocks);
  const ids = (path) => pages.find((p) => p.path === path).sections.map((s) => s.id);
  assert.ok(ids("~header").includes("site-header"));
  assert.deepEqual(ids("~footer"), ["site-footer", FOOTER_BLOCK.id]);
  assert.ok(!ids("/").includes(FOOTER_BLOCK.id));
  assert.ok(ids("/").includes("site-home"));
  for (const p of SITE_PARTS) assert.equal(pages.filter((x) => x.sections.some((s) => s.id === p.id)).length, 1, `${p.id} is listed once`);
});

test("saving with nothing changed keeps exactly what was saved", () => {
  const saved = {
    "/": { copy: { "site-header.men": "For him", "talk.button": "Write to us" }, hidden: ["site-topbar"] },
    "/faq": { title: "Our FAQ", copy: { "intro.title": "Questions" } },
  };
  assert.deepEqual(toEdits(toPages(data(saved), blocks), data(saved)), saved);
  assert.deepEqual(toEdits(toPages(data(), blocks), data()), {});
});

test("a page the panel couldn't read keeps its words and hidden sections", () => {
  const saved = {
    "/": { copy: { "hero.badge": "New!", "talk.button": "Write to us" } },
    "/about": { copy: { "h-story.title": "Our story" }, hidden: ["h-walk"] },
  };
  const d = data(saved);
  assert.deepEqual(toEdits(toPages(d, { "/": null, "/faq": [faq] }), d), saved);
});

test("editing and clearing shared words, and hiding a part, save with the home page", () => {
  const saved = { "/": { copy: { "site-header.men": "For him", "site-catalog.sort": "Order" } } };
  const d = data(saved);
  const pages = toPages(d, blocks);
  const field = (path, id, key) => pages.find((p) => p.path === path).sections.find((s) => s.id === id).fields.find((f) => f.key === `${id}.${key}`);
  field("~header", "site-header", "men").value = "";
  field("~header", "site-header", "show-women").value = "off";
  field("~footer", "site-footer", "copyright").value = "© Us";
  pages.find((p) => p.path === "~header").sections.find((s) => s.id === "site-topbar").visible = false;
  assert.deepEqual(toEdits(pages, d), {
    "/": { copy: { "site-catalog.sort": "Order", "site-header.show-women": "off", "site-footer.copyright": "© Us" }, hidden: ["site-topbar"] },
  });
});

test("home sections: six are off by default, and a saved choice wins over the default", () => {
  const off = (edits) => homeOrder(edits).filter((s) => !s.visible).map((s) => s.id);
  assert.deepEqual(off(), ["season-edit", "campaign", "worn", "when-to-order", "floor", "news"]);
  assert.equal(homeOrder([{ id: "news", visible: true }]).find((s) => s.id === "news").visible, true);
  assert.equal(homeOrder([{ id: "hot", visible: false }]).find((s) => s.id === "hot").visible, false);
  // switching every one of them back on is a change to save, not "as built"
  const d = data();
  const pages = toPages(d, blocks).map((p) => (p.path === "/" ? { ...p, sections: p.sections.map((s) => (s.movable ? { ...s, visible: true } : s)) } : p));
  assert.deepEqual(off(toEdits(pages, d)["/"].sections), []);
});
