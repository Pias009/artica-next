"use client";

import clsx from "clsx";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import { Icon } from "../Icon";
import { ArrowLink } from "../ui/SectionHead";
import { useCasesField } from "./useCasesField";
import { backPlan, fmtDate, load, MARKET_COUNTRIES, marketOf } from "@/lib/buyer-desk";
import { pageCopy } from "@/lib/content/live";
import { clampCases, fromIsoDay, isoDay, loadVerdict, n0 } from "@/lib/order-plan";
import { sendPlan, useListCases, useOrderPlan, usePlanCountry } from "@/lib/order-plan-store";
import { DESK_PLAN, fill, words } from "@/lib/site-words";
import { useToday } from "@/lib/useToday";

/**
 * The order plan on the buyer desk: three questions, each answered on the spot, that become one inquiry. The answers
 * are shared with the order calendar, the container planner and the shipping tool, which open already filled in.
 */
export function OrderPlan() {
  const uid = useId();
  const today = useToday();
  const w = words(DESK_PLAN);
  const { shelf, cases: ownCases, setPlan } = useOrderPlan();
  const listCases = useListCases();
  const country = usePlanCountry();
  const cases = ownCases ?? (listCases ? clampCases(listCases) : null);
  const casesField = useCasesField(cases, (n) => setPlan({ cases: n }));

  const shelfOk = !!shelf && !!today && shelf >= isoDay(today);
  const steps = shelfOk ? backPlan(fromIsoDay(shelf)) : [];
  const day = (key: string) => steps.find((m) => m.key === key)?.date;
  const order = day("order");
  const samples = day("samples");
  const market = country ? marketOf(country) : undefined;
  // the port and transit time are worded in Admin → Pages → Ships to your country
  const lane = (k: "port" | "transit") => market && (pageCopy("/ship-to", `picker.${market.id}-${k}`) ?? market[k]);

  const done = [shelfOk, !!cases, !!country].filter(Boolean).length;

  return (
    <div data-deco="card" className="rounded-shell bg-tile p-[clamp(20px,2.6vw,36px)]">
      <ol className="grid divide-y divide-line lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        <Question
          n={1}
          done={shelfOk}
          id={`${uid}-shelf`}
          label={w["date-ask"]}
          field={
            <input
              id={`${uid}-shelf`}
              type="date"
              value={shelf ?? ""}
              min={today ? isoDay(today) : undefined}
              onChange={(e) => setPlan({ shelf: e.target.value || null })}
              aria-describedby={`${uid}-shelf-out`}
              className="field h-[50px] tabular-nums"
            />
          }
          out={`${uid}-shelf-out`}
          big={order && today && (order < today ? w["date-late"] : fill(w["date-order"], { date: fmtDate(order, today) }))}
          small={
            order && samples && today
              ? order < today
                ? w["date-late-sub"]
                : samples < today
                  ? w["date-no-samples"]
                  : fill(w["date-samples"], { date: fmtDate(samples, today) })
              : w["date-empty"]
          }
          href="/order-calendar"
          link={w["date-link"]}
        />
        <Question
          n={2}
          done={!!cases}
          id={`${uid}-cases`}
          label={w["cases-ask"]}
          field={<input id={`${uid}-cases`} {...casesField} placeholder={w["cases-ph"]} aria-describedby={`${uid}-cases-out`} className="field h-[50px] tabular-nums" />}
          out={`${uid}-cases-out`}
          big={cases && fill(w["cases-pairs"], { n: n0(load(cases).pairs) })}
          small={cases ? loadVerdict(cases) : w["cases-empty"]}
          href="/container-planner"
          link={w["cases-link"]}
        />
        <Question
          n={3}
          done={!!country}
          id={`${uid}-country`}
          label={w["country-ask"]}
          field={
            <select
              id={`${uid}-country`}
              value={country ?? ""}
              onChange={(e) => setPlan({ country: e.target.value })}
              aria-describedby={`${uid}-country-out`}
              className="field h-[50px]"
            >
              {!country && <option value="">{w["country-none"]}</option>}
              {MARKET_COUNTRIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          }
          out={`${uid}-country-out`}
          big={market && fill(w["country-terms"], { terms: market.terms.join(", ") })}
          small={market ? `${lane("port")} · ${lane("transit")}` : w["country-empty"]}
          href="/ship-to"
          link={w["country-link"]}
        />
      </ol>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line pt-6 lg:mt-8">
        <p aria-live="polite" className="text-[14px] text-ink-2">
          {done === 3 ? w["ready"] : fill(w["progress"], { n: done })}
        </p>
        <button type="button" onClick={() => sendPlan({ cases, country })} className="btn btn-dark max-sm:w-full">
          {w["send"]} <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}

/** One question: its field, what the answer means for the order, and the tool with the detail. */
function Question({
  n,
  done,
  id,
  label,
  field,
  out,
  big,
  small,
  href,
  link,
}: {
  n: number;
  done: boolean;
  id: string;
  label: string;
  field: ReactNode;
  out: string;
  big?: ReactNode;
  small?: ReactNode;
  href: string;
  link: string;
}) {
  return (
    <li className="py-6 first:pt-0 last:pb-0 lg:px-7 lg:py-0 lg:first:pl-0 lg:last:pr-0">
      <div className="flex items-center gap-3">
        {/* keyed, so the tick is drawn fresh: with reduced motion Chromium can keep the old, dark icon colour */}
        <span
          key={String(done)}
          aria-hidden="true"
          className={clsx("grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold tabular-nums", done ? "bg-ink text-white" : "bg-white text-ink-2")}
        >
          {done ? <Icon name="check" className="size-3.5" /> : n}
        </span>
        <label htmlFor={id} className="text-[16px] leading-snug font-semibold">
          {label}
        </label>
      </div>
      <div className="mt-4">{field}</div>
      <div id={out} className="mt-3">
        {big && <p className="mt-4 font-headline text-[20px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">{big}</p>}
        <p className={clsx("text-[14px] leading-snug text-ink-2", !!big && "mt-1.5")}>{small}</p>
      </div>
      {/* the detail is worth a click once there is an answer to look at; the tool cards below cover it until then */}
      {done && (
        <Link href={href} className="mt-1 -mb-2 inline-block">
          <ArrowLink>{link}</ArrowLink>
        </Link>
      )}
    </li>
  );
}
