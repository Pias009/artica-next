import type { Metadata } from "next";
import { Coupons } from "@/components/admin/views/Coupons";
import { requireAdmin } from "@/lib/admin/auth";
import { coupons } from "@/lib/coupons";
import { dbReady } from "@/lib/leads/db";

export const metadata: Metadata = { title: "Coupons" };

const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** The codes that open the business planner. */
export default async function CouponsPage() {
  await requireAdmin("coupons");
  const list = dbReady() ? await coupons().find().sort({ createdAt: -1 }).limit(500).toArray() : [];
  const now = new Date();
  return (
    <Coupons
      list={list.map((c) => ({
        code: c._id,
        note: c.note,
        uses: c.uses,
        maxUses: c.maxUses,
        expires: c.expiresAt ? day(c.expiresAt) : null,
        expired: !!c.expiresAt && c.expiresAt < now,
      }))}
    />
  );
}
