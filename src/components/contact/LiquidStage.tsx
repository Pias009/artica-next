"use client";

import { useEffect } from "react";

/**
 * The page's water: soft colour and a few clear drops drifting behind the glass, and the light on each pane following
 * the pointer (--lx/--ly, read by contact.css). `data-season-free` keeps the season theme off this page.
 */
export function LiquidStage() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last: PointerEvent;
    const light = () => {
      frame = 0;
      for (let el = (last.target as Element | null)?.closest<HTMLElement>("[data-lq-light]"); el; el = el.parentElement?.closest<HTMLElement>("[data-lq-light]")) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--lx", `${last.clientX - r.left}px`);
        el.style.setProperty("--ly", `${last.clientY - r.top}px`);
      }
    };
    const move = (e: PointerEvent) => {
      last = e;
      frame ||= requestAnimationFrame(light);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true" data-season-free className="lq-sea fixed">
      <i className="lq-tint lq-tint-a" />
      <i className="lq-tint lq-tint-b" />
      <i className="lq-tint lq-tint-c" />
      <i className="lq-drop lq-drop-a" />
      <i className="lq-drop lq-drop-b" />
      <i className="lq-drop lq-drop-c" />
    </div>
  );
}
