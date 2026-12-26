import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { IntroImage } from "@/components/buyer/IntroImage";
import { OrderPlan } from "@/components/buyer/OrderPlan";
import { SeasonCards } from "@/components/buyer/SeasonCards";
import { DeskTools } from "@/components/home/BuyerDesk";
import { PageLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { ArrowLink, SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";

const META = {
  title: "Buyer desk: wholesale ordering tools",
  description: "Size conversions, order dates, container loads, import rules by country, quality checks and ways to verify Chime Long before you order.",
  path: "/buyer-desk",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

/* Every word and photo here is the admin panel's to change (Pages → Buyer desk): each part is a SectionScope. */
const PATH = "/buyer-desk";

export default function BuyerDeskPage() {
  return (
    <>
      <PageLd type="CollectionPage" path={META.path} name={META.title} description={META.description} />
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { label: "Buyer desk" }]}
          title="Everything to plan a wholesale footwear order."
          text="Plan sizes, dates and shipping, and check who you're buying from."
          aside={<IntroImage src="/images/workshop-plate-clean.webp" alt="A Chime Long shoe box with leather swatches, laces and order papers" />}
        />
      </SectionScope>
      <SectionScope id="plan" path={PATH}>
        <section aria-labelledby="h-plan">
          <SectionHead id="h-plan" title="Start with three answers." sub="Get your order date, load and trade terms." />
          <OrderPlan />
        </section>
      </SectionScope>
      <SectionScope id="tools" path={PATH}>
        <DeskTools />
      </SectionScope>
      <SectionScope id="h-dates" path={PATH}>
        <section aria-labelledby="h-dates" className="mt-sec">
          <SectionHead
            id="h-dates"
            title="Next order dates."
            right={
              <Link href="/order-calendar">
                <ArrowLink>
                  <Txt k="link" label="Link beside the heading">
                    Open the order calendar
                  </Txt>
                </ArrowLink>
              </Link>
            }
          />
          <SeasonCards brief />
        </section>
      </SectionScope>
    </>
  );
}
