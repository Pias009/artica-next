"use client";

import { deskOn } from "@/lib/content/live";
import clsx from "clsx";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "../Icon";
import { CHECK_PLAN, PLAN_KEY, useKai } from "../assistant/kai";
import { CashChart, Choice, Figures, Mark, NumberField, Results, Step, StepNav, Timeline, UNDER_BAR, VerdictTag } from "./parts";
import { SendPlan } from "./SendPlan";
import { MARKET_COUNTRIES } from "@/lib/buyer-desk";
import { COUNTRIES, country as findCountry } from "@/lib/countries";
import {
  addDays,
  defaultPlan,
  EXAMPLE,
  fmt,
  LEVELS,
  ROLE_LABEL,
  runPlan,
  seasonName,
  stylesFor,
  windowKey,
  type Level,
  type PlanInput,
} from "@/lib/planner";
import { CASE_PACK, LINE_LABEL, MOQ_CASES, PACK, PRIVATE_LABEL_MIN, STEP_CASES, TIERS, type ProductLine } from "@/lib/products";
import { SEASON_COOKIE } from "@/lib/season";
import { keptCountry, useOrderPlan } from "@/lib/order-plan-store";
import { useToday } from "@/lib/useToday";
import { fill, nCases, nPairs, words } from "@/lib/site-words";
import { PLANNER } from "@/lib/site-words-tools";
import { Thumb } from "@/components/Thumb";

const STEPS = ["plan-business", "plan-timing", "plan-order", "plan-costs", "plan-margin", "plan-cash", "plan-notes", "plan-send"];

/* What makes up a landed pair, in the order it's paid, with its colour in the cost bar. */
const COSTS = [
  ["goods", "bg-ink"],
  ["freight", "bg-brand"],
  ["duty", "bg-[#c98a1b]"],
  ["insurance", "bg-ink/45"],
  ["fees", "bg-ink/20"],
] as const;

