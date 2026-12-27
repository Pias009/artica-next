/*
 * Who may open what in /admin. A role is a name and a list of panel sections; every admin has one role. The super admin
 * opens everything and is the only one who manages the team (Admin → Team). No "@/" imports and no Next.js, so the
 * panel, the server and `node --test` all load it as is. The checks themselves are in auth.ts.
 */

/** The panel's sections, in the order the nav shows them: holding one opens its page and allows its saves. */
export const PERMISSIONS = [
  { id: "overview", label: "Overview", hint: "The dashboard: totals, trends and the site's effects" },
  { id: "vela", label: "Vela", hint: "The AI chief of staff. Her answers use figures from every section" },
  { id: "visitors", label: "Visitors", hint: "Who's on the site and what they look at" },
  { id: "agent", label: "AI agent", hint: "Kai: what buyers ask, and how Kai answers" },
  { id: "pages", label: "Pages", hint: "The site's words, photos, header and footer" },
  { id: "products", label: "Products", hint: "Styles, photos, prices and stock" },
  { id: "inquiries", label: "Inquiries", hint: "Buyers' requests, replies and quotes" },
  { id: "marketing", label: "Marketing", hint: "Subscribers and mailings" },
  { id: "coupons", label: "Coupons", hint: "Codes that open the business planner" },
  { id: "social", label: "Social", hint: "Post ideas, calendar and tracking tags" },
  { id: "news", label: "News & blog", hint: "Posts on the News & blog page: write, schedule and publish" },
  { id: "seasons", label: "Seasons", hint: "The season shown and its campaign" },
  { id: "settings", label: "Settings", hint: "Contact details and email alerts" },
] as const;

export type Permission = (typeof PERMISSIONS)[number]["id"];
export const ALL_PERMISSIONS: Permission[] = PERMISSIONS.map((p) => p.id);

/** Only known sections, once each, in the nav's order: what's stored may be old or tampered with. */
export const cleanPermissions = (list: unknown): Permission[] => (Array.isArray(list) ? ALL_PERMISSIONS.filter((p) => list.includes(p)) : []);

export type Role = { id: string; name: string; permissions: Permission[]; builtIn: boolean };

export const SUPER = "super";
export const SUPER_NAME = "Super admin";

/** Ready-made roles. The super admin adds others in the panel (the admin_roles collection). */
export const BUILT_IN_ROLES: Role[] = [
  { id: "manager", name: "Manager", permissions: ALL_PERMISSIONS, builtIn: true },
  { id: "sales", name: "Sales", permissions: ["overview", "visitors", "inquiries"], builtIn: true },
  { id: "catalog", name: "Product editor", permissions: ["products"], builtIn: true },
  { id: "content", name: "Content editor", permissions: ["pages", "products", "seasons", "news"], builtIn: true },
  { id: "marketing", name: "Marketing", permissions: ["visitors", "marketing", "coupons", "social", "news"], builtIn: true },
];
export const builtInRole = (id: string) => BUILT_IN_ROLES.find((r) => r.id === id);

/** What a signed-in admin may do. */
export type Access = { super: boolean; role: string; permissions: Permission[] };

/**
 * An admin's access. Accounts made before roles existed have none stored: they always opened everything, so they're
 * super admins, as is the account set on the server (`owner`). A role that no longer exists opens nothing.
 */
export function accessOf(roleId: string | null | undefined, owner: boolean, custom?: { name: string; permissions: unknown } | null): Access {
  if (owner || roleId == null || roleId === SUPER) return { super: true, role: SUPER_NAME, permissions: ALL_PERMISSIONS };
  const r = builtInRole(roleId) ?? custom;
  return r ? { super: false, role: r.name, permissions: cleanPermissions(r.permissions) } : { super: false, role: "No role", permissions: [] };
}

/** Whether the access covers any one of these sections (none asked: any admin). */
export const can = (a: Access, ...any: Permission[]) => a.super || !any.length || any.some((p) => a.permissions.includes(p));

/** Where signing in lands: the first section this admin may open, or their own account page if there is none. */
export function homeOf(a: Access) {
  const first = a.permissions[0];
  return !first ? "/admin/security" : first === "overview" ? "/admin" : `/admin/${first}`;
}

/** "Active now": a heartbeat from an open, in-use panel this recently (the panel sends one every 45 seconds). */
export const ACTIVE_MS = 2 * 60_000;

/** The shortest password: the same as MIN_PASSWORD in crypto.ts, which the browser cannot load. */
export const PASSWORD_MIN = 14;
