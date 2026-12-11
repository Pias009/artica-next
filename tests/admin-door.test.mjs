import { test } from "node:test";
import assert from "node:assert/strict";
const { adminDoor, doorKey, holdsKey, under } = await import("../src/lib/admin/door.ts");

test("the private address is used only when it's long, plain and has a digit", () => {
  assert.equal(adminDoor("k7m2xq-9fj3ab-cd45ef"), "/k7m2xq-9fj3ab-cd45ef");
  assert.equal(adminDoor(" /k7m2xq-9fj3ab-cd45ef/ "), "/k7m2xq-9fj3ab-cd45ef");
  for (const bad of ["", undefined, "admin", "private-label-page", "short1", "k7m2xq/9fj3ab/cd45ef", "k7m2xq.9fj3ab.cd45ef"]) if (bad !== undefined) assert.equal(adminDoor(bad), null);
});

test("a path counts as under the address only at a whole segment", () => {
  assert.equal(under("/admin", "/admin"), "");
  assert.equal(under("/admin", "/admin/products/x"), "/products/x");
  assert.equal(under("/admin", "/administrator"), null);
});

test("only the right key opens the door, and a new address ends old keys", () => {
  const key = doorKey("/k7m2xq-9fj3ab-cd45ef");
  assert.ok(holdsKey("/k7m2xq-9fj3ab-cd45ef", key));
  assert.ok(!holdsKey("/another-address-99", key));
  assert.ok(!holdsKey("/k7m2xq-9fj3ab-cd45ef", "x"));
  assert.ok(!holdsKey("/k7m2xq-9fj3ab-cd45ef", undefined));
  assert.ok(!key.includes("k7m2xq"));
});
