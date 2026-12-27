import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { DeskNext } from "@/components/buyer/DeskNext";
import { PageLd } from "@/components/JsonLd";
import { IntroImage } from "@/components/buyer/IntroImage";
import { PageIntro } from "@/components/PageIntro";
import { BusinessPlanner } from "@/components/planner/BusinessPlanner";
import { CouponGate } from "@/components/planner/CouponGate";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { LEAD_DAYS } from "@/lib/buyer-desk";
import { planUnlocked } from "@/lib/coupons";
import { MOQ_PAIRS } from "@/lib/products";

const META = {
  title: "Wholesale shoe season business planner",
  description:
    "Calculate your order-by date, stock budget, landed cost per pair, margin and cash flow for importing wholesale shoes from China.",
  path: "/business-plan",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

const HOW = [
  [
    "Timing comes first",
    `Shoes are made to order in about ${LEAD_DAYS.bulk} days, then cross the sea. Summer stock ordered in May arrives when summer is ending, so we plan back from the season you can still catch.`,
  ],
  [
    "Start with a few proven styles",
    `A first order of two or three proven styles at our ${MOQ_PAIRS}-pair minimum each teaches you more than ten styles at once, and leaves cash for the balance payment.`,
  ],
  [
    "Know your landed cost",
    "Factory price is only part of it. Freight, duty, insurance and fees decide your real margin, and they're different for every market.",
  ],
  [
    "Plan the cash",
    "You pay the deposit when you order and the balance before the goods sail. Sales come months later; the planner shows how long the money is out.",
  ],
];

/*
 * The words and photo are the admin panel's to change (Pages → Business planner): each part is a SectionScope. The
 * planner itself works out its figures from our lead times and terms.
 */
const PATH = "/business-plan";

export default async function BusinessPlanPage() {
  const unlocked = await planUnlocked();
  return (
    <>
      <PageLd path={META.path} name={META.title} description={META.description} />
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { href: "/buyer-desk", label: "Buyer desk" }, { label: "Business planner" }]}
          title="Plan your next wholesale shoe season."
          text="When to order so the stock lands in time, what to buy for your budget, what each pair costs landed, and the cash it needs. Built from our own lead times and order terms."
          aside={
            <div className="min-w-0 print:hidden">
              <IntroImage src="/images/models/08-banner-duo-campaign-pavilion.jpg" alt="Two models in the season's boots outside a pavilion" />
            </div>
          }
        />
      </SectionScope>

      {unlocked ? <BusinessPlanner /> : <CouponGate />}

      <SectionScope id="h-how" path={PATH}>
        <section aria-labelledby="h-how" className="mt-sec print:hidden">
          <SectionHead
            id="h-how"
            title={
              <>
                How the trade desk <em>plans a season.</em>
              </>
            }
            sub="The same four rules our team uses with every new buyer."
          />
          <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {HOW.map(([title, text], i) => (
              <li key={title} className="border-t-2 border-ink pt-4">
                <Txt as="h3" k={`rule-${i + 1}-title`} label={`Rule ${i + 1}: title`} className="text-[16.5px] leading-snug font-semibold">
                  {title}
                </Txt>
                <Txt as="p" k={`rule-${i + 1}-text`} label={`Rule ${i + 1}: text`} className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">
                  {text}
                </Txt>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-[15px] text-ink-2">
            <Txt k="more-1" label="Closing line: before the first link">
              Want the dates only? The
            </Txt>{" "}
            <Link href="/order-calendar" className="font-semibold text-brand hover:underline">
              <Txt k="more-link-1" label="Closing line: first link">
                order calendar
              </Txt>
            </Link>{" "}
            <Txt k="more-2" label="Closing line: between the links">
              has them. Container questions: the
            </Txt>{" "}
            <Link href="/container-planner" className="font-semibold text-brand hover:underline">
              <Txt k="more-link-2" label="Closing line: second link">
                container planner
              </Txt>
            </Link>
            .
          </p>
        </section>
      </SectionScope>

      <DeskNext at={PATH} />
    </>
  );
}