/* The order's lines from a tablet up: picture, style, cases, pairs, value, remove. */
const ORDER_COLS = "md:grid-cols-[56px_minmax(0,1fr)_156px_56px_84px_44px]";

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
  const base = { ...defaultPlan(level, code), ...stored, level, country: code };
  const budget = Number(q.get("budget"));
  if (budget > 0) base.budget = budget;
  if (q.has("first")) base.firstOrder = q.get("first") === "1";
  // styles are re-suggested when the link sets the budget
  if (q.has("budget") || q.has("level")) base.styles = [];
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
  const target = windowKey(p.target);
  const recommended = p.timing.now ? windowKey(p.timing.now) : undefined;
  const lines = p.picks.map((x) => ({ id: x.id, cases: x.cases }));
  const editLines = (next: { id: string; cases: number }[]) => set({ styles: next.length ? next : lines.slice(0, 1) });
  const more = stylesFor(p.target.season, plan.lines, 24).filter((s) => !p.picks.some((x) => x.id === s.id));
  const usedLines = [...new Set(p.picks.map((x) => x.product.line))] as ProductLine[];
  const freightKey = p.shipment.lcl ? "lcl" : p.shipment.container.id;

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
        <StepNav steps={STEPS.map((id, i) => ({ id, label: tx[`nav-${i + 1}`] }))} />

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

        <Step n={2} id="plan-timing" title={tx["timing"]} sub={tx["timing-sub"]}>
          <p className="mb-4 text-[15px]">
            {tx.lead} <strong className="tabular-nums">{fill(tx.days, { n: p.timing.leadDays })}</strong>
            <span className="text-ink-2">
              {" "}
              {fill(tx["lead-parts"], { bulk: p.timing.lead.bulk, sea: p.timing.lead.transit, prep: p.timing.lead.prep })}
              {plan.firstOrder && ` ${fill(tx["lead-samples"], { n: p.timing.lead.samples + p.timing.lead.review })}`}
            </span>
          </p>
          <Timeline
            windows={p.timing.windows}
            today={today}
            arrival={addDays(today, p.timing.leadDays)}
            target={target}
            recommended={recommended}
            onPick={(key) => set({ target: key, styles: [] })}
          />
          <Results>
            <p className="text-[15px] text-ink-2">
              {p.target.verdict === "late" ? (
                <>
                  <strong className="text-danger">{tx.late}</strong> {fill(tx["late-text"], { date: fmt.date(p.target.arrival) })}
                </>
              ) : (
                <>
                  {fill(tx["for"], {
                    season: seasonName(p.target.season).toLowerCase(),
                    from: fmt.date(p.target.start),
                    to: fmt.date(p.target.end),
                  })}{" "}
                  <strong className="text-ink">{fill(tx["order-by"], { date: fmt.date(p.target.orderBy) })}</strong>
                  {p.target.daysToOrderBy >= 0 && ` (${p.target.daysToOrderBy === 0 ? tx.today : fill(tx.days, { n: p.target.daysToOrderBy })})`}.
                </>
              )}
            </p>
          </Results>
        </Step>

        <Step n={3} id="plan-order" title={tx["order"]} sub={fill(tx["order-sub"], { moq: MOQ_CASES, pack: PACK, step: STEP_CASES })}>
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
            <NumberField
              label={tx["budget"]}
              prefix="$"
              value={plan.budget}
              min={1000}
              max={10_000_000}
              step={500}
              onChange={(n) => set({ budget: n, styles: [] })}
              hint={tx["budget-hint"]}
            />
            <NumberField
              label={tx["fob"]}
              prefix="$"
              value={plan.fob}
              min={1}
              max={500}
              step={0.5}
              onChange={(n) => set({ fob: n })}
              hint={plan.fob === EXAMPLE.fob ? tx["fob-example"] : tx["fob-own"]}
            />
          </div>

          <div className="mt-6 overflow-clip rounded-card border border-line">
            <div aria-hidden="true" className={clsx("hidden gap-x-3 border-b border-line bg-tile px-4 py-2 text-[13px] font-medium text-muted md:grid", ORDER_COLS)}>
              <span className="col-span-2">{tx["o-style"]}</span>
              <span className="text-center">{tx["o-cases"]}</span>
              <span className="text-right">{tx["o-pairs"]}</span>
              <span className="text-right">{tx["o-value"]}</span>
            </div>
            <ul className="divide-y divide-line">
              {p.picks.map((x, i) => (
                <li key={x.id} className={clsx("grid grid-cols-[56px_minmax(0,1fr)_44px] items-center gap-x-3 gap-y-2 px-4 py-3", ORDER_COLS)}>
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-tile">
                    <Thumb src={x.product.outer.src} alt="" px={56} className="object-contain p-1" />
                  </div>
                  <div className="min-w-0">
                    <Link href={`/products/${x.product.slug}`} className="text-[15px] leading-snug font-semibold hover:underline">
                      {x.product.name}
                    </Link>
                    <p className="text-[13px] leading-snug text-muted">
                      {LINE_LABEL[x.product.line]} · {x.category}
                    </p>
                    <p className="text-[13px] leading-snug text-ink-2">
                      {ROLE_LABEL[x.role]}
                      {x.product.badge && ` · ${x.product.badge}`}
                      {x.pairs >= TIERS[2].pairs ? ` · ${tx.tier}` : x.pairs >= PRIVATE_LABEL_MIN ? ` · ${tx.label}` : null}
                    </p>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-ink/15 bg-white max-md:order-1 max-md:col-span-2 max-md:w-[156px]">
                    <button
                      type="button"
                      aria-label={`${STEP_CASES} fewer cases of ${x.product.name}`}
                      disabled={x.cases <= MOQ_CASES}
                      onClick={() => editLines(lines.map((l, j) => (j === i ? { ...l, cases: l.cases - STEP_CASES } : l)))}
                      className="grid size-11 place-items-center rounded-xl text-ink hover:bg-chip disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
                    >
                      <Icon name="minus" className="size-4" />
                    </button>
                    <span className="text-center text-[15px] font-semibold whitespace-nowrap tabular-nums" aria-live="polite">
                      <span className="md:sr-only">{nCases(x.cases)}</span>
                      <span aria-hidden="true" className="max-md:hidden">
                        {x.cases}
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={`${STEP_CASES} more cases of ${x.product.name}`}
                      onClick={() => editLines(lines.map((l, j) => (j === i ? { ...l, cases: l.cases + STEP_CASES } : l)))}
                      className="grid size-11 place-items-center rounded-xl text-ink hover:bg-chip"
                    >
                      <Icon name="plus" className="size-4" />
                    </button>
                  </div>
                  <p className="text-right text-[14.5px] tabular-nums max-md:hidden">
                    <span className="sr-only">{nPairs(x.pairs)}</span>
                    <span aria-hidden="true">{x.pairs.toLocaleString("en-US")}</span>
                  </p>
                  <p className="text-right text-[14.5px] font-semibold tabular-nums max-md:hidden">{fmt.usd(x.pairs * plan.fob)}</p>
                  <button
                    type="button"
                    aria-label={`Remove ${x.product.name}`}
                    disabled={p.picks.length <= 1}
                    onClick={() => editLines(lines.filter((_, j) => j !== i))}
                    className="grid size-11 place-items-center rounded-xl text-muted hover:bg-chip hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
                  >
                    <Icon name="close" className="size-4" />
                  </button>
                  <p className="order-2 text-right text-[13px] leading-snug text-ink-2 tabular-nums max-md:-ml-16 md:hidden">
                    {nPairs(x.pairs)}
                    <span className="block text-[14.5px] font-semibold text-ink">{fmt.usd(x.pairs * plan.fob)}</span>
                  </p>
                </li>
              ))}
            </ul>
            <div className={clsx("flex flex-wrap items-baseline justify-between gap-x-3 border-t border-line bg-tile px-4 py-3 text-[14.5px] font-semibold tabular-nums md:grid", ORDER_COLS)}>
              <span className="md:col-span-2">{tx["order-total"]}</span>
              <span className="md:text-center">{nCases(p.cases)}</span>
              <span className="md:text-right">
                <span className="md:sr-only">{nPairs(p.pairs)}</span>
                <span aria-hidden="true" className="max-md:hidden">
                  {p.pairs.toLocaleString("en-US")}
                </span>
              </span>
              <span className="md:text-right">{fmt.usd(p.cost.goods)}</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {more.length > 0 && (
              <select
                aria-label="Add a style"
                value=""
                onChange={(e) => e.target.value && editLines([...lines, { id: e.target.value, cases: MOQ_CASES }])}
                className="field h-11 w-auto py-0 pr-9"
              >
                <option value="">{fill(tx.add, { season: seasonName(p.target.season).toLowerCase() })}</option>
                {more.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {LINE_LABEL[s.line]}
                    {s.badge ? ` · ${s.badge}` : ""}
                  </option>
                ))}
              </select>
            )}
            {plan.styles.length > 0 && (
              <button type="button" onClick={() => set({ styles: [] })} className="btn btn-ghost h-11 px-4 text-[14px]">
                {tx.back}
              </button>
            )}
          </div>

          <Results>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <p className="text-[14px] text-ink-2">{tx.ships}</p>
              <p className="text-[15.5px] font-semibold tabular-nums">
                {p.shipment.lcl
                  ? `${tx.lcl}, ${p.shipment.cbm.toFixed(1)} m³`
                  : `${p.shipment.count > 1 ? `${p.shipment.count} × ` : ""}${p.shipment.container.name}, ${fill(tx.full, { n: Math.round(p.shipment.fill * 100) })}`}
              </p>
            </div>
            {!p.shipment.lcl && (
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                <div className="h-full bg-ink" style={{ width: `${Math.round(p.shipment.fill * 100)}%` }} />
              </div>
            )}
            {usedLines.length > 0 && (
              <p className="mt-3 border-t border-line pt-3 text-[13px] leading-relaxed text-muted">
                {fill(tx.sizes, { pack: PACK })}{" "}
                {usedLines.map((l, i) => (
                  <span key={l}>
                    {i > 0 && " · "}
                    {LINE_LABEL[l]} {CASE_PACK[l].map(([s, n]) => `${s}×${n}`).join(" ")}
                  </span>
                ))}
                . {tx.custom}
              </p>
            )}
          </Results>
        </Step>

        <Step n={4} id="plan-costs" title={tx["costs"]} sub={tx["costs-sub"]}>
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 md:grid-cols-3">
            <NumberField
              label={p.shipment.lcl ? tx["f-lcl"] : fill(tx["f-box"], { container: p.shipment.container.name })}
              prefix="$"
              value={freightKey === "lcl" ? plan.freight.lclPerCbm : plan.freight.container[freightKey]}
              min={0}
              max={50_000}
              step={freightKey === "lcl" ? 5 : 100}
              onChange={(n) =>
                set({
                  freight:
                    freightKey === "lcl"
                      ? { ...plan.freight, lclPerCbm: n }
                      : {
                          ...plan.freight,
                          container: {
                            ...plan.freight.container,
                            [freightKey]: n,
                          },
                        },
                })
              }
              hint={tx["f-hint"]}
            />
            <NumberField
              label={tx["duty"]}
              suffix="%"
              value={plan.dutyPct}
              min={0}
              max={100}
              step={0.5}
              onChange={(n) => set({ dutyPct: n })}
              hint={tx["duty-hint"]}
            />
            <NumberField
              label={tx["vat"]}
              suffix="%"
              value={plan.vatPct}
              min={0}
              max={40}
              step={0.5}
              onChange={(n) => set({ vatPct: n })}
              hint={tx["vat-hint"]}
            />
            <NumberField
              label={tx["insurance"]}
              suffix="%"
              value={plan.insurancePct}
              min={0}
              max={5}
              step={0.1}
              onChange={(n) => set({ insurancePct: n })}
              hint={tx["insurance-hint"]}
            />
            <NumberField
              label={tx["fees"]}
              prefix="$"
              value={plan.fees}
              min={0}
              max={100_000}
              step={50}
              onChange={(n) => set({ fees: n })}
              hint={tx["fees-hint"]}
            />
          </div>

          <Results>
            <div className="grid gap-x-10 gap-y-5 md:grid-cols-[200px_minmax(0,1fr)]">
              <div>
                <p className="text-[14px] text-ink-2">{tx.landed}</p>
                <p className="mt-1.5 text-[clamp(34px,3.4vw,42px)] leading-none font-semibold tracking-[-0.025em] tabular-nums">{fmt.usd(p.cost.perPair, 2)}</p>
              </div>
              <div className="min-w-0">
                <div className="flex h-3 gap-0.5 overflow-hidden rounded-[4px]" aria-hidden="true">
                  {COSTS.map(([k, dot]) => p.cost.share[k] > 0 && <span key={k} className={dot} style={{ width: `${p.cost.share[k] * 100}%` }} />)}
                </div>
                <table className="mt-3 w-full text-right text-[14px] tabular-nums [&_td]:py-2 [&_td]:pl-3 [&_th]:py-2 [&_tr>:first-child]:text-left">
                  <thead className="text-[13px] text-muted [&_th]:font-medium">
                    <tr>
                      <th scope="col">{tx["c-item"]}</th>
                      <th scope="col">{tx["c-pair"]}</th>
                      <th scope="col">{tx["c-amount"]}</th>
                      <th scope="col" className="max-sm:hidden">
                        {tx["c-share"]}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COSTS.map(([k, dot]) => (
                      <tr key={k} className="border-t border-line">
                        <th scope="row" className="font-normal">
                          <span aria-hidden="true" className={clsx("mr-2.5 inline-block size-2.5 rounded-[3px]", dot)} />
                          {tx[`c-${k}`]}
                        </th>
                        <td>{fmt.usd(p.cost[k] / Math.max(1, p.pairs), 2)}</td>
                        <td>{fmt.usd(p.cost[k])}</td>
                        <td className="text-muted max-sm:hidden">{p.cost.share[k] > 0 && p.cost.share[k] < 0.01 ? "<1%" : fmt.pct(p.cost.share[k])}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-ink/60 font-semibold">
                      <th scope="row" className="font-semibold">
                        {tx.total}
                      </th>
                      <td>{fmt.usd(p.cost.perPair, 2)}</td>
                      <td>{fmt.usd(p.cost.total)}</td>
                      <td className="max-sm:hidden" />
                    </tr>
                    {p.cost.vat > 0 && (
                      <tr className="border-t border-line text-ink-2">
                        <th scope="row" className="font-normal">
                          {tx["vat-back"]}
                        </th>
                        <td />
                        <td>{fmt.usd(p.cost.vat)}</td>
                        <td className="max-sm:hidden" />
                      </tr>
                    )}
                  </tfoot>
                </table>
              </div>
            </div>
          </Results>
        </Step>

        <Step n={5} id="plan-margin" title={tx["margin"]} sub={tx["margin-sub"]}>
          <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2 md:grid-cols-4">
            <NumberField
              label={tx["price"]}
              prefix="$"
              value={plan.price}
              placeholder={p.price.toFixed(2)}
              min={0}
              max={5000}
              step={1}
              onChange={(n) => set({ price: n })}
              hint={plan.price ? tx["price-own"] : fill(tx["price-hint"], { n: Math.round(plan.targetMargin * 100) })}
            />
            <NumberField
              label={tx["aim"]}
              suffix="%"
              value={Math.round(plan.targetMargin * 100)}
              min={5}
              max={90}
              step={1}
              onChange={(n) => set({ targetMargin: n / 100 })}
              hint={plan.level === "pro" ? tx["aim-pro"] : tx["aim-shop"]}
            />
            <NumberField
              label={tx["sold"]}
              suffix="%"
              value={Math.round(plan.sellThrough * 100)}
              min={10}
              max={100}
              step={5}
              onChange={(n) => set({ sellThrough: n / 100 })}
              hint={tx["sold-hint"]}
            />
            <NumberField
              label={tx["markdown"]}
              suffix="%"
              value={plan.markdownPct}
              min={0}
              max={90}
              step={5}
              onChange={(n) => set({ markdownPct: n })}
              hint={tx["markdown-hint"]}
            />
          </div>

          <Results>
            <Figures
              className="grid-cols-2 md:grid-cols-4"
              items={[
                { label: tx["r-margin"], value: fmt.pct(p.margin.unitMargin), bad: p.margin.unitMargin < 0 },
                { label: tx["r-markup"], value: `${p.margin.markup.toFixed(2)}×` },
                { label: tx["r-even"], value: fill(tx["r-even-value"], { pct: fmt.pct(p.margin.breakEven) }) },
                { label: fill(tx["r-profit"], { pct: fmt.pct(plan.sellThrough) }), value: fmt.usd(p.chosen.profit), bad: p.chosen.profit < 0 },
              ]}
            />
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-right text-[13.5px] tabular-nums sm:text-[14.5px] [&_td]:py-2.5 [&_td]:pl-3 [&_th]:py-2.5 [&_tr>:first-child]:text-left">
                <caption className="mb-1 text-left text-[14px] text-ink-2">{fill(tx.caption, { n: plan.markdownPct })}</caption>
                <thead className="text-[13px] text-muted [&_th]:pl-3 [&_th]:font-medium [&_th:first-child]:pl-0">
                  <tr>
                    <th scope="col">{tx.sold}</th>
                    <th scope="col">{tx["t-revenue"]}</th>
                    <th scope="col">{tx["t-profit"]}</th>
                    <th scope="col">{tx["t-return"]}</th>
                  </tr>
                </thead>
                <tbody>
                  {p.margin.scenarios.map((s) => (
                    <tr key={s.sellThrough} className="border-t border-line">
                      <th scope="row" className="font-semibold">
                        {fmt.pct(s.sellThrough)}
                      </th>
                      <td>{fmt.usd(s.revenue)}</td>
                      <td className={clsx("font-semibold", s.profit < 0 && "text-danger")}>{fmt.usd(s.profit)}</td>
                      <td>{fmt.pct(s.roi)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Results>
        </Step>

        <Step n={6} id="plan-cash" title={tx["cash"]} sub={fill(tx["cash-sub"], { n: plan.depositPct })}>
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

        <Step n={7} id="plan-notes" title={tx["notes"]} sub={fill(tx["notes-sub"], { stage: tx[`level-${plan.level}`].toLowerCase() })}>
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
          <Step n={8} id="plan-send" title={tx.brief} sub={tx["brief-sub"]}>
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
