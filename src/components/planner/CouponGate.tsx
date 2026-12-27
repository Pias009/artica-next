"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { redeemCoupon } from "@/app/coupon-actions";
import { Icon } from "../Icon";

/** What stands in for the planner until a coupon is entered: a window that opens with the page, and a button to reopen it. */
export function CouponGate() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, action, pending] = useActionState(redeemCoupon, "");
  const open = () => !dialog.current?.open && dialog.current?.showModal();
  useEffect(() => void open(), []);

  return (
    <div className="rounded-shell border border-line bg-tile px-6 py-12 text-center print:hidden">
      <p className="font-headline text-[26px] leading-tight font-semibold">The planner opens with a coupon.</p>
      <p className="mx-auto mt-2 max-w-[46ch] text-[14.5px] text-ink-2">Enter your code to get your season suggestion.</p>
      <button type="button" onClick={open} className="btn btn-dark mt-5">
        Enter coupon <Icon name="arrow" />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="coupon-title"
        className="m-auto w-[min(420px,calc(100vw-32px))] rounded-shell bg-white p-6 text-left shadow-soft backdrop:bg-ink/55"
      >
        <h2 id="coupon-title" className="font-headline text-[24px] leading-tight font-semibold">
          Enter your coupon
        </h2>
        <p className="mt-2 text-[14px] text-ink-2">
          Don&apos;t have one?{" "}
          <Link href="/contact" className="font-semibold text-brand hover:underline">
            Ask our team
          </Link>
          .
        </p>
        <form action={action} className="mt-4 grid gap-3">
          <label htmlFor="coupon-code" className="sr-only">
            Coupon code
          </label>
          <input id="coupon-code" name="code" required maxLength={32} autoComplete="off" autoFocus placeholder="Coupon code" className="field uppercase placeholder:normal-case" />
          <p role="alert" className="text-[13.5px] font-semibold text-danger empty:hidden">
            {error}
          </p>
          <button type="submit" disabled={pending} className="btn btn-dark">
            {pending ? "Checking…" : "Open my plan"}
          </button>
          <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 text-[14px] font-semibold text-ink-2 hover:underline">
            Not now
          </button>
        </form>
      </dialog>
    </div>
  );
}
