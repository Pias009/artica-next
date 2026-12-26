import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { DeskNext } from "@/components/buyer/DeskNext";
import { IntroImage } from "@/components/buyer/IntroImage";
import { Icon } from "@/components/Icon";
import { PageLd } from "@/components/JsonLd";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { PageIntro } from "@/components/PageIntro";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { SectionText } from "@/components/ui/SectionText";
import { Txt } from "@/components/ui/Txt";
import { REGISTRATION, VERIFY_STEPS } from "@/lib/buyer-desk";
import { COMPANY, tel } from "@/lib/company";

const META = {
  title: "Verify us: check a shoe supplier in China",
  description: "Check Chime Long before you pay: company registration, a live factory tour, a company bank account only, and inspection before the balance.",
  path: "/verify",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

/* Every word and photo here is the admin panel's to change (Pages → Verify us): each part is a SectionScope. */
const PATH = "/verify";

export default function VerifyPage() {
  return (
    <>
      <PageLd path={META.path} name={META.title} description={META.description} />
      <SectionScope id="intro" path={PATH}>
        <PageIntro
          crumbs={[{ href: "/", label: "Home" }, { href: "/buyer-desk", label: "Buyer desk" }, { label: "Verify us" }]}
          title="Check your shoe supplier before you pay."
          text="If you haven't bought from us before, here is every way to check us before the first deposit."
          aside={<IntroImage src="/images/hero-gallery-bg.jpg" alt="Chime Long branded shoe boxes stacked in the studio" />}
        />
      </SectionScope>

      {/* the one rule, first: payment fraud by email is the biggest risk in cross-border buying */}
      <SectionScope id="h-bank" path={PATH}>
        <section aria-labelledby="h-bank" className="rounded-shell bg-brand-soft p-[clamp(24px,5vw,56px)]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-4">
              <Icon name="lock" className="mt-1 size-7! flex-none stroke-[1.4] text-brand" />
              <div>
                <SectionText as="h2" part="title" id="h-bank" className="type-section">
                  We never change bank details <em>by email.</em>
                </SectionText>
                <SectionText part="sub" className="mt-3 max-w-[60ch] text-[17px] text-ink-2">
                  If a message says our account has changed, don&rsquo;t pay. Call us on the number on this page and check first.
                </SectionText>
              </div>
            </div>
            <a href={tel(COMPANY.phone)} className="btn btn-dark flex-none">
              <Icon name="phone" className="size-4" /> {COMPANY.phone}
            </a>
          </div>
        </section>
      </SectionScope>

      <SectionScope id="h-ways" path={PATH}>
        <section aria-labelledby="h-ways" className="mt-sec">
          <SectionHead id="h-ways" title="Four ways to check us." />
          <ol className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFY_STEPS.map((s, i) => (
              <li key={s.title} data-deco="card" className="rounded-card bg-tile p-6">
                <Icon name={s.icon} className="size-6! stroke-[1.4] text-brand" />
                <Txt as="p" k={`way-${i + 1}-title`} label={`Way ${i + 1}: title`} className="mt-6 text-[16px] font-semibold">
                  {s.title}
                </Txt>
                <Txt as="p" k={`way-${i + 1}-text`} label={`Way ${i + 1}: text`} className="mt-1.5 text-[14px] text-ink-2">
                  {s.text}
                </Txt>
              </li>
            ))}
          </ol>
        </section>
      </SectionScope>

      <SectionScope id="h-reg" path={PATH}>
        <section aria-labelledby="h-reg" className="mt-sec grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div>
            <SectionHead id="h-reg" title="Company registration." sub="Ask for the licence itself and we send a copy with your quote." className="mb-6!" />
            <div className="flex flex-wrap gap-2">
              <OpenInquiryButton note="Please send your business licence and company registration." className="btn btn-dark">
                <Txt k="cta-licence" label="Button: request the licence">
                  Request the licence
                </Txt>{" "}
                <Icon name="arrow" />
              </OpenInquiryButton>
              <Link href="/meet" className="btn btn-line">
                <Txt k="cta-tour" label="Button: factory tour">
                  Book a factory tour
                </Txt>
              </Link>
            </div>
          </div>
          <dl className="overflow-hidden rounded-card bg-tile">
            {REGISTRATION.map((r, i) => (
              <div key={r.label} className="grid gap-1 border-b border-line px-5 py-3.5 last:border-0 sm:grid-cols-[220px_1fr]">
                <dt className="text-[14px] text-muted">
                  <Txt k={`reg-${i + 1}-label`} label={`Registration ${i + 1}: label`}>
                    {r.label}
                  </Txt>
                </dt>
                <dd className={r.value ? "text-[15px] font-semibold" : "text-[15px] text-ink-2"}>
                  <Txt k={`reg-${i + 1}-value`} label={`Registration ${i + 1}: value`}>
                    {r.value || "Sent on request"}
                  </Txt>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </SectionScope>

      <DeskNext at={PATH} />
    </>
  );
}
