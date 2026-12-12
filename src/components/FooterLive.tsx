"use client";

import { Icon } from "./Icon";

/** The footer's way back to the top (a button, so it needs the browser). */
export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-semibold text-ink shadow-[0_1px_2px_rgb(18_20_22/.06)] ring-1 ring-ink/[0.06] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgb(18_20_22/.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      Back to top
      <Icon name="arrow" className="size-3.5 -rotate-90 transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
    </button>
  );
}
