"use server";

import { cookies } from "next/headers";
import { cleanCode, PLAN_COOKIE, redeem } from "@/lib/coupons";
import { rateLimited } from "@/lib/leads/ratelimit";

/** The buyer's coupon on /business-plan. Setting the cookie re-renders the page with the planner open. */
export async function redeemCoupon(_: string, form: FormData): Promise<string> {
  if (await rateLimited("coupon")) return "Too many tries. Wait a few minutes, then try again.";
  const code = cleanCode(form.get("code"));
  const email = String(form.get("email") ?? "").trim().slice(0, 120);
  if (!email || !code) return "Enter your email and coupon code.";
  try {
    const r = await redeem(code, email);
    if (r === "invalid") return "That coupon isn't valid. Check the code, or ask us for a new one.";
    if (r === "no-purchase") return "Coupons work after your first order. Use the email you ordered with, or contact us.";
  } catch (e) {
    console.error("[coupons] redeem failed", e);
    return "We couldn't check the coupon just now. Try again in a moment.";
  }
  (await cookies()).set(PLAN_COOKIE, code, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  return "";
}
