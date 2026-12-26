"use client";

import clsx from "clsx";
import Link from "next/link";
import { Icon } from "../Icon";
import { fmtDate } from "@/lib/buyer-desk";
import { fromIsoDay, isoDay, n0 } from "@/lib/order-plan";
import { sendPlan, useOrderPlan } from "@/lib/order-plan-store";
import { DESK_PLAN, fill, words } from "@/lib/site-words";
import { useToday } from "@/lib/useToday";

/** The buyer's plan so far, in one line: each answer (or what's missing) opens the tool that sets it. */
export function PlanStrip() {
  const today = useToday();
  const w = words(DESK_PLAN);
  const { shelf, cases, country } = useOrderPlan();
  const items = [
    { href: "/order-calendar", add: w["strip-date"], value: shelf && today && shelf >= isoDay(today) ? fill(w["strip-by"], { date: fmtDate(fromIsoDay(shelf), today) }) : null },
    { href: "/container-planner", add: w["strip-cases"], value: cases ? fill(w["strip-n"], { n: n0(cases) }) : null },
    { href: "/ship-to", add: w["strip-country"], value: country },
  ];
  return (
    <div>
      <p className="text-[14px] font-semibold">{w["strip"]}</p>
      <ul className="mt-2.5 flex flex-wrap gap-2">
        {items.map((i) => (
          <li key={i.href}>
            <Link
              href={i.href}
              className={clsx(
                "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-colors",
                i.value ? "bg-white text-ink hover:bg-chip" : "border border-ink/20 text-ink-2 hover:border-ink/45 hover:text-ink",
              )}
            >
              <Icon name={i.value ? "check" : "plus"} className={clsx("size-3.5", i.value && "text-brand")} />
              {i.value ?? i.add}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Opens the inquiry with the plan so far in its note. */
export function SendPlanButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => sendPlan()} className={className}>
      {words(DESK_PLAN)["send"]} <Icon name="arrow" />
    </button>
  );
}
