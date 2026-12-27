"use client";

import { deskOn } from "@/lib/content/live";
import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "../Icon";
import { CHECK_PLAN, PLAN_KEY, useKai } from "../assistant/kai";
import { CashChart, Choice, Figures, Mark, Results, Step, StepNav, UNDER_BAR, VerdictTag } from "./parts";
import { SendPlan } from "./SendPlan";
import { MARKET_COUNTRIES } from "@/lib/buyer-desk";
import { COUNTRIES, country as findCountry } from "@/lib/countries";
import {
  addDays,
  defaultPlan,
  fmt,
  LEVELS,
  runPlan,
  seasonName,
  type Level,
  type PlanInput,
} from "@/lib/planner";
import { LINE_LABEL, type ProductLine } from "@/lib/products";
import { SEASON_COOKIE } from "@/lib/season";
import { keptCountry, useOrderPlan } from "@/lib/order-plan-store";
import { useToday } from "@/lib/useToday";
import { fill, nPairs, words } from "@/lib/site-words";
import { PLANNER } from "@/lib/site-words-tools";

/* Each step with its number in the step menu's words (nav-2 to nav-5 belonged to steps since removed). */
const STEPS = [
  ["plan-business", 1],
  ["plan-cash", 6],
  ["plan-notes", 7],
  ["plan-send", 8],
] as const;

const SHIPPED = MARKET_COUNTRIES.flatMap((n) => {
  const c = findCountry(n);
  return c ? [c] : [];
});

/**
 * The business planner: a buyer's season worked out from their answers, step by step, with a live summary beside
 * it. The answers stay in this browser (and in the address, to share); nothing is sent until the buyer sends the
 * plan to the business consultant (the last step, SendPlan) or asks Kai to check it. Rendered once the browser's date is known: the plan depends on today.
 */
export function BusinessPlanner() {
  const today = useToday();
  if (!today) return <div className="min-h-[60vh] rounded-shell border border-line bg-white motion-safe:animate-pulse" aria-label="Loading the planner" />;
  return <Planner today={today} />;
}

function initial(): PlanInput {
  const q = new URLSearchParams(location.search);
  let stored: Partial<PlanInput> = {};
  try {
    stored = JSON.parse(localStorage.getItem(PLAN_KEY) ?? "{}") ?? {};
  } catch {}
  const cookie = document.cookie.match(new RegExp(`(?:^|; )${SEASON_COOKIE.country}=([A-Z]{2})`))?.[1];
  const level = (["new", "growing", "pro"] as Level[]).find((l) => l === (q.get("level") ?? stored.level)) ?? "new";
  const code = findCountry(q.get("country") ?? keptCountry() ?? stored.country ?? cookie ?? "US")?.code ?? "US";
  // only what the page still asks: order and cost figures saved earlier would have no field to change them
  const { firstOrder, lines, budget: saved } = stored;
  const base = { ...defaultPlan(level, code), ...(firstOrder !== undefined && { firstOrder }), ...(lines && { lines }), ...(saved && { budget: saved }) };
  const budget = Number(q.get("budget"));
  if (budget > 0) base.budget = budget;
  if (q.has("first")) base.firstOrder = q.get("first") === "1";
  return base;
}

