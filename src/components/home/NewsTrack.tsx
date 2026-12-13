"use client";

import clsx from "clsx";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "../Icon";
import { prefersReducedMotion } from "@/lib/gsap";

/** A horizontal, snap-scrolling row of cards with previous / next buttons (shown only while the row overflows). */
export function NewsTrack({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current!;
    const measure = () => setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const slide = (dir: 1 | -1) => {
    const el = track.current!;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 320) + 20), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <div>
      <ul
        ref={track}
        id={id}
        className="no-scrollbar -mx-(--shell-pad) flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-(--shell-pad) px-(--shell-pad) pb-1 lg:gap-5"
      >
        {children}
      </ul>
      {!(edges.start && edges.end) && (
        <div className="mt-6 hidden justify-end gap-2 sm:flex">
          {([-1, 1] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => slide(d)}
              disabled={d === -1 ? edges.start : edges.end}
              aria-label={d === -1 ? `Previous ${label}` : `More ${label}`}
              aria-controls={id}
              className="grid size-11 place-items-center rounded-full bg-chip transition-[background-color,opacity] hover:bg-chip-hover disabled:opacity-35"
            >
              <Icon name="arrow" className={clsx("size-4", d === -1 && "rotate-180")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
