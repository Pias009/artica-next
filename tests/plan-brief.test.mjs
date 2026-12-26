// The business plan's last step: reading what a browser sends, the consultant's brief, and the plan check.
import assert from "node:assert/strict";
import { test } from "node:test";
import "./helpers/resolve-ts.mjs";

const { NO_NEEDS, planBrief, planSections, readNeeds, readPlanInput, reviewPlan, reviewReply } = await import("../src/lib/planner/brief.ts");
const { defaultPlan, runPlan } = await import("../src/lib/planner/index.ts");
const { planFirst, planReply } = await import("../src/lib/assistant/plan-local.ts");
const { CHECK_PLAN } = await import("../src/components/assistant/kai.ts");
const { products } = await import("../src/lib/products.ts");

const TODAY = new Date(2026, 11, 25);
const run = (patch = {}) => runPlan({ ...defaultPlan("new", "DE"), ...patch }, TODAY);
const id = products[0].id;

test("a planner's own answers come through unchanged", () => {
  const input = { ...defaultPlan("pro", "DE"), budget: 90000, fob: 11.5, dutyPct: 17, lines: ["men"], styles: [{ id, cases: 50 }] };
  assert.deepEqual(readPlanInput(JSON.parse(JSON.stringify(input))), input);
});

test("anything else is dropped or set right, never trusted", () => {
  for (const junk of [null, 1, "x", [], {}]) assert.deepEqual(readPlanInput(junk), defaultPlan("new", "US"));
  const p = readPlanInput({
    level: "toString",
    country: "zz",
    budget: -5,
    fob: "14",
    lines: ["men", "cats"],
    dutyPct: 1e9,
    styles: [{ id: "constructor", cases: 50 }, { id, cases: 1 }, { id, cases: 30.5 }, { id, cases: 40 }, { id, cases: 90 }, null],
  });
  assert.deepEqual([p.level, p.country, p.budget, p.fob, p.dutyPct], ["new", "US", 1000, 14, 100]);
  assert.deepEqual(p.lines, ["men"]);
  assert.deepEqual(p.styles, [{ id, cases: 40 }]);
});

test("needs: known options only, real days only, text capped", () => {
  assert.deepEqual(readNeeds(null), NO_NEEDS);
  const n = readNeeds({ business: "shop", channels: ["market", "hack", "shop"], volume: "toString", deliverBy: "2027-02-31", targetPrice: 9999, notes: "x".repeat(5000) });
  assert.deepEqual([n.business, n.channels, n.volume, n.deliverBy, n.targetPrice, n.notes.length], ["shop", ["shop", "market"], "", "", 500, 2000]);
  assert.equal(readNeeds({ deliverBy: "2027-05-01" }).deliverBy, "2027-05-01");
});

test("the brief carries the budget and what the buyer needs", () => {
  const rows = Object.fromEntries(planSections(run({ budget: 23000 }), { ...NO_NEEDS, samples: "yes", targetPrice: 12 }).flatMap((s) => s.rows));
  assert.equal(rows.Budget, "$23,000");
  assert.equal(rows.Samples, "Yes, samples first");
  assert.equal(rows["Target price"], "$12.00 a pair");
  assert.equal(rows["Own logo"], "Not given");
});

test("the check: too little time, a logo below its minimum, no samples, another target price", () => {
  const p = run({ styles: [{ id, cases: 25 }] });
  const r = reviewPlan(p, { ...NO_NEEDS, deliverBy: "2027-01-10", logo: "shoe", samples: "no", targetPrice: 9 });
  for (const re of [/need the shoes by 10 Jan 2027/, /logo starts at 600 pairs/, /first order without samples/, /target price is \$9\.00/]) assert.ok(r.risks.some((x) => re.test(x)), String(re));
  assert.ok(r.missing.some((x) => /duty rate/.test(x)));
});

test("the check: a plan just over the budget is not said to fit it", () => {
  const p = run();
  const at = (budget) => reviewPlan({ ...p, input: { ...p.input, budget } }, NO_NEEDS);
  const peak = p.cash.peak;
  assert.ok(at(Math.ceil(peak)).good.some((x) => /fits your/.test(x)));
  assert.ok(at(peak / 1.02).risks.some((x) => /whole .* budget/.test(x)));
  assert.ok(at(peak / 1.2).risks.some((x) => /more than your/.test(x)));
});

test("the check: a complete plan has nothing missing", () => {
  const needs = { business: "shop", channels: ["shop"], volume: "500", samples: "yes", logo: "none", terms: "FOB", targetPrice: 0, deliverBy: "2028-01-01", sizes: "36-41", notes: "" };
  assert.deepEqual(reviewPlan(run({ fob: 12, dutyPct: 17 }), needs).missing, []);
});

test("Kai answers the planner's button from the check: the model if there is one, else the check itself", () => {
  const p = run();
  const profile = { country: "DE", level: "new", brief: planBrief(p, NO_NEEDS), check: reviewReply(reviewPlan(p, NO_NEEDS)) };
  assert.equal(planFirst(CHECK_PLAN, 1, { profile }), null);
  assert.equal(planReply(CHECK_PLAN, { profile }).text, profile.check);
  // a request for a new plan still makes one
  assert.equal(planReply("Plan an order for my shop, budget $20k", { profile }).tools[0].name, "suggestOrder");
});
