"use server";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { admins, audit, isOwner, passwordTries, requireAdmin, requireSuper, roles, sessions, type Who } from "@/lib/admin/auth";
import { hashPassword, MIN_PASSWORD, verifyPassword } from "@/lib/admin/crypto";
import { ALL_PERMISSIONS, BUILT_IN_ROLES, builtInRole, cleanPermissions, SUPER, SUPER_NAME } from "@/lib/admin/roles";

/*
 * Admin → Team: the super admin adds admins (an email, a password and a role), changes or removes them, and makes
 * roles. Each action checks that the caller is a super admin. Nobody can change their own role, block or remove
 * themselves, or touch the account set on the server, so there's always a super admin left to let people in.
 */

export type TeamResult = { ok: true } | { ok: false; error: string };

const OK: TeamResult = { ok: true };
const fail = (error: string): TeamResult => ({ ok: false, error });

const Email = z.email("Enter a full email address, like name@gmail.com.").max(120);
const Name = z.string().trim().min(1, "Enter their name.").max(60, "Keep the name to 60 characters.");
const Password = z.string().min(MIN_PASSWORD, `Use a password of at least ${MIN_PASSWORD} characters.`).max(200, "That password is too long.");
const Id = z.string().regex(/^[a-f0-9]{24}$/, "That account wasn't found.");

const log = (who: Who, action: string, detail: string) => audit({ adminId: who.admin._id, email: who.admin.email, action, detail: detail.slice(0, 200) });
const issue = (e: z.ZodError) => fail(e.issues[0]?.message ?? "Some fields aren't valid.");

/** A role's name when it exists, otherwise null. */
async function roleName(id: string) {
  if (id === SUPER) return SUPER_NAME;
  const ready = builtInRole(id);
  if (ready) return ready.name;
  return ObjectId.isValid(id) ? ((await roles().findOne({ _id: new ObjectId(id) }))?.name ?? null) : null;
}

/** Runs a super admin's change: a database problem is an error message, not a broken page. */
async function change(fn: (who: Who) => Promise<TeamResult>): Promise<TeamResult> {
  const who = await requireSuper();
  let r: TeamResult;
  try {
    r = await fn(who);
  } catch (e) {
    console.error("[admin] team change failed", e);
    return fail("The database didn't accept the change. Try again in a moment.");
  }
  if (r.ok) revalidatePath("/admin/team");
  return r;
}

/** Another admin's account: not your own, and not the one set on the server. */
async function other(who: Who, id: unknown) {
  const p = Id.safeParse(id);
  const a = p.success ? await admins().findOne({ _id: new ObjectId(p.data) }) : null;
  if (!a) return { error: "That account wasn't found." };
  if (a._id.equals(who.admin._id)) return { error: "You can't change your own account here." };
  if (isOwner(a.email)) return { error: "This account is set on the server, so it can't be changed here." };
  return { a };
}

export async function createAdminAction(input: { name: string; email: string; password: string; role: string }): Promise<TeamResult> {
  return change(async (who) => {
    const p = z.object({ name: Name, email: z.string().trim().toLowerCase().pipe(Email), password: Password, role: z.string().max(40) }).safeParse(input);
    if (!p.success) return issue(p.error);
    const { name, email, password, role } = p.data;
    const label = await roleName(role);
    if (!label) return fail("Choose a role.");
    if (isOwner(email)) return fail("That email is the account set on the server.");
    // set only on insert: an email that already has an account keeps it, password and all
    const r = await admins().updateOne(
      { email },
      { $setOnInsert: { name, passwordHash: await hashPassword(password), disabled: false, role, createdBy: who.admin.email, createdAt: new Date(), lastLoginAt: null } },
      { upsert: true },
    );
    if (!r.upsertedCount) return fail("There's already an account with that email.");
    await log(who, "team_added", `${email} as ${label}`);
    return OK;
  });
}

export async function updateAdminAction(id: string, input: { name: string; role: string }): Promise<TeamResult> {
  return change(async (who) => {
    const { a, error } = await other(who, id);
    if (!a) return fail(error);
    const p = z.object({ name: Name, role: z.string().max(40) }).safeParse(input);
    if (!p.success) return issue(p.error);
    const label = await roleName(p.data.role);
    if (!label) return fail("Choose a role.");
    await admins().updateOne({ _id: a._id }, { $set: { name: p.data.name, role: p.data.role } });
    await log(who, "team_changed", `${a.email}: ${label}`);
    return OK;
  });
}

/** A new password for an admin who lost theirs; signs them out everywhere. */
export async function setPasswordAction(id: string, password: string): Promise<TeamResult> {
  return change(async (who) => {
    const { a, error } = await other(who, id);
    if (!a) return fail(error);
    const p = Password.safeParse(password);
    if (!p.success) return issue(p.error);
    await admins().updateOne({ _id: a._id }, { $set: { passwordHash: await hashPassword(p.data) } });
    await sessions().deleteMany({ adminId: a._id });
    await log(who, "team_password", a.email);
    return OK;
  });
}

