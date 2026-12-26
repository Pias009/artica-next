// Time on a page: `npm test`.
import "./helpers/resolve-ts.mjs";
import assert from "node:assert/strict";
import { test } from "node:test";
const { pageClock } = await import("../src/lib/analytics/page-clock.ts");
const MIN = 60_000;

test("a tab hidden in the morning and closed in the evening adds nothing", () => {
  const c = pageClock(0, true);
  assert.equal(c.hide(2 * MIN), true);
  assert.equal(c.hide(480 * MIN), false);
  assert.deepEqual(c.read(480 * MIN), { ms: 2 * MIN, ago: 478 * MIN });
});
test("a sleeping laptop isn't reading; coming back hours later is a new visit", () => {
  const c = pageClock(0, true);
  assert.equal(c.touch(180 * MIN), "new");
  assert.equal(c.read(180 * MIN).ms, 5 * MIN);
});
test("a short break pauses the time and picks it up again", () => {
  const c = pageClock(0, true);
  c.hide(1 * MIN);
  assert.equal(c.touch(11 * MIN), "back");
  assert.deepEqual(c.read(12 * MIN), { ms: 2 * MIN, ago: 0 });
});
test("someone who keeps scrolling is counted throughout", () => {
  const c = pageClock(0, true);
  for (let m = 1; m <= 40; m++) assert.equal(c.touch(m * MIN), "on");
  assert.equal(c.read(40 * MIN).ms, 40 * MIN);
});
