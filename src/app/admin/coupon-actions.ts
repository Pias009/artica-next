"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, requireAdmin } from "@/lib/admin/auth";
import { cleanCode, coupons, newCode } from "@/lib/coupons";

export type CouponResult = { ok: true; code: string } | { ok: false; error: string };

const fail = (error: string): CouponResult => ({ ok: false, error });

const Input = z.object({
  code: z.string().max(32),
  note: z.string().trim().max(80, "Keep the note to 80 characters."),
  expires: z.union([z.literal(""), z.iso.date("Pick a valid date.")]),
  maxUses: z.union([z.literal(""), z.string().regex(/^[1-9]\d{0,4}$/, "Uses must be a whole number from 1.")]),
});

export async function createCoupon(input: z.input<typeof Input>): Promise<CouponResult> {
  const { admin } = await requireAdmin("coupons");
  const p = Input.safeParse(input);
  if (!p.success) return fail(p.error.issues[0]?.message ?? "Some fields aren't valid.");
  const code = cleanCode(p.data.code) || newCode();
  if (!/^[A-Z0-9-]{4,32}$/.test(code)) return fail("Use 4 to 32 letters, numbers or dashes.");
  // the coupon works through the whole of its last day
  const expiresAt = p.data.expires ? new Date(`${p.data.expires}T23:59:59.999Z`) : null;
  if (expiresAt && expiresAt < new Date()) return fail("That date has already passed.");
  try {
    await coupons().insertOne({ _id: code, note: p.data.note, createdAt: new Date(), createdBy: admin.email, expiresAt, maxUses: p.data.maxUses ? Number(p.data.maxUses) : null, uses: 0 });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) return fail("That code already exists.");
    console.error("[coupons] create failed", e);
    return fail("The database didn't accept the coupon. Try again in a moment.");
  }
  await audit({ adminId: admin._id, email: admin.email, action: "coupon.create", detail: code });
  revalidatePath("/admin/coupons");
  return { ok: true, code };
}

export async function deleteCoupon(code: string): Promise<CouponResult> {
  const { admin } = await requireAdmin("coupons");
  const id = cleanCode(code);
  try {
    await coupons().deleteOne({ _id: id });
  } catch (e) {
    console.error("[coupons] delete failed", e);
    return fail("The database didn't accept the change. Try again in a moment.");
  }
  await audit({ adminId: admin._id, email: admin.email, action: "coupon.delete", detail: id });
  revalidatePath("/admin/coupons");
  return { ok: true, code: id };
}
