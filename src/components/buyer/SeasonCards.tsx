"use client";

import { Txt, TxtCatalog } from "../ui/Txt";
import { EditableImage, useSectionData } from "../ui/SectionData";
import clsx from "clsx";
import { backPlan, fmtDate, nextPlan, SEASONS } from "@/lib/buyer-desk";
import { useToday } from "@/lib/useToday";

/** The step names, shared by every card; editable in Admin → Pages (the seasons section). */
const STEP_WORDS: [k: string, label: string, text: string][] = backPlan(new Date(0)).map((m) => [`step-${m.key}`, `Step name: ${m.label}`, m.label]);
const useSteps = () => {
  const { text } = useSectionData();
  return (reorder: boolean | undefined) => backPlan(new Date(0), reorder).map((m) => ({ ...m, label: text(`step-${m.key}`, m.label) }));
};

/** Under this many days to the bulk order date, the card says so. */
const SOON_DAYS = 30;

/**
 * The next order date for each season, worked back from its shelf date, with the steps in between. With
 * `dates={false}` (the home page) the same cards show the seasons and their steps in order, without any dates; the
 * buyer desk (`brief`) names only the month, and leaves the
 * steps in between to the calendar.
 */
export function SeasonCards({ className, dates = true, brief = false }: { className?: string; dates?: boolean; brief?: boolean }) {
  const today = useToday();
  const named = useSteps();
  const { text } = useSectionData();
  if (!dates) return <SeasonSteps className={className} />;
  // the buyer desk names the month only: no days, no countdown
  const when = (d: Date) => (brief ? d.toLocaleDateString("en-US", { month: "long", year: "numeric" }) : fmtDate(d, today!));
  return (
    <ul className={clsx("grid gap-3.5 md:grid-cols-3", className)}>
      <li hidden>
        <TxtCatalog
          items={[
            ...STEP_WORDS.filter(([k]) => !brief || k === "step-shelf"),
            ...(brief
              ? []
              : ([
                  ["today", "Order date is today", "Today"],
                  ["days-left", "After the day count", "days from today"],
                  ["closing", "When under 30 days", ", closing soon"],
                ] as [string, string, string][])),
          ]}
        />
      </li>
      {SEASONS.map((s) => {
        const p = today ? nextPlan(s, today) : null;
        // the labels alone, so the server and the first paint show the steps before the dates arrive
        const labels = named(s.reorder);
        const steps = (p?.plan ?? labels).map((m, i) => ({ ...m, label: labels[i].label })).filter((m) => !brief || m.key === "shelf");
        const soon = !!p && p.daysLeft <= SOON_DAYS;
        return (
          <li key={s.id} data-deco="card" className="flex flex-col overflow-hidden rounded-card bg-tile">
            {/* the season in one picture, with its name set on the photo */}
            <div className="relative aspect-[16/9] overflow-hidden bg-photo">
              <EditableImage k={`${s.id}-photo`} label={`${s.name}: photo`} src={s.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/55 to-transparent" />
              <Txt as="p" k={`${s.id}.name`} label={`${s.name}: name`} className="absolute bottom-4 left-6 text-[17px] font-semibold text-white">{s.name}</Txt>
            </div>
            <div className="flex flex-1 flex-col p-6 pt-5">
              <Txt as="p" k={`${s.id}.markets`} label={`${s.name}: markets`} className="text-[13px] text-muted">{s.markets}</Txt>
              <Txt as="p" k="confirm" label="'Confirm bulk by' label" className={clsx("text-[14px] text-ink-2", brief ? "mt-5" : "mt-7")}>Confirm bulk by</Txt>
              <p className="mt-1 font-headline text-[clamp(34px,3.4vw,46px)] leading-none font-semibold tracking-[-0.03em] tabular-nums">
                {p ? when(p.order) : "—"}
              </p>
              {!brief && (
                <>
                  {/* a non-breaking space holds the line until the dates arrive, so the card doesn't jump */}
                  <p className={clsx("mt-2 text-[14px] tabular-nums", soon ? "font-semibold text-brand" : "text-ink-2")}>
                    {p ? (p.daysLeft === 0 ? text("today", "Today") : `${p.daysLeft} ${text("days-left", "days from today")}${soon ? text("closing", ", closing soon") : ""}`) : <>&nbsp;</>}
                  </p>
                </>
              )}
              <ol className={clsx("grid gap-2 border-t border-line pt-4 text-[14px]", brief ? "mt-5" : "mt-6")}>
                {steps.map((m) => (
                  <li key={m.key} className="flex items-baseline justify-between gap-3">
                    <span className="text-ink-2">{m.label}</span>
                    <span className="font-semibold tabular-nums">{p ? when(m.date) : "—"}</span>
                  </li>
                ))}
              </ol>
              <Txt as="p" k={`${s.id}.note`} label={`${s.name}: note`} className="mt-auto pt-5 text-[13px] text-muted empty:hidden">{brief ? "" : s.note}</Txt>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** The seasons as photo cards with their steps numbered in order, no dates: where they sell, what happens, the note. */
function SeasonSteps({ className }: { className?: string }) {
  const named = useSteps();
  return (
    <ul className={clsx("grid gap-3.5 md:grid-cols-3", className)}>
      <li hidden>
        <TxtCatalog items={STEP_WORDS} />
      </li>
      {SEASONS.map((s) => {
        // the labels only (samples, bulk order, factory, shelves); reorders skip the samples step
        const steps = named(s.reorder);
        return (
          <li key={s.id} data-deco="card" className="flex flex-col overflow-hidden rounded-card bg-tile">
            <div className="relative aspect-[16/9] overflow-hidden bg-photo">
              <EditableImage k={`${s.id}-photo`} label={`${s.name}: photo`} src={s.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/55 to-transparent" />
              <Txt as="p" k={`${s.id}.name`} label={`${s.name}: name`} className="absolute bottom-4 left-6 text-[17px] font-semibold text-white">{s.name}</Txt>
            </div>
            <div className="flex flex-1 flex-col p-6 pt-5">
              <Txt as="p" k={`${s.id}.markets`} label={`${s.name}: markets`} className="text-[13px] text-muted">{s.markets}</Txt>
              <Txt as="p" k={`${s.id}.note`} label={`${s.name}: note`} className="mt-4 font-headline text-[clamp(22px,2vw,26px)] leading-snug font-semibold tracking-[-0.01em]">
                {s.note}
              </Txt>
              <ol className="mt-6 grid gap-0 border-t border-line pt-5">
                {steps.map((m, i) => (
                  <li key={m.key} className="relative flex items-center gap-3.5 pb-4 last:pb-0">
                    {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-7 bottom-0 left-[13px] w-px bg-line" />}
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[12px] font-semibold text-white tabular-nums">{i + 1}</span>
                    <span className="text-[14.5px] font-medium">{m.label}</span>
                  </li>
                ))}
              </ol>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
