import "server-only";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { database, dbReady, inquiries } from "./leads/db";

/*
 * Coupons that open the business planner. The team makes them in Admin → Coupons; a buyer who has ordered before
 * (an inquiry of theirs marked Won) types one on /business-plan with their email, and this browser keeps it in a
 * cookie. The planner stays open while the coupon exists and hasn't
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

export type Redeemed = "ok" | "invalid" | "no-purchase";

/** Counts one use. The code is checked first, so only someone holding a live coupon learns whether an email has ordered. */
export async function redeem(code: string, email: string): Promise<Redeemed> {
  if (!code || !dbReady()) return "invalid";
  const usable = { _id: code, $and: [live(), { $or: [{ maxUses: null }, { $expr: { $lt: ["$uses", "$maxUses"] } }] }] };
  if (!(await coupons().findOne(usable, { projection: { _id: 1 } }))) return "invalid";
  // the collation matches the email index, so capitals don't matter
  const bought = await inquiries().findOne({ email, status: "won" }, { collation: { locale: "en", strength: 2 }, projection: { _id: 1 } });
  if (!bought) return "no-purchase";
  return (await coupons().findOneAndUpdate(usable, { $inc: { uses: 1 } })) ? "ok" : "invalid";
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
