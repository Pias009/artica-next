"use client";

import { useEffect, useState, type RefObject } from "react";

/** True once the element has come within `margin` of the screen, and from then on: the cue to fetch what it shows. */
export function useNear(ref: RefObject<Element | null>, margin = 800) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: `${margin}px 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}
