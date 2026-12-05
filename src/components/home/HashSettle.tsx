"use client";

import { useEffect } from "react";

const QUIET_MS = 600; // no layout change this long: the page has settled
const MAX_MS = 5000; // never hold the scroll longer than this
const LET_GO = ["wheel", "touchstart", "keydown", "pointerdown"] as const; // the visitor takes over

/**
 * Landing on the home page with a hash (the navbar's New & Now → /#new, the admin's "See it on the page" → /#s-hot),
 * the browser scrolls to the section once, but the sections above it are still growing (images, season content), so
 * it drifts down out of view. This keeps the target pinned at the top while the layout settles, then lets go; any
 * scroll, key or touch by the visitor lets go at once.
 */
export function HashSettle() {
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (!el) return;

    let quiet = 0;
    const pin = () => {
      el.scrollIntoView({ block: "start", behavior: "instant" });
      clearTimeout(quiet);
      quiet = window.setTimeout(stop, QUIET_MS);
    };
    const ro = new ResizeObserver(pin);
    const stop = () => {
      ro.disconnect();
      clearTimeout(quiet);
      clearTimeout(cap);
      for (const e of LET_GO) removeEventListener(e, stop);
    };
    const cap = window.setTimeout(stop, MAX_MS);
    for (const e of LET_GO) addEventListener(e, stop, { passive: true });

    ro.observe(document.body);
    pin();
    return stop;
  }, []);

  return null;
}
