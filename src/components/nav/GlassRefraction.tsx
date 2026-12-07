"use client";

import { Fragment, useEffect, useState, type RefObject } from "react";

export const GLASS_FILTER_ID = "nav-glass-refract";

/** How wide the curved edge of the glass is, in px: inside it the backdrop bends; past it the glass is flat. */
const BEZEL = 18;
/** The strongest bend at the very edge, in px of backdrop pulled inward (the displacement map's scale is twice this). */
const BEND = 22;
/** Red, green and blue bend by slightly different amounts, so the edge splits light into a faint fringe. */
const DISPERSION = [1, 0.93, 0.86];
/** Colour matrices keeping only red, only green, only blue (alpha untouched), to recombine the three bends. */
const KEEP_CHANNEL = [
  "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
];

/** backdrop-filter: url() only works in Chromium; elsewhere the bar keeps its plain frosted glass. */
const canRefract = () =>
  typeof navigator !== "undefined" &&
  ((navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands.some((b) => b.brand === "Chromium") ?? false) &&
  !matchMedia("(prefers-reduced-transparency: reduce)").matches;

/**
 * A displacement map for a rounded rectangle: red and green carry how far, left-right and up-down, each pixel of the
 * backdrop is pulled toward the middle. Flat (128) across the face, rising toward the rim like the curve of a lens.
 */
function displacementMap(w: number, h: number, radius: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(w, h);
  const px = img.data;
  const hx = w / 2;
  const hy = h / 2;
  const r = Math.min(radius, hx, hy);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - hx;
      const dy = y + 0.5 - hy;
      const qx = Math.abs(dx) - (hx - r);
      const qy = Math.abs(dy) - (hy - r);
      let edge: number; // distance in from the rim
      let nx = 0;
      let ny = 0; // outward normal of the nearest rim
      if (qx > 0 && qy > 0) {
        const l = Math.hypot(qx, qy) || 1;
        edge = r - l;
        nx = (qx / l) * Math.sign(dx);
        ny = (qy / l) * Math.sign(dy);
      } else if (qx > qy) {
        edge = r - qx;
        nx = Math.sign(dx);
      } else {
        edge = r - qy;
        ny = Math.sign(dy);
      }
      const t = edge >= BEZEL ? 0 : 1 - Math.max(0, edge) / BEZEL;
      const s = t * t; // a lens curve: gentle on the face, steep at the rim
      const i = (y * w + x) * 4;
      px[i] = 128 - nx * s * 127;
      px[i + 1] = 128 - ny * s * 127;
      px[i + 2] = 128;
      px[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

type Map = { w: number; h: number; href: string };

/**
 * Real refraction for the floating navbar: an SVG filter, sized to the bar, that bends the page behind its curved
 * edges and splits the light a little at the rim. While it's ready it marks the bar data-refract, which swaps in
 * the filter (globals.css: .glass-bar[data-refract]). It rebuilds the map whenever the bar settles at a new size,
 * and drops the effect while the bar is changing shape so a stale map never warps the backdrop.
 */
export function GlassRefraction({ target, active, radius }: { target: RefObject<HTMLElement | null>; active: boolean; radius: number }) {
  const [map, setMap] = useState<Map | null>(null);

  useEffect(() => {
    const el = target.current;
    if (!el || !active || !canRefract()) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let built = "";
    const build = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      const key = `${w}x${h}`;
      if (!w || !h) return;
      if (key === built) return el.setAttribute("data-refract", "");
      const href = displacementMap(w, h, radius);
      if (!href) return;
      built = key;
      setMap({ w, h, href });
    };
    const ro = new ResizeObserver(() => {
      el.removeAttribute("data-refract");
      clearTimeout(timer);
      timer = setTimeout(build, 160);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(timer);
      el.removeAttribute("data-refract");
    };
  }, [target, active, radius]);

  // Once the filter for this size is in the document, let the bar use it.
  useEffect(() => {
    const el = target.current;
    if (el && active && map && el.offsetWidth === map.w && el.offsetHeight === map.h) el.setAttribute("data-refract", "");
  }, [target, active, map]);

  if (!map) return null;
  const { w, h, href } = map;
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <filter id={GLASS_FILTER_ID} x="0" y="0" width={w} height={h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage href={href} x="0" y="0" width={w} height={h} preserveAspectRatio="none" result="map" />
        {DISPERSION.map((k, c) => (
          <Fragment key={c}>
            <feDisplacementMap in="SourceGraphic" in2="map" scale={BEND * 2 * k} xChannelSelector="R" yChannelSelector="G" result={`d${c}`} />
            <feColorMatrix in={`d${c}`} type="matrix" values={KEEP_CHANNEL[c]} result={`c${c}`} />
          </Fragment>
        ))}
        <feBlend in="c0" in2="c1" mode="screen" result="rg" />
        <feBlend in="rg" in2="c2" mode="screen" />
      </filter>
    </svg>
  );
}
