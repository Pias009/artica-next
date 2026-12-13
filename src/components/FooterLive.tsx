"use client";

import { useLayoutEffect, useRef } from "react";
import { Icon } from "./Icon";

/**
 * The company name under the footer, sized to run exactly the width of the content column, so no word is cut off at
 * either side. It is measured at a known size and scaled to fit, and
 * again whenever the column's width changes or the web font arrives; until then it keeps the size its class gives it.
 */
export function FooterWordmark({ text, className }: { text: string; className?: string }) {
  const box = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const p = box.current;
    if (!p) return;
    const fit = () => {
      const room = p.clientWidth;
      const word = p.firstElementChild;
      if (!room || !word) return;
      p.style.fontSize = "100px";
      const wide = word.getBoundingClientRect().width;
      p.style.fontSize = wide ? `${Math.floor((100 * room) / wide) - 1}px` : "";
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(p);
    document.fonts?.ready.then(fit);
    return () => watch.disconnect();
  }, [text]);
  return (
    <p ref={box} aria-hidden="true" className={className}>
      <span className="shrink-0">{text}</span>
    </p>
  );
}

/** The footer's way back to the top (a button, so it needs the browser). */
export function BackToTop({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-tile px-4 text-[13px] font-semibold text-ink ring-1 ring-line transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-brand-soft motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      {label}
      <Icon name="arrow" className="size-3.5 -rotate-90 transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
    </button>
  );
}
