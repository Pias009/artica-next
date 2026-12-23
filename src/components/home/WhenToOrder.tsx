import { Txt } from "../ui/Txt";
import { SectionHead } from "../ui/SectionHead";
import { LEAD_DAYS } from "@/lib/buyer-desk";
import { SeasonScroller } from "./SeasonScroller";

/**
 * The order calendar in brief, on the home page: the seasons and the steps each one takes, without dates (the order
 * calendar page has them, counted from today), as a row that slides from right to left as you scroll.
 */
export function WhenToOrder() {
  return (
    <section id="when-to-order" aria-labelledby="h-when" className="bleed mt-sec scroll-mt-24 px-(--shell-pad)">
      <SeasonScroller
        head={
          <SectionHead
            id="h-when"
            eyebrow="Order calendar"
            title={
              <>
                When to order shoes <em>for each season.</em>
              </>
            }
            sub={`Allow ${LEAD_DAYS.samples} days for samples, ${LEAD_DAYS.bulk} for production and ${LEAD_DAYS.delivery} for delivery, plus time to approve the samples and unpack. Count back from the day you want the shoes on your shelves.`}
            right={<Txt as="p" k="hint" label="Note on the right" className="hidden text-[14px] text-muted lg:block">Three seasons, four steps each</Txt>}
          />
        }
      />
    </section>
  );
}
