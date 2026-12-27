"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";

const ZONE = "Asia/Shanghai";

/** The time at the desk now, and whether it's office hours (Monday to Friday, 9:00 to 18:00; holidays not counted). */
export function OfficeClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  // China has no summer time: always UTC+8
  const china = now && new Date(now.getTime() + 8 * 3_600_000);
  const open = !!china && china.getUTCDay() >= 1 && china.getUTCDay() <= 5 && china.getUTCHours() >= 9 && china.getUTCHours() < 18;

  return (
    <p className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-full bg-white px-5 text-[14px] shadow-soft">
      <span aria-hidden="true" className="relative flex size-2.5">
        {open && <span className="absolute inset-0 rounded-full bg-[#2e8b57] motion-safe:animate-ping" />}
        <span className={clsx("relative size-2.5 rounded-full", open ? "bg-[#2e8b57]" : "bg-ink/30")} />
      </span>
      <span className="font-semibold tabular-nums">
        {now ? now.toLocaleTimeString("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" }) : "--:--"}
      </span>
      <span className="text-ink-2">in Guangzhou{now && (open ? " · office open" : " · after hours")}</span>
    </p>
  );
}
