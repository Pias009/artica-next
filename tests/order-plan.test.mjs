// The buyer desk's order plan and the inquiry note its tools write into.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import "./helpers/resolve-ts.mjs";

const { mergeNote } = await import("../src/lib/inquiry-note.ts");
const { clampCases, planNote, readPlan } = await import("../src/lib/order-plan.ts");
const { DESK, DESK_NEXT } = await import("../src/lib/desk-tools.ts");
const { MARKET_COUNTRIES } = await import("../src/lib/buyer-desk.ts");
const { SHIP_TO } = await import("../src/lib/order-plan.ts");

const today = new Date(2026, 11, 25);

test("a tool's text never wipes what's in the note", () => {
  assert.equal(mergeNote("", "Plan A"), "Plan A");
  assert.equal(mergeNote("Call me on Monday", "Plan A"), "Call me on Monday\nPlan A");
  // sent again: its own text is updated in place, the buyer's words stay on both sides
  assert.equal(mergeNote("Hello\nPlan A\nThanks", "Plan B", "Plan A"), "Hello\nPlan B\nThanks");
  assert.equal(mergeNote("Plan A", "Plan A"), "Plan A");
  // the buyer edited the tool's text: theirs is kept, the new one goes under it
  assert.equal(mergeNote("Plan A, but red", "Plan B", "Plan C"), "Plan A, but red\nPlan B");
  assert.equal(mergeNote("x", "costs $& $1", "x"), "costs $& $1");
});

test("the note carries every answer, and only those given", () => {
  assert.equal(planNote({ shelf: null, cases: null, country: null }, today), undefined);
  const all = planNote({ shelf: "2027-09-01", cases: 100, country: "Germany" }, today);
  assert.match(all, /^Order plan:\n- On shelves by Sep 1, 2027\./);
  assert.match(all, /Confirm bulk order: /);
  assert.match(all, /100 cases \(1,200 pairs\)/);
  assert.match(all, /Shipping to Germany: please quote DDP\./);
  assert.equal(planNote({ shelf: null, cases: null, country: "Japan" }, today), "Order plan:\n- Shipping to Japan: please quote FOB.");
});

test("steps that have already passed are left out", () => {
  const note = planNote({ shelf: "2026-12-30", cases: null, country: null }, today);
  assert.equal(note, "Order plan:\n- On shelves by Dec 30.");
});

test("a kept plan is checked before it's used", () => {
  const none = { shelf: null, cases: null, country: null };
  assert.deepEqual(readPlan(null, today), none);
  assert.deepEqual(readPlan({ shelf: "2026-12-24", cases: "9", country: "Atlantis" }, today), none);
  assert.deepEqual(readPlan({ shelf: "2026-12-25", cases: 3, country: "Chile" }, today), { shelf: "2026-12-25", cases: 25, country: "Chile" });
  assert.equal(clampCases(103), 105);
  assert.equal(clampCases(99999), 1800);
});

test("every desk page leads somewhere real, and the path ends at the inquiry", () => {
  const page = (href) => existsSync(new URL(`../src/app/(site)${href}/page.tsx`, import.meta.url));
  for (const d of DESK) assert.ok(page(d.href), d.href);
  for (const at of Object.keys(DESK_NEXT)) {
    assert.ok(page(at), at);
    const seen = new Set();
    for (let p = at; p; p = DESK_NEXT[p]?.href) {
      assert.ok(!seen.has(p), `${at} goes round in circles`);
      assert.ok(p in DESK_NEXT, `${p} has a next step`);
      seen.add(p);
    }
    assert.ok(seen.has("/meet"), `${at} reaches the last page`);
  }
});

test("every country the tools offer can be chosen in the inquiry form", () => {
  for (const c of MARKET_COUNTRIES) assert.ok(SHIP_TO.includes(c), c);
});
