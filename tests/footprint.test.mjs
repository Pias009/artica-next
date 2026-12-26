// The visitor log's rules: `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BOT, funnelOf, sourceOf, toVisits } from "../src/lib/analytics/footprint.ts";

const T = Date.UTC(2026, 11, 25, 9);
const MIN = 60_000;
const at = (min) => new Date(T + min * MIN);
const view = (path, min, more = {}) => ({ sid: "a", kind: "view", path, at: at(min), ...more });

test("a morning and an evening visit are two visits, not one ten-hour one", () => {
  const v = toVisits([view("/", 0), view("/catalog", 2), view("/", 600), view("/about", 601)], T + 700 * MIN);
  assert.equal(v.length, 2);
  assert.deepEqual(v.map((x) => [x.nth, x.of, x.ms]), [[2, 2, MIN], [1, 2, 2 * MIN]]);
  assert.notEqual(v[0].id, v[1].id);
});

test("a long read that keeps reporting in doesn't split the visit", () => {
  const v = toVisits([view("/", 0, { vid: "x", ms: 40 * MIN, seen: at(40) }), view("/catalog", 45)], T + 500 * MIN);
  assert.equal(v.length, 1);
});

test("the same page logged again in a row is one page, its time added up", () => {
  const [v] = toVisits([view("/catalog", 0, { ms: 1000 }), view("/catalog", 1, { ms: 2000 }), view("/", 2, { ms: 500 }), view("/catalog", 3, { ms: 100 })], T + 99 * MIN);
  assert.deepEqual(v.pages.map((p) => [p.path, p.ms]), [["/catalog", 3000], ["/", 500], ["/catalog", 100]]);
  assert.equal(v.ms, 3600);
});

test("one unmeasured page has no known time; a measured one does", () => {
  assert.equal(toVisits([view("/", 0)], T + 99 * MIN)[0].ms, null);
  assert.equal(toVisits([view("/", 0, { vid: "x", ms: 9000, seen: at(1) })], T + 99 * MIN)[0].ms, 9000);
});

test("live: reporting in counts, putting the page away ends it, silence ends it", () => {
  const live = (more, now) => toVisits([view("/", 0, { vid: "x", ...more })], T + now * MIN)[0].live;
  assert.equal(live({ seen: at(20) }, 21), true);
  assert.equal(live({ seen: at(20), away: true }, 20.1), false);
  assert.equal(live({ seen: at(20) }, 23), false);
  // one tab put away, another still open
  assert.equal(toVisits([view("/", 0, { vid: "x", seen: at(5), away: true }), view("/faq", 4, { vid: "y", seen: at(6) })], T + 7 * MIN)[0].live, true);
});

test("the funnel counts what visits did, and drop-out ignores skipped steps", () => {
  const steps = [
    { ...view("/products/x", 0), sid: "b" },
    { ...view("/products/x", 1), sid: "b", kind: "inquiry" },
    { ...view("/products/x", 2), sid: "b", kind: "contact", via: "inquiry" },
    { ...view("/", 0), sid: "c" },
    { ...view("/catalog", 0), sid: "d" },
  ];
  assert.deepEqual(funnelOf(toVisits(steps, T + 99 * MIN)), [
    { n: 3, stopped: 0 },
    { n: 1, stopped: 33 },
    { n: 1, stopped: 100 },
    { n: 1, stopped: 0 },
    { n: 1, stopped: 0 },
  ]);
});

test("sources: tagged links, AI assistants, ad clicks, own pages", () => {
  const q = (s) => new URLSearchParams(s);
  assert.equal(sourceOf("https://gemini.google.com/", "x.com"), "AI assistant");
  assert.equal(sourceOf("https://www.google.de/", "shop.com"), "Google");
  assert.equal(sourceOf("https://mail.google.com/", "shop.com"), "Email");
  assert.equal(sourceOf(undefined, "shop.com", q("utm_source=linkedin&utm_medium=social")), "LinkedIn");
  assert.equal(sourceOf(undefined, "shop.com", q("utm_source=autumn&utm_medium=email")), "Email");
  assert.equal(sourceOf(undefined, "shop.com", q("gclid=abc")), "Google");
  assert.equal(sourceOf("https://www.shop.com/about", "shop.com"), "Direct");
  assert.equal(sourceOf("http://localhost:3000/", "localhost:3000"), "Direct");
});

test("a Cubot phone is a person; crawlers are not", () => {
  assert.equal(BOT.test("Mozilla/5.0 (Linux; Android 13; CUBOT P80) Mobile"), false);
  assert.equal(BOT.test("Googlebot/2.1"), true);
});
