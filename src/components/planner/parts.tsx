"use client";

import clsx from "clsx";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "../Icon";
import { addDays, fmt, seasonName, windowKey, type CashMonth, type Timed, type Verdict } from "@/lib/planner";
import { fill, words } from "@/lib/site-words";
import { PLANNER } from "@/lib/site-words-tools";

/* The business planner's building blocks: the step menu, step panels, form controls, figures, the season timeline and the cash chart. */

export const VERDICT: Record<Verdict, { tone: string; dot: string }> = {
  "on-time": { tone: "text-[#24734a]", dot: "bg-[#2f8f5b]" },
  tight: { tone: "text-[#8a5a0b]", dot: "bg-[#c98a1b]" },
  late: { tone: "text-danger", dot: "bg-danger" },
};

export function VerdictTag({ v, className }: { v: Verdict; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap", VERDICT[v].tone, className)}>
      <span aria-hidden="true" className={clsx("size-2 rounded-full", VERDICT[v].dot)} />
      {words(PLANNER)[`v-${v}`]}
    </span>
  );
}

/** Sticks under the site bar, and moves up into its place while the bar is tucked away (Header.tsx sets data-tucked). */
export const UNDER_BAR = "transition-[top] duration-500 ease-soft [:root:has([data-tucked]:not(:focus-within))_&]:top-3 motion-reduce:transition-none";

