import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { IntroImage } from "@/components/buyer/IntroImage";
import { ShipToPicker } from "@/components/buyer/ShipToPicker";
import { PageIntro } from "@/components/PageIntro";
import { ArrowLink, SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { MARKETS } from "@/lib/buyer-desk";

export const generateMetadata = (): Promise<Metadata> =>
  editableMeta({
    title: "Wholesale footwear shipping by country",
    description:
      "Port, transit time, trade terms (DDP, FOB, EXW) and import rules for wholesale footwear shipped to North America, Europe, the UK, the Middle East and Australia.",
    path: "/ship-to",
  });

/*
 * The words and photo are the admin panel's to change (Pages → Ships to your country): each part is a SectionScope,
 * the trade-lane table included. The country picker is a tool fed by lib/buyer-desk.ts MARKETS.
 */
const PATH = "/ship-to";

export default function ShipToPage() {
  return (
    <>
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
            <table className="w-full min-w-[640px] text-left text-[15px]">
              <caption className="sr-only">Markets, arrival ports, ocean transit and trade terms</caption>
              <thead>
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
              <tbody>
                {MARKETS.map((m) => (
                  <tr key={m.id} className="border-b border-line last:border-0">
                    <th scope="row" className="px-5 py-3 font-semibold">
                      <Txt k={`${m.id}-name`} label={`${m.name}: market`}>
                        {m.name}
                      </Txt>
                      <Txt k={`${m.id}-countries`} label={`${m.name}: countries`} className="block text-[13px] font-normal text-muted">
                        {m.countries.join(", ")}
                      </Txt>
                    </th>
                    <td className="px-5 py-3 text-ink-2">
                      <Txt k={`${m.id}-port`} label={`${m.name}: arrives at`}>
                        {m.port}
                      </Txt>
                    </td>
                    <td className="px-5 py-3 text-ink-2 tabular-nums">
                      <Txt k={`${m.id}-transit`} label={`${m.name}: ocean transit`}>
                        {m.transit}
                      </Txt>
                    </td>
                    <td className="px-5 py-3 font-semibold">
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
    </>
  );
}
