"use client";

import clsx from "clsx";
import { useState } from "react";
import { Icon, type IconName } from "../Icon";
import { Txt } from "../ui/Txt";

export type Place = { city: string; type: string; address: string; notes: string; hours: string; icon: IconName };

/** The three places as a switcher. Every panel stays in the page (hidden), so the admin panel finds all its words. */
export function Places({ places }: { places: Place[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div className="grid gap-3.5">
        {places.map((p, i) => (
          <button
            key={p.city}
            type="button"
            aria-pressed={active === i}
            aria-controls={`place-${i}`}
            onClick={() => setActive(i)}
            className={clsx(
              "group flex min-h-20 cursor-pointer items-center gap-4 rounded-card p-5 text-left transition-colors duration-300",
              active === i ? "bg-ink text-white" : "bg-tile hover:bg-chip-hover",
            )}
          >
            <span
              className={clsx(
                "grid size-12 flex-none place-items-center rounded-full transition-transform duration-300 motion-safe:group-hover:scale-110",
                active === i ? "bg-white text-brand" : "bg-white text-ink",
              )}
            >
              <Icon name={p.icon} className="size-5" />
            </span>
            <Txt k={`hub-${i + 1}-name`} label={`Place ${i + 1}: name`} className="flex-1 text-[17px] font-semibold">
              {p.city}
            </Txt>
            <Icon name="arrow" className={clsx("size-4 transition-transform duration-300", active === i && "translate-x-1")} />
          </button>
        ))}
      </div>

      {places.map((p, i) => (
        <div
          key={p.city}
          id={`place-${i}`}
          hidden={active !== i}
          className="relative overflow-hidden rounded-shell bg-brand-soft p-[clamp(24px,4vw,48px)] motion-safe:animate-rise-in"
        >
          <Icon name={p.icon} className="pointer-events-none absolute -right-8 -bottom-10 size-56! stroke-[0.6] text-brand/15" />
          <Txt as="p" k={`hub-${i + 1}-type`} label={`Place ${i + 1}: what it's for`} className="text-[13.5px] font-semibold text-brand">
            {p.type}
          </Txt>
          <Txt as="p" k={`hub-${i + 1}-address`} label={`Place ${i + 1}: address`} className="mt-3 max-w-[18ch] font-headline text-[clamp(28px,3.2vw,40px)] leading-[1.1] font-semibold">
            {p.address}
          </Txt>
          <Txt as="p" k={`hub-${i + 1}-notes`} label={`Place ${i + 1}: notes`} className="mt-4 max-w-[40ch] text-[16px] text-ink-2">
            {p.notes}
          </Txt>
          <p className="relative mt-8 inline-flex min-h-11 items-center gap-2.5 rounded-full bg-white px-5 text-[14px]">
            <Icon name="clock" className="size-4 text-muted" />
            <Txt k={`hub-${i + 1}-hours`} label={`Place ${i + 1}: hours`}>
              {p.hours}
            </Txt>
          </p>
        </div>
      ))}
    </div>
  );
}
