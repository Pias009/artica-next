"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
// China has no summer time: always UTC+8
const CHINA = 8 * HOUR;
const [OPENS, CLOSES] = [9, 18];

const isWorkday = (china: Date) => china.getUTCDay() >= 1 && china.getUTCDay() <= 5;

/** When the desk next opens, as a real moment. */
function nextOpening(now: Date) {
  const midnight = Math.floor((now.getTime() + CHINA) / DAY) * DAY;
  for (let d = 0; ; d++) {
    const opening = new Date(midnight + d * DAY + OPENS * HOUR);
    if (isWorkday(opening) && opening.getTime() - CHINA > now.getTime()) return new Date(opening.getTime() - CHINA);
  }
}

/**
 * The desk's clock: a small face with the real time in Guangzhou, and a dot that is green in office hours (Monday to
 * Friday, 9:00 to 18:00; holidays not counted). Read aloud, it also says when the desk next opens, in the visitor's time.
 */
export function OfficeClock({ className }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  const china = now && new Date(now.getTime() + CHINA);
  const open = !!china && isWorkday(china) && china.getUTCHours() >= OPENS && china.getUTCHours() < CLOSES;
  const time = now ? now.toLocaleTimeString("en-GB", { timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit" }) : "--:--";
  const minutes = china ? china.getUTCHours() * 60 + china.getUTCMinutes() : 10 * 60 + 8;

  return (
    <div className={className}>
      <span aria-hidden="true" className="relative block">
        <svg viewBox="0 0 60 60" className="block w-full">
          <circle cx="30" cy="30" r="29" fill="#fff" stroke="#e3cfe0" strokeWidth="1.5" />
          <path d="M30 5v5M30 50v5M5 30h5M50 30h5" stroke="#984080" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M30 31V17" stroke="#121416" strokeWidth="4" strokeLinecap="round" transform={`rotate(${minutes / 2} 30 30)`} />
          <path d="M30 31V11" stroke="#121416" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${(minutes % 60) * 6} 30 30)`} />
          <circle className="hc-second" cx="30" cy="30" r="3" fill="#d82020" />
          <path className="hc-second" d="M30 35V9" stroke="#d82020" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        <span className={clsx("absolute right-0 bottom-0 size-[28%] rounded-full ring-2 ring-white", open ? "bg-[#2e8b57]" : "bg-[#8d9096]")} />
      </span>
      <span aria-hidden="true" className="mt-1.5 block text-center text-[13px] leading-tight whitespace-nowrap text-ink-2">
        <span className="font-semibold text-ink tabular-nums">{time}</span>
        <br />
        Guangzhou
      </span>
      <span className="sr-only">
        {now &&
          `It is ${time} at our desk in Guangzhou. ${
            open ? "The desk is open." : `The desk opens ${nextOpening(now).toLocaleString("en-GB", { weekday: "long", hour: "2-digit", minute: "2-digit" }).replace(",", "")} your time.`
          }`}
      </span>
    </div>
  );
}
