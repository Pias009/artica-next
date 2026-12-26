"use client";

import clsx from "clsx";
import Link from "next/link";
import { useId } from "react";
import { Icon } from "../Icon";
import { TxtCatalog } from "../ui/Txt";
import { useSectionData } from "../ui/SectionData";
import { useCasesField } from "./useCasesField";
import { CONTAINERS, LCL_MAX_CASES, load } from "@/lib/buyer-desk";
import { MOQ_CASES, PACK, STEP_CASES } from "@/lib/products";
import { clampCases, loadVerdict, MAX_CASES, n0 } from "@/lib/order-plan";
import { sendPlan, useListCases, useOrderPlan } from "@/lib/order-plan-store";
import { CONTAINER, DESK_PLAN, fill, words } from "@/lib/site-words";

const DEFAULT_CASES = MOQ_CASES * 4;

/** The planner's fixed words; editable in Admin → Pages → Container planner ("planner"). Sentences with figures are worked out. */
const PLANNER_WORDS: [k: string, label: string, text: string][] = [
  ["cases", "Cases field label", "Cases in your order"],
  ["each", "After the case size", "pairs each"],
  ["use-list", "Button: use the inquiry list", "Use my inquiry list"],
  ["pairs", "Figure: pairs", "Pairs"],
  ["pallets", "Figure: pallets", "Pallets"],
  ["volume", "Figure: volume", "Volume"],
  ["weight", "Figure: weight", "Gross weight"],
  ["full", "When a container is full", "A full container: the lowest freight cost per pair."],
  ["best", "Tag on the best container", "Best fit"],
  ["send", "Button", "Send this plan with an inquiry"],
  ["note", "Small print", "Indicative loads; your quote confirms the exact fit."],
];
const PLANNER_DEFAULT = Object.fromEntries(PLANNER_WORDS.map(([k, , t]) => [k, t]));

/** Cases to pairs, pallets, volume and the container that fits, starting from the buyer's inquiry list. */
export function ContainerPlanner() {
  const uid = useId();
  const listCases = useListCases();
  // the cases are the order plan's, shared with the buyer desk; until the buyer sets them, their inquiry list's
  const picked = useOrderPlan((s) => s.cases);
  const setPlan = useOrderPlan((s) => s.setPlan);
  const { text } = useSectionData();
  const w = (k: string) => text(k, PLANNER_DEFAULT[k]);

  const cases = picked ?? (listCases ? clampCases(listCases) : DEFAULT_CASES);
  const field = useCasesField(cases, (n) => setPlan({ cases: n }));
  const l = load(cases);
  const room = l.count * l.container.cases - cases;
  const verdict = loadVerdict(cases);

  return (
    <div data-deco="card" className="grid gap-8 rounded-shell bg-tile p-[clamp(20px,4vw,48px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-14">
      <TxtCatalog items={PLANNER_WORDS} />
      <div>
        <label htmlFor={`${uid}-cases`} className="text-[15px] font-semibold">
          {w("cases")} <span className="font-normal text-muted">· {PACK} {w("each")}</span>
        </label>
        <div className="mt-3 flex items-center gap-3">
          <input
            id={`${uid}-cases`}
            {...field}
            aria-describedby={`${uid}-range`}
            className="field w-32 tabular-nums"
          />
          <span className="text-[15px] text-ink-2 tabular-nums">{fill(words(CONTAINER).pairs, { n: n0(l.pairs) })}</span>
        </div>
        <p id={`${uid}-range`} className="mt-2 text-[13px] text-muted tabular-nums">
          {fill(words(CONTAINER).range, { min: MOQ_CASES, max: n0(MAX_CASES), step: STEP_CASES })}
        </p>
        <input
          type="range"
          aria-label={w("cases")}
          min={MOQ_CASES}
          max={MAX_CASES}
          step={STEP_CASES}
          value={cases}
          onChange={(e) => setPlan({ cases: Number(e.target.value) })}
          className="mt-4 h-11 w-full cursor-pointer accent-ink"
        />
        {listCases > 0 && (
          <button
            type="button"
            onClick={() => setPlan({ cases: null })}
            className="mt-1 inline-flex min-h-11 items-center text-[14px] font-semibold text-brand hover:underline"
          >
            {w("use-list")} {fill(words(CONTAINER).list, { n: n0(listCases) })}
          </button>
        )}

        <dl className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
          {[
            [w("pairs"), n0(l.pairs)],
            [w("pallets"), n0(l.pallets)],
            [w("volume"), `${l.cbm.toFixed(1)} m³`],
            [w("weight"), `${n0(l.kg)} kg`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-ph bg-white px-4 py-3">
              <dt className="text-[13px] text-muted">{k}</dt>
              <dd className="mt-0.5 text-[18px] font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div>
        <p aria-live="polite" className="font-headline text-[clamp(22px,2.4vw,30px)] leading-tight font-semibold tracking-[-0.02em]">
          {verdict}
        </p>
        <p className="mt-2 text-[14px] text-ink-2">
          {l.lcl
            ? fill(words(CONTAINER).shared, { n: LCL_MAX_CASES })
            : room > 0
              ? fill(words(CONTAINER).room, { cases: n0(room), pairs: n0(room * PACK) })
              : w("full")}
        </p>

        <ul className="mt-7 grid gap-4">
          {CONTAINERS.map((c) => {
            const share = Math.min(1, cases / c.cases);
            const best = !l.lcl && c.id === l.container.id;
            return (
              <li key={c.id}>
                <div className="flex items-baseline justify-between gap-3 text-[14px]">
                  <span className={clsx(best ? "font-semibold" : "text-ink-2")}>
                    {c.name} {best && <span className="ml-1 text-[12px] font-semibold text-brand">{w("best")}</span>}
                  </span>
                  <span className="text-muted tabular-nums">
                    {cases > c.cases ? fill(words(CONTAINER).needed, { n: Math.ceil(cases / c.cases) }) : fill(words(CONTAINER).full, { pct: Math.round(share * 100), n: n0(c.cases) })}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white" aria-hidden="true">
                  <div
                    className={clsx("h-full origin-left rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none", best ? "bg-ink" : "bg-ink/25")}
                    style={{ transform: `scaleX(${share})` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/ship-to" onClick={() => setPlan({ cases })} className="btn btn-dark">
            {words(DESK_PLAN)["next-ship"]} <Icon name="arrow" />
          </Link>
          <button type="button" onClick={() => sendPlan({ cases })} className="btn btn-line">
            {w("send")}
          </button>
        </div>
        <p className="mt-3 text-[13px] text-muted">{w("note")}</p>
      </div>
    </div>
  );
}
