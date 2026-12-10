"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { Icon } from "../Icon";
import { Txt } from "../ui/Txt";
import { backPlan, SEASONS } from "@/lib/buyer-desk";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { HOME_LABELS, words } from "@/lib/site-words";

/** Where the section pins: just under the header. */
const PIN_TOP = 96;

/** What happens at each step, in a line (no dates: the order calendar counts them from today). */
const STEP: Record<string, "samples" | "order" | "ships" | "shelf"> = { samples: "samples", order: "order", ships: "ships", shelf: "shelf" };
const stepWord = (key: string, part: "" | "-text" = "") => words(HOME_LABELS)[`s-${STEP[key]}${part}`];

const pad = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The order calendar in brief, as a row of season panels. On desktop the section holds under the header and the row
 * slides from right to left as you scroll, each photo drifting a little inside its frame, a bar filling as you go; the
 * row ends on a panel that opens the order calendar. On phones and tablets, and with reduced motion, it is a row you
 * swipe, snapping panel by panel.
 */
export function SeasonScroller({ head }: { head: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 64rem)`, () => {
        const v = view.current;
        const t = track.current;
        if (!v || !t) return;
        v.dataset.pinned = "";
        const distance = () => Math.max(0, t.scrollWidth - v.clientWidth);
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ref.current,
            start: `top ${PIN_TOP}px`,
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        tl.to(t, { x: () => -distance(), ease: "none" }, 0).fromTo("[data-bar]", { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
        // each photo drifts the other way inside its frame while its panel crosses the screen
        gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -6 },
            { xPercent: 6, ease: "none", scrollTrigger: { trigger: img.closest("li"), containerAnimation: tl, start: "left right", end: "right left", scrub: true } },
          );
        });
        return () => delete v.dataset.pinned;
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} data-pin-scene className="py-2">
      <div className="wrap">{head}</div>

      <div
        ref={view}
        className="bleed mt-2 snap-x snap-mandatory scroll-pl-[max(var(--shell-pad),calc((100%-1440px)/2))] overflow-x-auto pb-4 [scrollbar-width:none] data-pinned:snap-none data-pinned:overflow-hidden data-pinned:pb-0"
      >
        <ol
          ref={track}
          aria-label="Seasons and their steps"
          className="flex w-max gap-4 px-[max(var(--shell-pad),calc((100%-1440px)/2))] lg:gap-5"
        >
          {SEASONS.map((s, n) => {
            // the labels only (samples, bulk order, factory, shelves); reorders skip the samples step
            const steps = backPlan(new Date(0), s.reorder);
            return (
              <li
                key={s.id}
                data-deco="card"
                className="grid w-[86vw] shrink-0 snap-start overflow-hidden rounded-card bg-tile sm:w-[min(640px,78vw)] lg:h-[clamp(400px,calc(100svh-390px),540px)] lg:w-[min(960px,72vw)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
              >
                {/* the season in one picture, a little wider than its frame so it can drift */}
                <div className="relative aspect-[16/10] overflow-hidden bg-photo lg:aspect-auto">
                  <span data-drift className="absolute inset-y-0 -inset-x-[7%] block">
                    <Image src={s.image} alt="" fill sizes="(min-width: 1024px) 40vw, 86vw" className="object-cover" />
                  </span>
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/60 to-transparent" />
                  <span className="absolute bottom-5 left-6 flex items-baseline gap-3 text-white">
                    <span className="text-[13px] font-semibold tabular-nums text-white/75">{pad(n)}</span>
                    <Txt as="span" k={`${s.id}.name`} label={`${s.name}: name`} className="text-[19px] font-semibold">
                      {s.name}
                    </Txt>
                  </span>
                </div>

                <div className="flex min-w-0 flex-col p-6 sm:p-8 lg:p-9">
                  <Txt as="p" k={`${s.id}.markets`} label={`${s.name}: markets`} className="text-[13px] text-muted">
                    {s.markets}
                  </Txt>
                  <Txt as="h3" k={`${s.id}.note`} label={`${s.name}: note`} className="mt-3 font-headline text-[clamp(24px,2.3vw,32px)] leading-tight font-semibold tracking-[-0.015em]">
                    {s.note}
                  </Txt>

                  {/* the steps, in order, joined by a line */}
                  <ol className="mt-auto grid gap-4 pt-7">
                    {steps.map((m, i) => (
                      <li key={m.key} className="relative grid grid-cols-[28px_minmax(0,1fr)] gap-x-3.5">
                        {i < steps.length - 1 && <span aria-hidden="true" className="absolute top-8 -bottom-4 left-[13.5px] w-px bg-line" />}
                        <span className="grid size-7 place-items-center rounded-full bg-ink text-[12px] font-semibold text-white tabular-nums">{i + 1}</span>
                        <span className="min-w-0 pt-0.5">
                          <span className="block text-[14.5px] font-semibold">{stepWord(m.key)}</span>
                          <span className="mt-0.5 block text-[13px] leading-snug text-ink-2">{stepWord(m.key, "-text")}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </li>
            );
          })}

          {/* the end of the row: the dates themselves live on the order calendar */}
          <li className="flex w-[78vw] shrink-0 snap-start flex-col justify-between rounded-card bg-ink p-7 text-white sm:w-[min(420px,60vw)] sm:p-9 lg:h-[clamp(400px,calc(100svh-390px),540px)] lg:w-[min(420px,30vw)]">
            <span className="grid size-11 place-items-center rounded-full bg-white/10">
              <Icon name="clock" className="size-5" />
            </span>
            <div className="mt-10">
              <Txt as="h3" k="end.title" label="Last panel: title" className="font-headline text-[clamp(28px,2.6vw,38px)] leading-tight font-semibold tracking-[-0.02em]">
                Find your dates.
              </Txt>
              <Txt as="p" k="end.text" label="Last panel: text" className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-white/75">
                The order calendar counts every step back from your shelf date, starting today.
              </Txt>
              <Link href="/order-calendar" className="btn mt-7 bg-white text-ink hover:bg-white/90">
                <Txt k="link" label="Link on the right">
                  Open the order calendar
                </Txt>{" "}
                <Icon name="arrow" />
              </Link>
            </div>
          </li>
        </ol>
      </div>

      {/* how far along the row you are (desktop, while it slides) */}
      <div className="wrap mt-6 hidden lg:block motion-reduce:hidden">
        <div className="flex items-center gap-4 text-[13px] text-muted">
          <span className="h-[2px] flex-1 overflow-hidden rounded-full bg-line">
            <span data-bar className="block h-full origin-left scale-x-0 bg-ink" />
          </span>
          <span className="inline-flex items-center gap-1.5">
            {words(HOME_LABELS).scroll} <Icon name="arrow" className="size-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