/** Blocks an admin (signed out at once, can't sign in) or lets them back in. */
export async function setBlockedAction(id: string, blocked: boolean): Promise<TeamResult> {
  return change(async (who) => {
    const { a, error } = await other(who, id);
    if (!a) return fail(error);
    await admins().updateOne({ _id: a._id }, { $set: { disabled: blocked === true } });
    if (blocked === true) await sessions().deleteMany({ adminId: a._id });
    await log(who, blocked === true ? "team_blocked" : "team_unblocked", a.email);
    return OK;
  });
}

export async function signOutAdminAction(id: string): Promise<TeamResult> {
  return change(async (who) => {
    const { a, error } = await other(who, id);
    if (!a) return fail(error);
    const { deletedCount } = await sessions().deleteMany({ adminId: a._id });
    await log(who, "team_signed_out", `${a.email}, ${deletedCount} device${deletedCount === 1 ? "" : "s"}`);
    return OK;
  });
}

/** Removes the account. What they did stays in the activity log under their email. */
export async function removeAdminAction(id: string): Promise<TeamResult> {
  return change(async (who) => {
    const { a, error } = await other(who, id);
    if (!a) return fail(error);
    await admins().deleteOne({ _id: a._id });
    await sessions().deleteMany({ adminId: a._id });
    await log(who, "team_removed", a.email);
    return OK;
  });
}

/** A new role, or a change to one of the team's own roles: everyone who has it gets the change at once. */
export async function saveRoleAction(input: { id?: string; name: string; permissions: string[] }): Promise<TeamResult> {
  return change(async (who) => {
    const p = z
      .object({ id: Id.optional(), name: z.string().trim().min(2, "Give the role a name.").max(40, "Keep the role's name to 40 characters."), permissions: z.array(z.string()).max(40) })
      .safeParse(input);
    if (!p.success) return issue(p.error);
    const permissions = cleanPermissions(p.data.permissions);
    if (!permissions.length) return fail("Tick at least one section.");
    const same = (n: string) => n.toLowerCase() === p.data.name.toLowerCase();
    const own = await roles().find({}).limit(100).toArray();
    if ([SUPER_NAME, ...BUILT_IN_ROLES.map((r) => r.name)].some(same) || own.some((r) => same(r.name) && r._id.toHexString() !== p.data.id)) return fail("There's already a role with that name.");
    if (p.data.id) {
      const r = await roles().updateOne({ _id: new ObjectId(p.data.id) }, { $set: { name: p.data.name, permissions } });
      if (!r.matchedCount) return fail("That role wasn't found.");
    } else {
      if (own.length >= 100) return fail("That's the most roles there can be.");
      await roles().insertOne({ _id: new ObjectId(), name: p.data.name, permissions, createdAt: new Date() });
    }
    const opens = permissions.length === ALL_PERMISSIONS.length ? "every section" : permissions.join(", ");
    await log(who, p.data.id ? "role_changed" : "role_added", `${p.data.name}: ${opens}`);
    return OK;
  });
}

export async function deleteRoleAction(id: string): Promise<TeamResult> {
  return change(async (who) => {
    const p = Id.safeParse(id);
    if (!p.success) return fail("That role wasn't found.");
    const used = await admins().countDocuments({ role: p.data });
    if (used) return fail(`${used} ${used === 1 ? "person has" : "people have"} this role. Give them another one first.`);
    const r = await roles().findOneAndDelete({ _id: new ObjectId(p.data) });
    if (r) await log(who, "role_removed", r.name);
    return OK;
  });
}

/** Any admin's own password (the Security page): the current one first. Other devices are signed out. */
export async function changeMyPasswordAction(_prev: { ok?: boolean; error?: string }, form: FormData): Promise<{ ok?: boolean; error?: string }> {
  const { admin, session } = await requireAdmin();
  if (isOwner(admin.email)) return { error: "Your password is set on the server (ADMIN_PASSWORD), so change it there." };
  const current = String(form.get("current") ?? "").slice(0, 200);
  const next = Password.safeParse(String(form.get("next") ?? ""));
  if (!next.success) return { error: next.error.issues[0].message };
  if (next.data !== String(form.get("again") ?? "")) return { error: "The two new passwords aren't the same." };
  if (await passwordTries.locked(admin._id)) return { error: "Too many tries. Wait 15 minutes, then try again." };
  if (!(await verifyPassword(current, admin.passwordHash))) {
    await passwordTries.wrong(admin._id);
    return { error: "Your current password isn't right." };
  }
  await admins().updateOne({ _id: admin._id }, { $set: { passwordHash: await hashPassword(next.data) } });
  await sessions().deleteMany({ adminId: admin._id, _id: { $ne: session._id } });
  await audit({ adminId: admin._id, email: admin.email, action: "password_changed" });
  revalidatePath("/admin/security");
  return { ok: true };
}
