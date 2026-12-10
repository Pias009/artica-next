"use client";

import clsx from "clsx";
import { useId, useState } from "react";
import { Icon } from "../Icon";
import { TxtCatalog } from "../ui/Txt";
import { useSectionData } from "../ui/SectionData";
import { CONTAINERS, LCL_MAX_CASES, load } from "@/lib/buyer-desk";
import { MOQ_CASES, PACK, STEP_CASES } from "@/lib/products";
import { useInquiry, useUI } from "@/lib/store";
import { CONTAINER, fill, words } from "@/lib/site-words";

const MAX_CASES = 1800;
const DEFAULT_CASES = MOQ_CASES * 4;
const clamp = (n: number) => Math.min(MAX_CASES, Math.max(MOQ_CASES, Math.round(n / STEP_CASES) * STEP_CASES));
const n0 = (n: number) => Math.round(n).toLocaleString("en-US");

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
  const listCases = useInquiry((s) => s.lines.reduce((a, l) => a + l.cases, 0));
  const openDrawer = useUI((s) => s.openDrawer);
  const [picked, setPicked] = useState<number | null>(null);
  // what's being typed: kept as-is until blur or Enter, so "300" isn't clamped to 25 at its first digit
  const [draft, setDraft] = useState<string | null>(null);
  const { text } = useSectionData();
  const w = (k: string) => text(k, PLANNER_DEFAULT[k]);

  const cases = picked ?? (listCases ? clamp(listCases) : DEFAULT_CASES);
  const commit = () => {
    if (draft !== null) setPicked(draft.trim() ? clamp(Number(draft)) : null);
    setDraft(null);
  };
  const l = load(cases);
  const room = l.count * l.container.cases - cases;
  const verdict = l.lcl
    ? `Ships in a shared container (LCL), about ${l.cbm.toFixed(1)} m³.`
    : l.count > 1
      ? `${l.count} × ${l.container.name}s, the last ${Math.round(l.fill * 100)}% full.`
      : `One ${l.container.name}, ${Math.round(l.fill * 100)}% full.`;

  const send = () =>
    openDrawer(undefined, undefined, `Container plan: ${n0(cases)} cases (${n0(l.pairs)} pairs), ${l.pallets} pallets, ${l.cbm.toFixed(1)} m³. ${verdict}`);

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
            type="number"
            inputMode="numeric"
            min={MOQ_CASES}
            max={MAX_CASES}
            step={STEP_CASES}
            value={draft ?? cases}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && commit()}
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
          onChange={(e) => {
            setDraft(null);
            setPicked(Number(e.target.value));
          }}
          className="mt-4 h-11 w-full cursor-pointer accent-ink"
        />
        {listCases > 0 && (
          <button
            type="button"
            onClick={() => {
              setDraft(null);
              setPicked(null);
            }}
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

        <button type="button" onClick={send} className="btn btn-dark mt-8">
          {w("send")} <Icon name="arrow" />
        </button>
        <p className="mt-3 text-[13px] text-muted">{w("note")}</p>
      </div>
    </div>
  );
}
