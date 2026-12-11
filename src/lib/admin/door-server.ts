import "server-only";
import { cookies } from "next/headers";
import { adminDoor, DOOR_COOKIE, holdsKey } from "./door";

/**
 * An /admin/… path as the panel's private address, for redirects and full links: only for a browser that has already
 * used that address. Anyone else gets /admin/… back, which shows them nothing, so a redirect can't give it away.
 */
export async function adminHref(path: string) {
  const door = adminDoor();
  return door && holdsKey(door, (await cookies()).get(DOOR_COOKIE)?.value) ? path.replace(/^\/admin(?=$|[/?#])/, door) : path;
}
