import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { DeskNext } from "@/components/buyer/DeskNext";
import { PageLd } from "@/components/JsonLd";
import { IntroImage } from "@/components/buyer/IntroImage";
import { SeasonSignup } from "@/components/buyer/SeasonSignup";
import { VisitRequest } from "@/components/buyer/VisitRequest";
import { Icon } from "@/components/Icon";
import { PageIntro } from "@/components/PageIntro";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { TRADE_SHOWS } from "@/lib/buyer-desk";

const META = {
  title: "Meet us: factory tours and trade shows",
  description: "Tour the Chime Long factory on a live video call, visit our Guangzhou showroom, or meet our trade team at upcoming footwear trade shows.",
  path: "/meet",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

/* Every word and photo here is the admin panel's to change (Pages → Meet us): each part is a SectionScope. */
const PATH = "/meet";

export default function MeetPage() {
  return (
    <>
      <PageLd path={META.path} name={META.title} description={META.description} />
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { href: "/buyer-desk", label: "Buyer desk" }, { label: "Meet us" }]}
          title="See the factory before you order."
          text="Walk the line on a live video call, or come and see it in Guangzhou. Either way, you meet the people who make your boots."
          aside={<IntroImage src="/images/hero-trio-showcase.jpg" alt="Three winter boots on display plinths in the showroom" />}
        />
      </SectionScope>

      <SectionScope id="h-book" path={PATH}>
        <section aria-labelledby="h-book">
          <SectionHead id="h-book" title="Book a tour." sub="We reply within a working day to set the time." />
          <VisitRequest />
        </section>
      </SectionScope>

      <SectionScope id="h-shows" path={PATH}>
        <section aria-labelledby="h-shows" className="mt-sec">
          <SectionHead id="h-shows" title="Trade shows." />
          {TRADE_SHOWS.length ? (
            <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {TRADE_SHOWS.map((s, i) => (
                <li key={s.name} className="rounded-card bg-tile p-6">
                  <Icon name="pin" className="size-6! stroke-[1.4] text-brand" />
                  <Txt as="p" k={`show-${i + 1}-name`} label={`Show ${i + 1}: name`} className="mt-5 text-[16px] font-semibold">
                    {s.name}
                  </Txt>
                  <Txt as="p" k={`show-${i + 1}-where`} label={`Show ${i + 1}: city, dates and booth`} className="mt-1 text-[14px] text-ink-2">
                    {`${s.city} · ${s.dates}${s.booth ? ` · Booth ${s.booth}` : ""}`}
                  </Txt>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid gap-4">
              <Txt as="p" k="no-shows" label="Note while no show dates are set" className="max-w-[56ch] text-[17px] text-ink-2">
                Next season&rsquo;s show dates are being confirmed. Sign up and they come to you with the line sheet.
              </Txt>
              <div className="rounded-shell bg-tile p-1.5">
                <SeasonSignup heading="h3" />
              </div>
            </div>
          )}
        </section>
      </SectionScope>

      <DeskNext at={PATH} />
    </>
  );
}
