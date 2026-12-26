import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { DeskNext } from "@/components/buyer/DeskNext";
import { PageLd } from "@/components/JsonLd";
import { ContainerPlanner } from "@/components/buyer/ContainerPlanner";
import { IntroImage } from "@/components/buyer/IntroImage";
import { PageIntro } from "@/components/PageIntro";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { CARTON, CONTAINERS } from "@/lib/buyer-desk";
import { CASES_PER_PALLET, PACK } from "@/lib/products";

const META = {
  title: "Shoe container planner: 20ft, 40ft, 40HC",
  description: "Turn wholesale boot cases into pairs, pallets, volume and the right 20ft, 40ft or 40HC container load. Start from your inquiry list.",
  path: "/container-planner",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

/*
 * The words and photo are the admin panel's to change (Pages → Container planner): each part is a SectionScope. The
 * loads are worked out from the carton and container sizes in lib/buyer-desk.ts, so only their names are words.
 */
const PATH = "/container-planner";

export default function ContainerPlannerPage() {
  return (
    <>
      <PageLd path={META.path} name={META.title} description={META.description} />
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { href: "/buyer-desk", label: "Buyer desk" }, { label: "Container planner" }]}
          title="How many pairs of shoes fit in a container?"
          text={`${CONTAINERS.map((c) => `A ${c.name} holds about ${(c.cases * PACK).toLocaleString("en-US")} pairs`).join(". ")}. Enter your cases, or start from your inquiry list, to see the pallets, the volume and the container that fits.`}
          aside={<IntroImage src="/images/workshop-boxes.webp" alt="An open Chime Long shoe box lined with tissue, ready for packing" />}
        />
      </SectionScope>

      <SectionScope id="planner" path={PATH}>
        <ContainerPlanner />
      </SectionScope>

      <SectionScope id="h-loads" path={PATH}>
        <section aria-labelledby="h-loads" className="mt-sec">
          <SectionHead id="h-loads" title="Cases and pairs per container." sub="Indicative; every quote confirms the exact load." />
          <dl className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["One case", `${PACK} pairs · ${CARTON.cbm} m³ · ${CARTON.kg} kg`],
              ["One pallet", `${CASES_PER_PALLET} cases · ${CASES_PER_PALLET * PACK} pairs`],
              ...CONTAINERS.map((c) => [c.name, `${c.cases} cases · ${(c.cases * PACK).toLocaleString("en-US")} pairs`]),
            ].map(([k, v], i) => (
              <div key={k} className="rounded-card bg-tile p-5">
                <dt className="text-[15px] font-semibold">
                  <Txt k={`load-${i + 1}-name`} label={`Load ${i + 1}: name`}>
                    {k}
                  </Txt>
                </dt>
                <dd className="mt-1 text-[14px] text-ink-2 tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </SectionScope>

      <DeskNext at={PATH} />
    </>
  );
}
