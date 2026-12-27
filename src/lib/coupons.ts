import "server-only";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { database, dbReady } from "./leads/db";

/*
 * Coupons that open the business planner. The team makes them in Admin → Coupons; a buyer types one on
 * /business-plan and this browser keeps it in a cookie. The planner stays open while the coupon exists and hasn't
 * expired, so deleting one in the panel closes it for everyone who used it. Without a database there are no coupons
 * and the planner stays closed.
 */

export const PLAN_COOKIE = "cl_plan";

/** `_id` is the code itself, in capitals. `maxUses` null: any number of buyers. */
export type Coupon = { _id: string; note: string; createdAt: Date; createdBy: string; expiresAt: Date | null; maxUses: number | null; uses: number };

export const coupons = () => database().collection<Coupon>("coupons");

export const cleanCode = (v: unknown) => (typeof v === "string" ? v.trim().toUpperCase().replace(/\s+/g, "").slice(0, 32) : "");

/** A code that's easy to read out: no 0/O or 1/I. */
export const newCode = () => [...randomBytes(8)].map((b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");

const live = () => ({ $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] });

/** Counts one use; false when the code is unknown, expired or used up. */
export async function redeem(code: string) {
  if (!code || !dbReady()) return false;
  const free = { $or: [{ maxUses: null }, { $expr: { $lt: ["$uses", "$maxUses"] } }] };
  return !!(await coupons().findOneAndUpdate({ _id: code, $and: [live(), free] }, { $inc: { uses: 1 } }));
}

/** Whether this browser's coupon still opens the planner (using it again costs no extra use). */
export async function planUnlocked() {
  const code = cleanCode((await cookies()).get(PLAN_COOKIE)?.value);
  if (!code || !dbReady()) return false;
  try {
    return !!(await coupons().findOne({ _id: code, ...live() }, { projection: { _id: 1 } }));
  } catch (e) {
    console.error("[coupons] check failed", e);
    return false;
  }
}
