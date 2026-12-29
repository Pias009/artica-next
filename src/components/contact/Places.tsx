import clsx from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "../Icon";
import { Txt } from "../ui/Txt";
import { AnimatedLogo } from "./AnimatedLogo";
import { AskLink } from "./AskLink";

export type Place = { city: string; type: string; address: string; notes: string; hours: string; icon: IconName };

const LINK = "inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline-offset-4 hover:underline";

/** Each place ends in its own next step. In the order of the page's PLACES. */
const ACTIONS: ReactNode[] = [
  <AskLink key="visit" want="visit" className="btn lq-btn">
    <Txt k="hub-1-cta" label="Place 1: button" className="relative">
      Ask for a visit
    </Txt>
    <Icon name="arrow" className="relative" />
  </AskLink>,
  <Link key="tour" href="/meet" className={LINK}>
    <Txt k="hub-2-cta" label="Place 2: link">
      Book a factory tour
    </Txt>
    <Icon name="arrow" className="size-4" />
  </Link>,
  <Link key="shipping" href="/shipping" className={LINK}>
    <Txt k="hub-3-cta" label="Place 3: link">
      See how we ship
    </Txt>
    <Icon name="arrow" className="size-4" />
  </Link>,
];

/** The three places, all in view: the showroom buyers can visit, under its sign, is the large one. */
export function Places({ places }: { places: Place[] }) {
  return (
    <ul className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:grid-rows-2">
      {places.map((p, i) => {
        const main = i === 0;
        return (
          <li key={p.city} data-lq-light className={clsx("lq flex flex-col items-start", main ? "p-[clamp(24px,3.4vw,44px)] lg:row-span-2" : "p-[clamp(22px,2.4vw,32px)]")}>
            {main && (
              <div className="mb-9 w-full max-w-[460px]">
                <AnimatedLogo />
              </div>
            )}
            <Txt
              as="h3"
              k={`hub-${i + 1}-name`}
              label={`Place ${i + 1}: name`}
              className={clsx("font-headline font-semibold", main ? "mt-auto text-[clamp(28px,3vw,38px)] leading-[1.1]" : "text-[22px] leading-tight")}
            >
              {p.city}
            </Txt>
            <Txt as="p" k={`hub-${i + 1}-type`} label={`Place ${i + 1}: what it's for`} className={clsx("font-semibold text-brand", main ? "mt-2 text-[16px]" : "mt-1.5 text-[14.5px]")}>
              {p.type}
            </Txt>
            <Txt as="p" k={`hub-${i + 1}-notes`} label={`Place ${i + 1}: notes`} className={clsx("max-w-[44ch] text-ink-2", main ? "mt-3 text-[18px]" : "mt-2 text-[16px]")}>
              {p.notes}
            </Txt>
            <ul className={clsx("grid gap-2 text-[15px]", main ? "mt-5" : "mt-4 mb-3")}>
              <li className="flex items-center gap-2.5">
                <Icon name="pin" className="size-4 text-muted" />
                <Txt k={`hub-${i + 1}-address`} label={`Place ${i + 1}: address`}>
                  {p.address}
                </Txt>
              </li>
              <li className="flex items-center gap-2.5">
                <Icon name="clock" className="size-4 text-muted" />
                <Txt k={`hub-${i + 1}-hours`} label={`Place ${i + 1}: hours`}>
                  {p.hours}
                </Txt>
              </li>
            </ul>
            <div className={main ? "mt-7" : "mt-auto"}>{ACTIONS[i]}</div>
          </li>
        );
      })}
    </ul>
  );
}
