import assert from "node:assert/strict";
import { test } from "node:test";
import { MIN_PASSWORD } from "../src/lib/admin/crypto.ts";
import { accessOf, ALL_PERMISSIONS, BUILT_IN_ROLES, can, cleanPermissions, homeOf, PASSWORD_MIN } from "../src/lib/admin/roles.ts";

test("accounts from before roles, the super role and the server's account open everything", () => {
  for (const a of [accessOf(undefined, false), accessOf(null, false), accessOf("super", false), accessOf("sales", true)]) {
    assert.equal(a.super, true);
    assert.deepEqual(a.permissions, ALL_PERMISSIONS);
  }
});

test("a role opens only its own sections", () => {
  const sales = accessOf("sales", false);
  assert.equal(sales.super, false);
  assert.ok(can(sales, "inquiries"));
  assert.ok(!can(sales, "products"));
  assert.ok(!can(sales, "pages", "settings"));
  assert.ok(can(sales, "products", "inquiries"), "any one of those named is enough");
});

test("not even a manager, with every section, is a super admin", () => {
  const manager = accessOf("manager", false);
  assert.equal(manager.super, false);
  assert.ok(ALL_PERMISSIONS.every((p) => can(manager, p)));
});

test("a role that was deleted, made up or empty opens nothing", () => {
  for (const a of [accessOf("65f000000000000000000000", false, null), accessOf("owner", false), accessOf("", false)]) {
    assert.equal(a.super, false);
    assert.ok(ALL_PERMISSIONS.every((p) => !can(a, p)));
    assert.equal(homeOf(a), "/admin/security");
  }
});

test("a custom role keeps only real sections, so it can't smuggle in super or team", () => {
  const a = accessOf("65f000000000000000000000", false, { name: "Warehouse", permissions: ["products", "super", "team", "products", 3] });
  assert.deepEqual(a.permissions, ["products"]);
  assert.equal(a.super, false);
  assert.deepEqual(cleanPermissions("products"), []);
});

test("signing in lands on the first section a role opens", () => {
  assert.equal(homeOf(accessOf("super", false)), "/admin");
  assert.equal(homeOf(accessOf("sales", false)), "/admin");
  assert.equal(homeOf(accessOf("catalog", false)), "/admin/products");
  assert.equal(homeOf(accessOf("marketing", false)), "/admin/visitors");
  // nobody is sent somewhere their role doesn't open: that would redirect forever
  for (const r of BUILT_IN_ROLES) {
    const a = accessOf(r.id, false);
    const home = homeOf(a).split("/")[2] ?? "overview";
    assert.ok(can(a, home), `${r.name} → ${home}`);
  }
});

test("the panel and the server agree on the shortest password", () => assert.equal(PASSWORD_MIN, MIN_PASSWORD));
