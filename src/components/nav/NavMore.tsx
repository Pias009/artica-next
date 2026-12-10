"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";
import { COMPANY, tel } from "@/lib/company";
import { COMPANY_MENU, menuLinks, words } from "@/lib/site-words";

const ICONS = { desk: "grid", ship: "truck", about: "pin", extra: "tag" } as const;

/** The company pages folded into the "Company" dropdown in the main nav (the admin's, Pages → Header → Company menu). */
function moreItems() {
  const w = words(COMPANY_MENU) as Record<string, string>;
  return menuLinks(w, Object.keys(ICONS)).map((l) => ({ ...l, text: w[`${l.key}-text`], icon: ICONS[l.key as keyof typeof ICONS] }));
}

export const inMore = (pathname: string) => moreItems().some((i) => i.href === pathname);

/** A highlight that glides behind whichever row is pointed at or focused. */
type Glide = { top: number; height: number; on: boolean };

/**
 * The "Company" dropdown: the company pages as rows (icon, name, one line on what's there), with a highlight that glides
 * between them and a contact strip at the foot. `focusFirst` moves focus into it when it was opened from the keyboard.
 */
export function NavMore({ focusFirst }: { focusFirst?: boolean }) {
  const pathname = usePathname();
  const w = words(COMPANY_MENU);
  const list = useRef<HTMLUListElement>(null);
  const [glide, setGlide] = useState<Glide>({ top: 0, height: 0, on: false });

  useEffect(() => {
    if (focusFirst) list.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [focusFirst]);

  const glideTo = (el: EventTarget) => {
    const li = (el as HTMLElement).closest("li");
    if (li) setGlide({ top: li.offsetTop, height: li.offsetHeight, on: true });
  };
  const glideOff = () => setGlide((g) => ({ ...g, on: false }));

  return (
    <div className="w-[min(400px,calc(100vw-24px))] font-nav">
      <p className="px-5 pt-4 pb-1 font-nav text-[12px] font-semibold tracking-[0.08em] text-muted uppercase">{w.heading}</p>
      <ul
        ref={list}
        className="relative p-2"
        onPointerOver={(e) => glideTo(e.target)}
        onFocus={(e) => glideTo(e.target)}
        onPointerLeave={glideOff}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && glideOff()}
      >
        <span
          aria-hidden
          className={clsx(
            "pointer-events-none absolute inset-x-2 rounded-card bg-ink/[.04] transition-[top,height,opacity] duration-300 ease-soft motion-reduce:transition-none",
            glide.on ? "opacity-100" : "opacity-0",
          )}
          style={{ top: glide.top, height: glide.height }}
        />
        {moreItems().map((item, i) => {
          const here = pathname === item.href;
          return (
            <li key={item.key} className="relative animate-rise-in motion-reduce:animate-none" style={{ animationDelay: `${60 + i * 45}ms` }}>
              <Link
                href={item.href}
                aria-current={here ? "page" : undefined}
                className="group/row flex items-center gap-3.5 rounded-card px-3 py-3 outline-offset-[-2px]"
              >
                <span
                  className={clsx(
                    "grid size-11 shrink-0 place-items-center rounded-[12px] ring-1 ring-ink/[.06] ring-inset transition-[background-color,color,scale] duration-300 ease-soft group-hover/row:scale-105 group-hover/row:bg-brand-soft group-hover/row:text-brand group-focus-visible/row:bg-brand-soft group-focus-visible/row:text-brand",
                    here ? "bg-brand-soft text-brand" : "bg-white text-ink",
                  )}
                >
                  <Icon name={item.icon} className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-nav text-[16px] leading-tight font-bold tracking-[-0.01em] text-ink">
                    {item.label}
                    {here && <span className="rounded-full bg-brand-soft px-2 py-0.5 font-nav text-[11px] font-semibold text-brand-deep">{w.here}</span>}
                  </span>
                  <span className="mt-0.5 block font-nav text-[13px] leading-snug text-muted">{item.text}</span>
                </span>
                <Icon
                  name="arrow"
                  className="size-4 shrink-0 -translate-x-1.5 text-brand opacity-0 transition-[opacity,translate] duration-300 ease-soft group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-visible/row:translate-x-0 group-focus-visible/row:opacity-100"
                />
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="flex animate-rise-in items-center justify-between gap-3 border-t border-line bg-tile/70 px-5 py-3.5 font-nav text-[13px] font-semibold [animation-delay:200ms] motion-reduce:animate-none">
        <span className="text-ink-2">
          {w.questions}{" "}
          <a href={tel(COMPANY.phone)} className="text-ink tabular-nums underline-offset-4 hover:text-brand hover:underline">
            {COMPANY.phone}
          </a>
        </span>
        {menuLinks(w, ["contact"]).map((l) => (
          <Link key={l.key} href={l.href} className="group/c inline-flex items-center gap-1 text-brand hover:text-brand-deep">
            {l.label}
            <Icon name="arrow" className="size-3.5 transition-transform duration-300 ease-soft group-hover/c:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}
