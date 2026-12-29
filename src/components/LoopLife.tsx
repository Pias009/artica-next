"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** What loops (globals.css, "Looping accents"). Headings in white, over photos, keep still: the ripple is plum to red. */
const LOOPS = ".logo-sway, .type-section:not([class*=text-white]) em, #hero h1 em, footer h2 em, .loop-sheen, .loop-points, .loop-steps, .loop-badge, .loop-wordmark";

/** Runs the site's looping accents only while they're on screen: each one gets [data-live] as it comes into view. */
export function LoopLife() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) e.target.toggleAttribute("data-live", e.isIntersecting);
    });
    const scan = () => document.querySelectorAll(LOOPS).forEach((el) => io.observe(el));
    scan();
    // sections that arrive after the page does (streamed or loaded on approach)
    let timer = 0;
    const late = new MutationObserver(() => {
      // at most one scan per 400ms, not "once it goes quiet": the page's own animations never let it go quiet
      timer ||= window.setTimeout(() => {
        timer = 0;
        scan();
      }, 400);
    });
    const page = document.getElementById("page");
    if (page) late.observe(page, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      late.disconnect();
      io.disconnect();
    };
  }, [path]);
  return null;
}
