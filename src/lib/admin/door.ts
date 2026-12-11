import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/*
 * The admin panel's private address. ADMIN_PATH (an environment variable: this code may be public) is one long, random
 * word, and the panel answers only at /<ADMIN_PATH>. The routes themselves stay in app/admin; proxy.ts maps one to the
 * other, so links and redirects inside the panel keep saying /admin:
 *
 *   /<ADMIN_PATH>/products   the panel, and the browser gets the door cookie: it has used the private address
 *   /admin/products          with the door cookie: sent on to /<ADMIN_PATH>/products. Without it: the site's own "not found"
 *
 * This hides the sign-in page from bots that try /admin on every site. It isn't what keeps people out: every page and
 * action still needs a signed-in admin (auth.ts). With no ADMIN_PATH, the panel is at /admin.
 */

/** One path segment: 16–64 of a-z, 0-9 and dashes, with a digit in it (so it can't be one of the site's own pages). */
const SAFE = /^(?=.*\d)[a-z0-9][a-z0-9-]{14,62}[a-z0-9]$/;

/** "/<ADMIN_PATH>", or null when it isn't set (or too easy to guess) and the panel is at /admin. */
export function adminDoor(value: string | undefined = process.env.ADMIN_PATH): string | null {
  const word = value?.trim().replace(/^\/+|\/+$/g, "");
  return word && SAFE.test(word) ? `/${word}` : null;
}

/** What follows `base` in a path ("" for the base itself), or null when the path isn't under it. */
export const under = (base: string, path: string) => (path === base ? "" : path.startsWith(`${base}/`) ? path.slice(base.length) : null);

export const DOOR_COOKIE = `${process.env.NODE_ENV === "production" ? "__Host-" : ""}cl_door`;
/** How long a browser that used the private address is remembered: long enough for links in the desk's emails to work. */
export const DOOR_DAYS = 30;

/** The door cookie's value: proof of knowing the address, without saying it. A new ADMIN_PATH ends every old one. */
export const doorKey = (door: string) => createHmac("sha256", door).update("cl-admin-door").digest("base64url");

const digest = (s: string) => createHash("sha256").update(s).digest();
export const holdsKey = (door: string, cookie: string | undefined) => !!cookie && timingSafeEqual(digest(cookie), digest(doorKey(door)));