function Planner({ today }: { today: Date }) {
  const [plan, setPlan] = useState<PlanInput>(initial);
  const set = (patch: Partial<PlanInput>) => setPlan((p) => ({ ...p, ...patch }));
  const p = useMemo(() => runPlan(plan, today), [plan, today]);
  const showKai = useKai((s) => s.show);

  // keep the answers in this browser and in the address, so a reload or a shared link opens the same plan
  useEffect(() => {
    try {
      localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    } catch {}
    const q = new URLSearchParams({
      country: plan.country,
      level: plan.level,
      budget: String(plan.budget),
      first: plan.firstOrder ? "1" : "0",
    });
    history.replaceState(history.state, "", `${location.pathname}?${q}${location.hash}`);
  }, [plan]);

  // the buyer desk's other tools open on the same country, where we have a trade lane to it
  const pickCountry = (code: string) => {
    set({ country: code, target: "" });
    const name = findCountry(code)?.name;
    if (name && MARKET_COUNTRIES.includes(name)) useOrderPlan.getState().setPlan({ country: name });
  };

  const tx = words(PLANNER);
  // Kai reads the plan from this browser and answers from its check (planner/brief.ts)
  const check = () => showKai("plan", CHECK_PLAN);

  const orderBy =
    p.target.verdict === "late"
      ? tx.passed
      : `${fmt.date(p.target.orderBy)}${p.target.daysToOrderBy >= 0 ? ` · ${p.target.daysToOrderBy === 0 ? tx.today : fill(tx.days, { n: p.target.daysToOrderBy })}` : ""}`;

  return (
    <div
      data-plan
      className="grid grid-cols-[minmax(0,1fr)] gap-6 [--pad:clamp(16px,2.2vw,28px)] lg:grid-cols-[minmax(0,1fr)_336px] lg:items-start lg:gap-7"
    >
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5">
        <StepNav steps={STEPS.map(([id, n]) => ({ id, label: tx[`nav-${n}`] }))} />

        {/* beside the steps on a wide screen; under them on a phone, so the four figures that matter come first here */}
        <Figures
          className="grid-cols-2 shadow-soft md:grid-cols-4 lg:hidden print:hidden"
          items={[
            { label: tx["s-by"], value: p.target.verdict === "late" ? tx.passed : fmt.date(p.target.orderBy), bad: p.target.verdict === "late" },
            { label: tx["s-landed"], value: fmt.usd(p.cost.perPair, 2) },
            { label: tx["r-margin"], value: fmt.pct(p.margin.unitMargin), bad: p.margin.unitMargin < 0 },
            { label: tx["s-cash"], value: fmt.usd(p.cash.peak) },
          ]}
        />

        <Step n={1} id="plan-business" title={tx["business"]} sub={tx["business-sub"]}>
          <fieldset>
            <legend className="text-[14px] font-semibold">{tx["q-level"]}</legend>
            <div className="mt-2 grid gap-3 md:grid-cols-3">
              {(Object.keys(LEVELS) as Level[]).map((id) => {
                const on = plan.level === id;
                return (
                  <label
                    key={id}
                    className={clsx(
                      "relative block cursor-pointer rounded-card border p-4 transition-[background-color,border-color,box-shadow] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                      on ? "border-ink bg-tile shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-ink/15 bg-white hover:border-ink/40",
                    )}
                  >
                    <input
                      type="radio"
                      name="plan-level"
                      checked={on}
                      onChange={() => set({ level: id, targetMargin: LEVELS[id].margin, styles: [] })}
                      className="absolute inset-0 cursor-pointer opacity-0"
                    />
                    <span className="flex items-center gap-2.5">
                      <Mark on={on} />
                      <span className="text-[15.5px] leading-snug font-semibold">{tx[`level-${id}`]}</span>
                    </span>
                    <span className="mt-2.5 block text-[13.5px] leading-snug text-ink-2">{tx[`level-${id}-who`]}</span>
                    <span className="mt-2 block text-[13px] leading-snug text-muted">{tx[`level-${id}-promise`]}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-6 grid gap-x-6 gap-y-5 md:grid-cols-2">
            <div>
              <label htmlFor="plan-country" className="block text-[14px] font-semibold">
                {tx["q-country"]}
              </label>
              <select id="plan-country" value={plan.country} onChange={(e) => pickCountry(e.target.value)} className="field mt-1.5 h-[50px]">
                <optgroup label={tx.shipped}>
                  {SHIPPED.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={tx.countries}>
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
              </select>
              <p className="mt-1.5 text-[13px] text-muted">
                {p.timing.market
                  ? fill(tx.sea, { country: p.timing.market.name, days: p.timing.market.transit })
                  : fill(tx["sea-other"], { days: p.timing.lead.transit })}
              </p>
            </div>
            <Choice
              label={tx["q-first"]}
              options={[
                { id: "first", label: tx.first },
                { id: "repeat", label: tx.repeat },
              ]}
              value={[plan.firstOrder ? "first" : "repeat"]}
              onChange={([v]) => set({ firstOrder: v === "first" })}
            />
            <Choice
              label={tx["q-lines"]}
              multi
              options={(["women", "men", "kids"] as ProductLine[]).map((l) => ({ id: l, label: LINE_LABEL[l] }))}
              value={plan.lines}
              onChange={(v) => set({ lines: v, styles: [] })}
            />
          </div>
        </Step>

        <Step n={2} id="plan-cash" title={tx["cash"]} sub={fill(tx["cash-sub"], { n: plan.depositPct })}>
          {/* the three payments, in the order they fall due */}
          <ol className="mb-8 grid gap-y-5 md:grid-cols-3">
            {[
              { when: p.orderDate, what: fill(tx["pay-1"], { n: plan.depositPct }), amount: p.cost.goods * (plan.depositPct / 100) + p.cost.fees },
              { when: p.cash.ships, what: tx["pay-2"], amount: p.cost.goods * (1 - plan.depositPct / 100) + p.cost.freight + p.cost.insurance },
              { when: p.cash.lands, what: tx["pay-3"], amount: p.cost.duty + p.cost.vat },
            ].map(({ when, what, amount }, i) => (
              <li
                key={i}
                className="relative pl-6 before:absolute before:top-[5px] before:left-0 before:z-1 before:size-3 before:rounded-full before:border-2 before:border-ink before:bg-white not-last:after:absolute not-last:after:top-[17px] not-last:after:-bottom-6 not-last:after:left-[5px] not-last:after:w-0.5 not-last:after:bg-ink/15 md:pt-6 md:pr-5 md:pl-0 md:before:top-0 md:not-last:after:top-[5px] md:not-last:after:right-0 md:not-last:after:bottom-auto md:not-last:after:left-3 md:not-last:after:h-0.5 md:not-last:after:w-auto"
              >
                <p className="text-[13px] text-muted tabular-nums">{fmt.date(when)}</p>
                <p className="mt-0.5 text-[19px] leading-tight font-semibold tracking-[-0.01em] tabular-nums">{fmt.usd(amount)}</p>
                <p className="mt-1 text-[14px] leading-snug text-ink-2">{what}</p>
              </li>
            ))}
          </ol>
          <CashChart months={p.cash.months} peak={p.cash.peak} />
          <Results>
            <p className="text-[15px] text-ink-2">
              {tx.peak} <strong className="text-ink tabular-nums">{fmt.usd(p.cash.peak)}</strong>.{" "}
              {p.cash.payback ? (
                <>
                  {fill(tx.payback, { date: p.cash.payback.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) })}
                </>
              ) : (
                tx["no-payback"]
              )}
              {p.cash.peak > plan.budget * 1.05 && <strong className="text-danger"> {fill(tx.above, { budget: fmt.usd(plan.budget) })}</strong>}
            </p>
          </Results>
        </Step>

        <Step n={3} id="plan-notes" title={tx["notes"]} sub={fill(tx["notes-sub"], { stage: tx[`level-${plan.level}`].toLowerCase() })}>
          <div className="-my-6 divide-y divide-line">
            {p.notes.map((n) => (
              <article key={n.desk} className="grid gap-x-8 gap-y-3 py-6 md:grid-cols-[176px_minmax(0,1fr)] print:break-inside-avoid">
                <header>
                  <h3 className="text-[15.5px] leading-snug font-semibold">{n.desk}</h3>
                  <p className="mt-0.5 text-[13px] leading-snug text-muted">{n.who}</p>
                </header>
                <ul className="grid max-w-[70ch] gap-2.5 text-[14.5px] leading-relaxed text-ink-2">
                  {n.points.map((pt) => (
                    <li key={pt} className="relative pl-4 before:absolute before:top-[10px] before:left-0 before:size-1 before:rounded-full before:bg-ink/50">
                      {pt}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Step>
        <div className="print:hidden">
          <Step n={4} id="plan-send" title={tx.brief} sub={tx["brief-sub"]}>
            <SendPlan plan={p} onCheck={check} />
          </Step>
        </div>
        <p className="max-w-[80ch] px-1 text-[13px] leading-relaxed text-ink-2 max-lg:order-1">{tx.foot}</p>
      </div>

      <aside
        id="plan-summary"
        aria-label={tx.plan}
        className={clsx(
          "scroll-mt-28 overflow-clip rounded-shell border border-line bg-white shadow-soft lg:sticky lg:top-[84px] lg:flex lg:max-h-[calc(100dvh-100px)] lg:flex-col print:order-first print:break-inside-avoid print:static print:max-h-none print:shadow-none",
          UNDER_BAR,
        )}
      >
        <header className="shrink-0 bg-ink px-6 py-5 text-white print:border-b print:border-line print:bg-white print:text-ink">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-[13.5px] font-medium text-white/70 print:text-muted">{tx.plan}</h2>
            <VerdictTag v={p.target.verdict} className="rounded-md bg-white px-2 py-0.5" />
          </div>
          <p className="mt-1 font-headline text-[26px] leading-tight font-semibold">
            {seasonName(p.target.season)} {p.target.start.getFullYear()}
          </p>
          <p className="mt-0.5 text-[14px] text-white/75 print:text-ink-2">
            {p.timing.country?.name} · {tx[`level-${plan.level}`]}
          </p>
        </header>

        <div className="min-h-0 [scrollbar-width:thin] lg:overflow-y-auto print:overflow-visible">
          <dl className="grid grid-cols-2 divide-x divide-line border-b border-line">
            {[
              [tx["s-landed"], fmt.usd(p.cost.perPair, 2)],
              [tx["s-cash"], fmt.usd(p.cash.peak)],
            ].map(([k, v]) => (
              <div key={k} className="px-6 py-4 last:pl-5">
                <dt className="text-[13px] text-muted">{k}</dt>
                <dd className="mt-0.5 text-[23px] leading-tight font-semibold tracking-[-0.02em] tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <dl className="divide-y divide-line px-6 py-1.5 text-[14px]">
            {[
              [tx["s-by"], orderBy],
              [tx["s-shelf"], fmt.date(p.target.verdict === "on-time" ? addDays(p.target.start, -14) : p.target.arrival)],
              [tx["s-styles"], `${p.picks.length} · ${nPairs(p.pairs)}`],
              [tx["s-sell"], fill(tx["s-sell-value"], { price: fmt.usd(p.price, 2), pct: fmt.pct(p.margin.unitMargin) })],
              [tx["r-even"], fill(tx["r-even-value"], { pct: fmt.pct(p.margin.breakEven) })],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3 py-2.5">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          {p.checks.length > 0 && (
            <ul className="mx-6 mb-4 grid gap-1 rounded-lg bg-[#fbf3e2] px-3.5 py-2.5 text-[13.5px] leading-snug text-[#74490a]">
              {p.checks.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid shrink-0 gap-2 border-t border-line px-6 pt-4 pb-3 print:hidden">
          <a href="#plan-send" className="btn btn-dark px-4">
            {tx.send} <Icon name="arrow" />
          </a>
          <button type="button" onClick={() => window.print()} className="btn btn-line">
            {tx.print}
          </button>
          {deskOn("plan") && (
            <button
              type="button"
              onClick={check}
              className="inline-flex min-h-11 items-center justify-center gap-2 text-[14px] font-semibold text-ink-2 hover:text-ink hover:underline"
            >
              <Icon name="chat" className="size-4" /> {tx.talk}
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
