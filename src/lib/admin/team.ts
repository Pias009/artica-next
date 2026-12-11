import "server-only";
import { accessFor, admins, auditLog, isOwner, roles, sessions } from "./auth";
import { device } from "./format";
import { ACTIVE_MS, BUILT_IN_ROLES, cleanPermissions, SUPER, type Role } from "./roles";

/** Admin → Team: the admins, their roles and who's using the panel now. Super admins only (the callers check). */

export type Presence = { id: string; name: string; email: string; path: string; at: string };
export type Member = {
  id: string;
  name: string;
  email: string;
  /** The role's id ("super", a ready-made one or a custom one) and the name it shows under. */
  role: string;
  roleName: string;
  disabled: boolean;
  /** The account set on the server (ADMIN_EMAIL): shown, but not changed here. */
  owner: boolean;
  createdBy: string | null;
  createdAt: string | null;
  lastLoginAt: string | null;
  /** Signed in right now, on these devices (in use or not). */
  devices: { name: string; place: string; seenAt: string }[];
};
export type TeamEvent = { id: string; at: string; who: string; action: string; detail: string };
export type TeamData = { me: string; members: Member[]; roles: Role[]; active: Presence[]; log: TeamEvent[] };

const live = () => ({ expiresAt: { $gt: new Date() }, idleUntil: { $gt: new Date() } });

/** The admins using the panel at this moment, the most recent first; one row each, however many devices they're on. */
export async function activeNow(): Promise<Presence[]> {
  const open = await sessions()
    .find({ ...live(), activeAt: { $gt: new Date(Date.now() - ACTIVE_MS) } })
    .sort({ activeAt: -1 })
    .limit(200)
    .toArray();
  if (!open.length) return [];
  const people = await admins()
    .find({ _id: { $in: open.map((s) => s.adminId) }, disabled: false }, { projection: { name: 1, email: 1 } })
    .toArray();
  const seen = new Set<string>();
  return open.flatMap((s) => {
    const a = people.find((p) => p._id.equals(s.adminId));
    const id = s.adminId.toHexString();
    if (!a || seen.has(id)) return [];
    seen.add(id);
    return [{ id, name: a.name || a.email, email: a.email, path: s.path ?? "/admin", at: s.activeAt!.toISOString() }];
  });
}

export async function allRoles(): Promise<Role[]> {
  const own = await roles().find({}).sort({ name: 1 }).limit(100).toArray();
  return [...BUILT_IN_ROLES, ...own.map((r) => ({ id: r._id.toHexString(), name: r.name, permissions: cleanPermissions(r.permissions), builtIn: false }))];
}

/** What the team did lately: sign-ins, refused sign-ins and changes to accounts. */
const TEAM_ACTIONS = /^(sign_in|sign_out|team_|role_|password_|end_)/;

export async function teamData(me: string): Promise<TeamData> {
  const [people, open, roleList, active, log] = await Promise.all([
    admins().find({}).sort({ name: 1, email: 1 }).limit(300).toArray(),
    sessions().find(live()).sort({ lastSeenAt: -1 }).limit(600).toArray(),
    allRoles(),
    activeNow(),
    auditLog().find({ action: TEAM_ACTIONS }).sort({ at: -1 }).limit(40).toArray(),
  ]);
  const members = await Promise.all(
    people.map(async (a): Promise<Member> => {
      const access = await accessFor(a);
      return {
        id: a._id.toHexString(),
        name: a.name || a.email.split("@")[0],
        email: a.email,
        role: access.super ? SUPER : (a.role ?? ""),
        roleName: access.role,
        disabled: a.disabled,
        owner: isOwner(a.email),
        createdBy: a.createdBy ?? null,
        createdAt: a.createdAt?.toISOString() ?? null,
        lastLoginAt: a.lastLoginAt?.toISOString() ?? null,
        devices: open
          .filter((s) => s.adminId.equals(a._id))
          .slice(0, 5)
          .map((s) => ({ name: device(s.userAgent), place: [s.country, s.ip].filter(Boolean).join(" · "), seenAt: (s.activeAt && s.activeAt > s.lastSeenAt ? s.activeAt : s.lastSeenAt).toISOString() })),
      };
    }),
  );
  return {
    me,
    members,
    roles: roleList,
    active,
    log: log.map((e) => ({ id: String(e._id), at: e.at.toISOString(), who: e.email, action: e.action, detail: e.detail ?? "" })),
  };
}
