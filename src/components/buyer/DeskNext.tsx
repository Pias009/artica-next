import Link from "next/link";
import { Icon } from "../Icon";
import { SectionScope } from "../ui/SectionScope";
import { SectionText } from "../ui/SectionText";
import { Txt } from "../ui/Txt";
import { PlanStrip, SendPlanButton } from "./PlanStrip";
import { DESK_NEXT } from "@/lib/desk-tools";

/** The second choice beside the one main button. */
const QUIET = "inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold underline decoration-ink/30 transition-colors hover:decoration-ink";

/**
 * The close of every buyer-desk page: the next page on the way to an order, the plan so far, and a way to send it now.
 * The last page's next step is the inquiry itself. Its words are the admin panel's to change, page by page ("next").
 */
export function DeskNext({ at }: { at: keyof typeof DESK_NEXT }) {
  const next = DESK_NEXT[at];
  return (
    <SectionScope id="next" path={at}>
      <section aria-labelledby="h-next" className="mt-sec grid gap-7 rounded-shell bg-tile p-[clamp(24px,3.4vw,40px)] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-14 print:hidden">
        <div>
          <SectionText as="h2" part="title" id="h-next" className="font-headline text-[clamp(24px,2.2vw,30px)] leading-tight font-semibold tracking-[-0.02em]">
            {next?.title ?? "Ready? Send it all at once."}
          </SectionText>
          {/* no line as built: it shows once the admin writes one */}
          <SectionText part="sub" className="mt-2 max-w-[56ch] text-[16px] text-ink-2" />
          <div className="mt-5">
            <PlanStrip />
          </div>
        </div>
        <div className="flex flex-col items-center gap-x-6 gap-y-1.5 sm:flex-row lg:flex-col">
          {next ? (
            <>
              <Link href={next.href} className="btn btn-dark loop-sheen max-sm:w-full">
                <Txt k="cta" label="Button: next page">
                  {next.cta}
                </Txt>{" "}
                <Icon name="arrow" />
              </Link>
              <SendPlanButton className={QUIET} />
            </>
          ) : (
            <>
              <SendPlanButton className="btn btn-dark loop-sheen max-sm:w-full" />
              <Link href="/buyer-desk" className={QUIET}>
                <Txt k="cta" label="Button: back to the desk">
                  Back to the buyer desk
                </Txt>
              </Link>
            </>
          )}
        </div>
      </section>
    </SectionScope>
  );
}
