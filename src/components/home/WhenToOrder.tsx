import { Txt } from "../ui/Txt";
import { SectionHead } from "../ui/SectionHead";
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
                Plan ahead for <em>every season.</em>
              </>
            }
            sub="Samples first, then the bulk order, production and delivery, in that order, so the boots are on your shelves before the season starts."
            right={<Txt as="p" k="hint" label="Note on the right" className="hidden text-[14px] text-muted lg:block">Three seasons, four steps each</Txt>}
          />
        }
      />
    </section>
  );
}