/** The plan's steps, kept in view while the buyer scrolls, with the one on screen marked. */
export function StepNav({ steps }: { steps: { id: string; label: string }[] }) {
  const [at, setAt] = useState(steps[0]?.id);
  const bar = useRef<HTMLElement>(null);
  const ids = steps.map((s) => s.id).join(" ");

  useEffect(() => {
    // everything above a line a quarter of the way down the screen has been reached; the last of those is being read
    // (counting all of them, not just the one on the line, keeps it right after a jump past several steps)
    const order = ids.split(" ");
    const reached = new Set<string>();
    const io = new IntersectionObserver(
      (seen) => {
        for (const e of seen) {
          if (e.isIntersecting) reached.add(e.target.id);
          else reached.delete(e.target.id);
        }
        setAt(order.findLast((id) => reached.has(id)) ?? order[0]);
      },
      { rootMargin: "100000px 0px -75% 0px" },
    );
    for (const id of order) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids]);

  // on a phone the menu is wider than the screen: bring the marked step into it (without moving the page)
  useEffect(() => {
    const nav = bar.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && link) nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2 });
  }, [at]);

  return (
    <nav
      ref={bar}
      aria-label="Plan steps"
      className={clsx("sticky top-[84px] z-20 overflow-x-auto rounded-card border border-line bg-white shadow-soft [scrollbar-width:none] print:hidden [&::-webkit-scrollbar]:hidden", UNDER_BAR)}
    >
      <ol className="flex w-max min-w-full px-1.5">
        {steps.map(({ id, label }, i) => {
          const on = id === at;
          return (
            <li key={id} className="grow">
              <a
                href={`#${id}`}
                aria-current={on ? "step" : undefined}
                className={clsx(
                  "relative flex min-h-12 items-center justify-center gap-1.5 px-3 text-[13.5px] font-semibold whitespace-nowrap transition-colors lg:max-xl:gap-1 lg:max-xl:px-1.5 lg:max-xl:text-[13px] -outline-offset-4 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:transition-colors",
                  on ? "text-ink after:bg-brand" : "text-muted after:bg-transparent hover:text-ink",
                )}
              >
                <span className={clsx("tabular-nums", on && "text-brand")}>{i + 1}</span> {label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** One step of the plan: a panel with its number, title and a line on what it's for. */
export function Step({ n, id, title, sub, children }: { n: number; id: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className="scroll-mt-36 overflow-clip rounded-shell border border-line bg-white shadow-soft print:break-inside-avoid print:shadow-none"
    >
      <header className="border-b border-line px-(--pad) py-5">
        <h2 id={`${id}-h`} className="flex items-baseline gap-3 font-headline text-[clamp(21px,2vw,25px)] leading-tight font-semibold tracking-[-0.01em]">
          <span aria-hidden="true" className="text-brand tabular-nums">
            {n}
          </span>
          {title}
        </h2>
        {sub && <p className="mt-1.5 max-w-[84ch] text-[14.5px] leading-relaxed text-ink-2">{sub}</p>}
      </header>
      <div className="px-(--pad) py-6">{children}</div>
    </section>
  );
}

/** What the answers above it add up to: a tinted band closing the step, so worked-out figures never look like boxes to fill in. */
export function Results({ children }: { children: ReactNode }) {
  return <div className="-mx-(--pad) mt-7 -mb-6 border-t border-line bg-tile px-(--pad) py-6">{children}</div>;
}

/** Key figures side by side, split by hairlines. */
export function Figures({ items, className }: { items: { label: string; value: ReactNode; bad?: boolean }[]; className?: string }) {
  return (
    <dl className={clsx("grid gap-px overflow-hidden rounded-card border border-line bg-line", className)}>
      {items.map(({ label, value, bad }) => (
        <div key={label} className="flex flex-col justify-between gap-1 bg-white px-4 py-3.5">
          <dt className="text-[13px] leading-snug text-muted">{label}</dt>
          <dd className={clsx("text-[19px] leading-tight font-semibold tracking-[-0.01em] tabular-nums", bad && "text-danger")}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The round mark of a chosen option. */
export function Mark({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={clsx("grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] transition-colors", on ? "border-ink bg-ink" : "border-ink/35 bg-white")}
    >
      <span className={clsx("size-1.5 rounded-full bg-white", !on && "opacity-0")} />
    </span>
  );
}

/**
 * A number with a visible label, an optional prefix ($) or suffix (%), and a hint. What's typed is kept as-is until
 * it's a valid number in range, so "1500" isn't clamped at its first digit; leaving the field tidies it up.
 */
export function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max = 1e9,
  step = 1,
  prefix,
  suffix,
  hint,
  placeholder,
  className,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  hint?: ReactNode;
  placeholder?: string;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const shown = draft ?? (value || value === 0 ? (placeholder && !value ? "" : String(Math.round(value * 100) / 100)) : "");
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[14px] font-semibold">
        {label}
      </label>
      <div className="mt-1.5 flex items-center rounded-xl border border-ink/15 bg-white transition-colors hover:border-ink/30 focus-within:border-ink focus-within:shadow-[0_0_0_1px_var(--color-ink)]">
        {prefix && <span className="pl-3.5 text-[15px] text-muted">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={shown}
          placeholder={placeholder}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value.trim() && Number.isFinite(n) && n >= min && n <= max) onChange(n);
            if (!e.target.value.trim() && placeholder) onChange(0);
          }}
          onBlur={() => {
            if (draft !== null && draft.trim()) onChange(clamp(Number(draft) || min));
            setDraft(null);
          }}
          className={clsx(
            "w-full min-w-0 [appearance:textfield] bg-transparent py-3 text-base font-medium outline-none tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none placeholder:text-muted sm:text-[15px]",
            prefix ? "pl-1.5" : "pl-3.5",
            suffix ? "pr-1" : "pr-3.5",
          )}
        />
        {suffix && <span className="pr-3.5 text-[15px] text-muted">{suffix}</span>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] leading-snug text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/** One choice (a segmented control) or several (chips with a tick). Real radios and checkboxes, so arrow keys work. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  multi = false,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T[];
  onChange: (v: T[]) => void;
  multi?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="text-[14px] font-semibold">{label}</legend>
      <div className={clsx("mt-1.5 flex", multi ? "flex-wrap gap-2" : "rounded-xl bg-chip p-1")}>
        {options.map((o) => {
          const on = value.includes(o.id);
          return (
            <label
              key={o.id}
              className={clsx(
                "relative inline-flex cursor-pointer items-center justify-center gap-2 text-[14px] font-semibold transition-[background-color,border-color,box-shadow,color] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                multi
                  ? clsx("min-h-[50px] rounded-xl border px-4", on ? "border-ink bg-white shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-ink/15 bg-white text-ink-2 hover:border-ink/40 hover:text-ink")
                  : clsx("min-h-[42px] flex-1 rounded-[9px] px-3", on ? "bg-white text-ink shadow-soft" : "text-ink-2 hover:text-ink"),
              )}
            >
              <input
                type={multi ? "checkbox" : "radio"}
                name={name}
                checked={on}
                onChange={() => onChange(multi ? (on ? value.filter((v) => v !== o.id) : [...value, o.id]) : [o.id])}
                className="absolute inset-0 cursor-pointer opacity-0"
              />
              {multi && <Icon name={on ? "check" : "plus"} className={clsx("size-3.5", !on && "text-muted")} />}
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const month = (d: Date) => d.toLocaleDateString("en-GB", { month: "short" });
const COLS = "sm:grid-cols-[246px_minmax(0,1fr)] sm:gap-x-5";

/**
 * The next 14 months: each selling season as a bar, coloured by whether stock ordered today makes it, with its
 * order-by date. Lines mark today and when an order placed today would be on the shelf. Rows are buttons: picking
 * one plans for that season.
 */
export function Timeline({
  windows,
  today,
  arrival,
  target,
  recommended,
  onPick,
}: {
  windows: Timed[];
  today: Date;
  arrival: Date;
  target: string;
  recommended?: string;
  onPick: (key: string) => void;
}) {
  const tx = words(PLANNER);
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today.getFullYear(), today.getMonth() + 14, 1);
  const span = end.getTime() - start.getTime();
  const x = (d: Date) => Math.min(1, Math.max(0, (d.getTime() - start.getTime()) / span));
  const months = Array.from({ length: 14 }, (_, i) => new Date(today.getFullYear(), today.getMonth() + i, 1));
  const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

  return (
    <div>
      <div className="relative overflow-hidden rounded-card border border-line">
        {/* the months, with today and today's arrival named under them */}
        <div className={clsx("grid border-b border-line bg-tile px-4", COLS)}>
          <span className="max-sm:hidden" />
          <div aria-hidden="true" className="relative h-8 sm:h-14">
            {months.map((m, i) => (
              <span
                key={i}
                className={clsx("absolute top-2 pl-1 text-[12px] tabular-nums", m.getMonth() === 0 ? "font-semibold text-ink" : "text-muted", i % 2 && "max-xl:hidden")}
                style={{ left: pct(x(m)) }}
              >
                {m.getMonth() === 0 ? m.getFullYear() : month(m)}
              </span>
            ))}
            <span className="absolute bottom-1 -translate-x-1/2 rounded bg-ink px-1.5 py-px text-[11px] font-semibold text-white max-sm:hidden" style={{ left: pct(x(today)) }}>
              {tx["g-today"]}
            </span>
            {arrival < end && (
              <span
                className="absolute bottom-1 rounded bg-brand px-1.5 py-px text-[11px] font-semibold whitespace-nowrap text-white max-md:hidden"
                style={{ left: pct(x(arrival)) }}
              >
                {tx["g-lands"]}
              </span>
            )}
          </div>
        </div>

        <div className="relative">
          <ul className="divide-y divide-line" aria-label="Selling seasons in the next 14 months">
            {windows.map((w) => {
              const key = windowKey(w);
              const on = key === target;
              const late = w.verdict === "late";
              return (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => onPick(key)}
                    aria-pressed={on}
                    className={clsx("grid w-full items-center gap-y-2 px-4 py-3 text-left transition-colors -outline-offset-2", COLS, on ? "bg-brand-soft/70" : "hover:bg-tile")}
                  >
                    <span className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5">
                        <Mark on={on} />
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-[15px] leading-snug font-semibold">
                            {seasonName(w.season)} {w.start.getFullYear() !== today.getFullYear() && w.start.getFullYear()}
                          </span>
                          {recommended === key && <span className="rounded-md bg-ink px-1.5 py-0.5 text-[11.5px] leading-tight font-semibold text-white">{tx.now}</span>}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-ink-2 tabular-nums">
                          <VerdictTag v={w.verdict} />
                          <span className="whitespace-nowrap">{late ? tx["g-late"] : fill(tx["g-by"], { date: fmt.date(w.orderBy) })}</span>
                        </span>
                      </span>
                    </span>
                    <span className="relative block h-7">
                      <span
                        aria-hidden="true"
                        className={clsx("absolute inset-y-2 rounded-[4px]", VERDICT[w.verdict].dot, late && "opacity-30")}
                        style={{ left: pct(x(w.start)), width: pct(Math.max(0.01, x(addDays(w.end, 1)) - x(w.start))) }}
                      />
                      {!late && w.orderBy >= today && (
                        <span aria-hidden="true" className="absolute inset-y-0 w-0 border-l-2 border-dashed border-ink" style={{ left: pct(x(w.orderBy)) }} />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div aria-hidden="true" className={clsx("pointer-events-none absolute inset-0 hidden px-4 sm:grid", COLS)}>
            <span />
            <span className="relative">
              {months.slice(1).map((m, i) => (
                <span key={i} className="absolute inset-y-0 w-px bg-ink/[0.05]" style={{ left: pct(x(m)) }} />
              ))}
              <span className="absolute inset-y-0 w-px bg-ink/70" style={{ left: pct(x(today)) }} />
              {arrival < end && <span className="absolute inset-y-0 w-0.5 bg-brand/70" style={{ left: pct(x(arrival)) }} />}
            </span>
          </div>
        </div>
      </div>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">
        <span>
          <span aria-hidden="true" className="mr-2 inline-block h-3 w-0 border-l-2 border-dashed border-ink align-middle" />
          {tx["g-key"]}
        </span>
        <span>
          <span aria-hidden="true" className="mr-2 inline-block h-3 w-0.5 bg-brand/70 align-middle max-sm:hidden" />
          {fill(tx["g-shelf"], { date: fmt.date(arrival) })}
        </span>
      </p>
    </div>
  );
}

/** A round step (1, 2, 2.5 or 5 × 10ⁿ) that splits a range into about four. */
function roundStep(range: number) {
  const raw = range / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 2.5, 5].find((m) => m * mag >= raw) ?? 10) * mag;
}
const short = (n: number) => `${n < 0 ? "−" : ""}$${Math.abs(n) >= 1000 ? `${+(Math.abs(n) / 1000).toFixed(1)}k` : Math.abs(n)}`;

/** Month by month: money out (below the line), money in (above) and the running balance, on a dollar scale; the numbers in a table. */
export function CashChart({ months, peak }: { months: CashMonth[]; peak: number }) {
  const tx = words(PLANNER);
  const W = 760;
  const H = 220;
  const LEFT = 56;
  const TOP = 14;
  const top = Math.max(1, ...months.map((m) => Math.max(m.in, m.balance)));
  const bottom = Math.max(1, ...months.map((m) => Math.max(m.out, -m.balance)));
  const step = roundStep(top + bottom);
  const hi = Math.ceil(top / step) * step;
  const lo = -Math.ceil(bottom / step) * step;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  const y = (v: number) => TOP + ((hi - v) / (hi - lo)) * H;
  const col = (W - LEFT) / months.length;
  const mid = (i: number) => LEFT + col * i + col / 2;
  const bar = Math.min(36, col * 0.5);
  const label = (m: CashMonth) => m.month.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
  return (
    <figure>
      <figcaption className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">
        <span>
          <span aria-hidden="true" className="mr-2 inline-block size-2.5 rounded-[3px] bg-ink/75 align-middle" />
          {tx["h-out"]}
        </span>
        <span>
          <span aria-hidden="true" className="mr-2 inline-block size-2.5 rounded-[3px] bg-[#2f8f5b] align-middle" />
          {tx["h-in"]}
        </span>
        <span>
          <span aria-hidden="true" className="mr-2 inline-block h-0.5 w-4 bg-brand align-middle" />
          {tx["h-run"]}
        </span>
      </figcaption>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${TOP + H + 30}`}
          className="h-auto w-full min-w-[560px]"
          role="img"
          aria-label={`Cash by month. The most tied up at once is ${fmt.usd(peak)}; the table below has every month.`}
        >
          {ticks.map((v) => (
            <g key={v}>
              <line x1={LEFT} x2={W} y1={y(v)} y2={y(v)} className={Math.abs(v) < step / 2 ? "stroke-ink/45" : "stroke-ink/10"} />
              <text x={LEFT - 10} y={y(v) + 4} textAnchor="end" className="fill-muted text-[12px] tabular-nums">
                {short(Math.abs(v) < step / 2 ? 0 : v)}
              </text>
            </g>
          ))}
          {months.map((m, i) => (
            <g key={i}>
              <title>{`${label(m)}: ${tx["h-out"]} ${fmt.usd(m.out)}, ${tx["h-in"]} ${fmt.usd(m.in)}, ${tx["h-balance"]} ${fmt.usd(m.balance)}`}</title>
              <rect x={LEFT + col * i} width={col} y={TOP} height={H} className="fill-transparent hover:fill-ink/[0.03]" />
              {m.in > 0 && <rect x={mid(i) - bar / 2} width={bar} y={y(m.in)} height={y(0) - y(m.in)} rx="2" className="pointer-events-none fill-[#2f8f5b]" />}
              {m.out > 0 && <rect x={mid(i) - bar / 2} width={bar} y={y(0)} height={y(-m.out) - y(0)} rx="2" className="pointer-events-none fill-ink/75" />}
              <text x={mid(i)} y={TOP + H + 21} textAnchor="middle" className="fill-muted text-[12px]">
                {label(m)}
              </text>
            </g>
          ))}
          <g className="pointer-events-none">
            <polyline points={months.map((m, i) => `${mid(i)},${y(m.balance).toFixed(1)}`).join(" ")} fill="none" strokeWidth="2.5" strokeLinejoin="round" className="stroke-brand" />
            {months.map((m, i) => (
              <circle key={i} cx={mid(i)} cy={y(m.balance)} r="4" className="fill-white stroke-brand" strokeWidth="2" />
            ))}
          </g>
        </svg>
      </div>
      <details className="group mt-2 text-[14px]">
        <summary className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold hover:underline">
          <Icon name="plus" className="size-3.5 transition-transform group-open:rotate-45" />
          {tx["h-show"]}
        </summary>
        <div className="mt-1 overflow-x-auto rounded-card border border-line">
          <table className="w-full min-w-[300px] text-right tabular-nums max-sm:text-[13px] [&_td]:px-4 [&_td]:py-2 [&_th]:px-4 [&_th]:py-2 [&_tr>:first-child]:text-left">
            <thead className="bg-tile text-[13px] text-muted">
              <tr>
                {["h-month", "h-out", "h-in", "h-balance"].map((k) => (
                  <th key={k} scope="col" className="font-medium">
                    {tx[k]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {months.map((m, i) => (
                <tr key={i} className="border-t border-line">
                  <th scope="row" className="font-normal">
                    {label(m)}
                  </th>
                  <td>{m.out ? fmt.usd(m.out) : "–"}</td>
                  <td>{m.in ? fmt.usd(m.in) : "–"}</td>
                  <td className={clsx("font-semibold", m.balance < 0 && "text-danger")}>{fmt.usd(m.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
