"use client";

import { useEffect, useRef, type RefObject } from "react";

/** How far the glass leans toward the pointer, in degrees (X is the pitch, Y the yaw). */
const PITCH = 4;
const YAW = 3;
/** Fraction of the remaining distance covered each frame: lower is silkier, higher is snappier. */
const EASE = 0.1;
/** Scroll pixels per pixel of slide for the reflected window light. */
const REFLECT_RATE = 0.35;

/**
 * Lights the navbar glass. The pointer pulls the light, the rim and the tilt toward it, and scrolling slides the
 * reflections across the bar and drifts the resting light, so the glass reads as a solid, reflective object even
 * when nothing points at it. Everything eases through one requestAnimationFrame loop that stops once settled.
 *
 * Writes CSS variables on the element: --nrx/--nry (tilt), --nsx/--nsy (light position, %), --lx/--ly (the same,
 * unitless -0.5..0.5, for the text's cast shadows), --shine (0..1, pointer
 * on the glass) and --gshift (reflection slide, px). `tilt` lets it lean; off, it lies flat but keeps its lights.
 */
export function useGlassLight(ref: RefObject<HTMLElement | null>, tilt: boolean) {
  const tiltOn = useRef(tilt);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    // x and y run from -0.5 to 0.5 across the bar; s is the pointer's shine.
    const resting = () => ({ x: Math.sin(window.scrollY / 700) * 0.32 - 0.08, y: -0.62 });
    const target = { ...resting(), s: 0 };
    const now = { ...target, lean: 0 };
    let rect: DOMRect | null = null;
    let hovering = false;
    let frame = 0;

    const write = () => {
      const lean = now.lean;
      el.style.setProperty("--nrx", `${(-now.y * PITCH * lean).toFixed(3)}deg`);
      el.style.setProperty("--nry", `${(now.x * YAW * 2 * lean).toFixed(3)}deg`);
      el.style.setProperty("--nsx", `${((now.x + 0.5) * 100).toFixed(2)}%`);
      el.style.setProperty("--nsy", `${((now.y + 0.5) * 100).toFixed(2)}%`);
      el.style.setProperty("--shine", now.s.toFixed(3));
      el.style.setProperty("--lx", now.x.toFixed(4));
      el.style.setProperty("--ly", now.y.toFixed(4));
    };

    const tick = () => {
      frame = 0;
      const k = still.matches ? 1 : EASE;
      const leanTo = tiltOn.current && hovering && !still.matches ? 1 : 0;
      now.x += (target.x - now.x) * k;
      now.y += (target.y - now.y) * k;
      now.s += (target.s - now.s) * k;
      now.lean += (leanTo - now.lean) * k;
      write();
      const moving =
        Math.abs(target.x - now.x) > 0.0005 ||
        Math.abs(target.y - now.y) > 0.0005 ||
        Math.abs(target.s - now.s) > 0.002 ||
        Math.abs(leanTo - now.lean) > 0.002;
      if (moving) frame = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rect ??= el.getBoundingClientRect();
      hovering = true;
      target.x = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      target.y = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
      target.s = 1;
      kick();
    };
    const onLeave = () => {
      rect = null;
      hovering = false;
      Object.assign(target, resting(), { s: 0 });
      kick();
    };
    // While the page scrolls, mark the glass active so the light in it flows (globals.css: .glass-bar[data-active]).
    let settle: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      rect = null;
      el.setAttribute("data-active", "");
      clearTimeout(settle);
      settle = setTimeout(() => el.removeAttribute("data-active"), 700);
      el.style.setProperty("--gshift", `${(-window.scrollY * REFLECT_RATE).toFixed(1)}px`);
      if (!hovering) {
        Object.assign(target, resting());
        kick();
      }
    };

    onScroll();
    Object.assign(now, target);
    write();
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onLeave);
    const recheck = () => kick();
    el.addEventListener("glass:tilt", recheck);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("glass:tilt", recheck);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLeave);
    };
  }, [ref]);

  // Turning the lean on or off eases the bar to its new pose rather than snapping.
  useEffect(() => {
    tiltOn.current = tilt;
    ref.current?.dispatchEvent(new Event("glass:tilt"));
  }, [ref, tilt]);
}
