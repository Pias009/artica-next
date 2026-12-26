import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { DeskNext } from "@/components/buyer/DeskNext";
import { PageLd } from "@/components/JsonLd";
import { IntroImage } from "@/components/buyer/IntroImage";
import { ShipToPicker } from "@/components/buyer/ShipToPicker";
import { PageIntro } from "@/components/PageIntro";
import { ArrowLink, SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { MARKETS } from "@/lib/buyer-desk";

const META = {
  title: "Wholesale footwear shipping by country",
  description:
    "Arrival ports, transit times, DDP, FOB and EXW terms, and import rules for wholesale footwear shipped worldwide. Request a route quote.",
  path: "/ship-to",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

/*
 * The words and photo are the admin panel's to change (Pages → Ships to your country): each part is a SectionScope,
 * the trade-lane table included. The country picker is a tool fed by lib/buyer-desk.ts MARKETS.
 */
const PATH = "/ship-to";

export default function ShipToPage() {
  return (
    <>
      <PageLd path={META.path} name={META.title} description={META.description} />
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { href: "/buyer-desk", label: "Buyer desk" }, { label: "Ships to your country" }]}
          title="What it takes to land wholesale footwear in your country."
          text="Pick where the order ships: the port, transit time, trade terms and what your import usually needs."
          aside={<IntroImage src="/images/models/06-banner-men-street-onfeet.jpg" alt="Black leather winter boots on a snowy city street" />}
        />
      </SectionScope>

      <SectionScope id="picker" path={PATH}>
        <ShipToPicker />
      </SectionScope>

      <SectionScope id="h-lanes" path={PATH}>
        <section aria-labelledby="h-lanes" className="mt-sec">
          <SectionHead
            id="h-lanes"
            title="Every trade lane."
            right={
              <Link href="/shipping">
                <ArrowLink>
                  <Txt k="link" label="Link beside the heading">
                    Shipping and trade terms
                  </Txt>
                </ArrowLink>
              </Link>
            }
          />
          <div tabIndex={0} role="region" aria-label="Trade lanes table" className="overflow-x-auto rounded-card bg-tile">
            {/* phones: each market is a card of its own (a wide table would hide its last columns off the side) */}
            <table className="w-full text-left text-[15px] max-md:block md:min-w-[640px]">
              <caption className="sr-only">Markets, arrival ports, ocean transit and trade terms</caption>
              <thead className="max-md:sr-only">
                <tr className="border-b border-line text-[13px] text-muted">
                  {["Market", "Arrives at", "Ocean transit", "Terms"].map((h, i) => (
                    <th key={h} scope="col" className="px-5 py-3.5 font-medium">
                      <Txt k={`col-${i + 1}`} label={`Column ${i + 1} heading`}>
                        {h}
                      </Txt>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="max-md:block">
                {MARKETS.map((m) => (
                  <tr key={m.id} className="border-b border-line last:border-0 max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:gap-y-2.5 max-md:p-5">
                    <th scope="row" className="font-semibold max-md:col-span-2 md:px-5 md:py-3">
                      <Txt k={`${m.id}-name`} label={`${m.name}: market`}>
                        {m.name}
                      </Txt>
                      <Txt k={`${m.id}-countries`} label={`${m.name}: countries`} className="block text-[13px] font-normal text-muted">
                        {m.countries.join(", ")}
                      </Txt>
                    </th>
                    <td className="text-ink-2 max-md:col-span-2 md:px-5 md:py-3">
                      <Txt k="col-2" label="Column 2 heading" className="block text-[13px] text-muted md:hidden">
                        Arrives at
                      </Txt>
                      <Txt k={`${m.id}-port`} label={`${m.name}: arrives at`}>
                        {m.port}
                      </Txt>
                    </td>
                    <td className="text-ink-2 tabular-nums md:px-5 md:py-3">
                      <Txt k="col-3" label="Column 3 heading" className="block text-[13px] text-muted md:hidden">
                        Ocean transit
                      </Txt>
                      <Txt k={`${m.id}-transit`} label={`${m.name}: ocean transit`}>
                        {m.transit}
                      </Txt>
                    </td>
                    <td className="font-semibold md:px-5 md:py-3">
                      <Txt k="col-4" label="Column 4 heading" className="block text-[13px] font-normal text-muted md:hidden">
                        Terms
                      </Txt>
                      <Txt k={`${m.id}-terms`} label={`${m.name}: terms`}>
                        {m.terms.join(" · ")}
                      </Txt>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </SectionScope>

      <DeskNext at={PATH} />
    </>
  );
}
