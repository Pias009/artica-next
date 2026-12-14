import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { IntroImage } from "@/components/buyer/IntroImage";
import { SeasonCards } from "@/components/buyer/SeasonCards";
import { BuyerDesk } from "@/components/home/BuyerDesk";
import { PageLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";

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
          text="Sizes, dates, containers and import rules, plus every way to check who you're buying from."
          aside={<IntroImage src="/images/workshop-plate-clean.webp" alt="A Chime Long shoe box with leather swatches, laces and order papers" />}
        />
      </SectionScope>
      <SectionScope id="tools" path={PATH}>
        <BuyerDesk heading={false} />
      </SectionScope>
      <SectionScope id="h-dates" path={PATH}>
        <section aria-labelledby="h-dates" className="mt-sec">
          <SectionHead id="h-dates" title="Next order dates." sub="For boots on the shelf in time, counting down from today." />
          <SeasonCards />
        </section>
      </SectionScope>
    </>
  );
}
