"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useGlassLight } from "@/components/nav/useGlassLight";

/** What to call the time of day, by the visitor's own clock. */
const greeting = (h: number) => (h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");

/** The time at the Guangzhou office, so the desk knows whether the factories are open. */
const officeTime = (d: Date) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai" }).format(d);
const officeHour = (d: Date) => Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Shanghai" }).format(d));

/**
 * The sign-in card: a pane of the same glass as the site's navbar, lit by the pointer and leaning toward it
 * (nav/useGlassLight.ts), with a greeting for the time of day and the Guangzhou office's clock. The clock and the
 * greeting appear after the page loads, since the server can't know the visitor's time.
 */
export function LoginCard({ children }: { children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  useGlassLight(card, true);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 20_000);
    return () => clearInterval(id);
  }, []);

  const open = now ? officeHour(now) >= 9 && officeHour(now) < 18 : false;

  return (
    <div className="login-stage">
      <div ref={card} className="login-card">
        <span aria-hidden className="login-card__spec" />
        <span aria-hidden className="login-card__rim" />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-[12px] font-bold tracking-[.16em] text-ink-2 uppercase">
              <span aria-hidden className="login-mark" />
              Chime Long
            </p>
            <p className={`login-clock ${now ? "opacity-100" : "opacity-0"}`} aria-live="off">
              <span aria-hidden className={`login-clock__dot ${open ? "is-open" : ""}`} />
              Guangzhou {now ? officeTime(now) : "--:--"}
              <span className="sr-only">{open ? ", office open" : ", office closed"}</span>
            </p>
          </div>
          <h1 className="mt-6 font-headline text-[clamp(28px,4vw,34px)] leading-[1.08] font-semibold tracking-[-0.02em] text-ink">
            <span className={`login-greet ${now ? "is-in" : ""}`}>{now ? greeting(now.getHours()) : "Welcome"}.</span>
            <span className="mt-1 block text-[0.62em] font-medium tracking-[-0.01em] text-ink-2">Sign in to the inquiry desk</span>
          </h1>
          {children}
        </div>
      </div>
    </div>
  );
}
