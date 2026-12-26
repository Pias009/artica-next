import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { DeskNext } from "@/components/buyer/DeskNext";
import { PageLd } from "@/components/JsonLd";
import { IntroImage } from "@/components/buyer/IntroImage";
import { Icon } from "@/components/Icon";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { PageIntro } from "@/components/PageIntro";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { DOCUMENTS, QUALITY_STEPS } from "@/lib/buyer-desk";

/** The page's own search title and description; the admin panel (Pages) can write over both. */
const META = {
    title: "Footwear quality control and test reports",
    description: "How every pair of Chime Long wholesale footwear is checked, from materials to final inspection, and the test reports buyers can request.",
    path: "/quality",
  };

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

/* Every word and photo here is the admin panel's to change (Pages → Quality and documents): each part is a SectionScope. */
const PATH = "/quality";

export default function QualityPage() {
  return (
    <>
      <PageLd path={META.path} name={META.title} description={META.description} />
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { href: "/buyer-desk", label: "Buyer desk" }, { label: "Quality and documents" }]}
          title="Footwear quality control at every step, before it ships."
          text="From the leather coming in to the last carton going out, and the papers your import needs."
          aside={
            <IntroImage
              src="/images/p04-men-leather-winter-lace-up-zip-view.webp"
              alt="Men's black leather winter boot, zip side: stitching, padded collar and lugged sole"
              fit="contain"
            />
          }
        />
      </SectionScope>

      <SectionScope id="h-steps" path={PATH}>
        <section aria-labelledby="h-steps">
          <SectionHead id="h-steps" title="How each order is checked." />
          <ol className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {QUALITY_STEPS.map((s, i) => (
              <li key={s.title} data-deco="card" className="rounded-card bg-tile p-5">
                <span className="flex items-center gap-3">
                  <Icon name={s.icon} className="size-6! stroke-[1.4] text-brand" />
                  <span className="text-[13px] font-semibold text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <Txt as="p" k={`step-${i + 1}-title`} label={`Step ${i + 1}: title`} className="mt-6 text-[16px] font-semibold">
                  {s.title}
                </Txt>
                <Txt as="p" k={`step-${i + 1}-text`} label={`Step ${i + 1}: text`} className="mt-1.5 text-[14px] text-ink-2">
                  {s.text}
                </Txt>
              </li>
            ))}
          </ol>
        </section>
      </SectionScope>

      <SectionScope id="h-docs" path={PATH}>
        <section aria-labelledby="h-docs" className="mt-sec">
          <SectionHead
            id="h-docs"
            title={
              <>
                Ask for the papers <em>your import needs.</em>
              </>
            }
            sub="Tell us the styles and the market, and the trade desk sends what applies to your order."
          />
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {DOCUMENTS.map((d, i) => (
              <li key={d.title} className="flex items-center justify-between gap-4 rounded-card bg-tile p-5">
                <span>
                  <Txt as="b" k={`doc-${i + 1}-title`} label={`Document ${i + 1}: name`} className="block text-[15px] font-semibold">
                    {d.title}
                  </Txt>
                  <Txt k={`doc-${i + 1}-for`} label={`Document ${i + 1}: what it's for`} className="block text-[13px] text-muted">
                    {d.for}
                  </Txt>
                </span>
                <OpenInquiryButton
                  note={`Document request: ${d.title} (${d.for}).`}
                  className="btn btn-line h-11! flex-none px-5! text-[14px]!"
                  aria-label={`Ask for the ${d.title}`}
                >
                  <Txt k="doc-ask" label="Button: ask for a document">
                    Ask
                  </Txt>
                </OpenInquiryButton>
              </li>
            ))}
          </ul>
        </section>
      </SectionScope>

      <DeskNext at={PATH} />
    </>
  );
}
