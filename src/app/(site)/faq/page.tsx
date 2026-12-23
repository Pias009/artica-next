import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { Icon } from "@/components/Icon";
import { JsonLd, PageLd } from "@/components/JsonLd";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { AskInquiryButton } from "@/components/inquiry/AskInquiry";
import { SectionScope } from "@/components/ui/SectionScope";
import { SectionText } from "@/components/ui/SectionText";
import { Txt } from "@/components/ui/Txt";
import { COMPANY } from "@/lib/company";
import { pageCopy } from "@/lib/content/live";
import { FAQ } from "@/lib/faq";
import { LEAD_DAYS } from "@/lib/buyer-desk";
import { MOQ_CASES, MOQ_PAIRS, PACK } from "@/lib/products";

const META = {
  title: "Wholesale footwear FAQ: MOQ, samples, payment",
  description: `Answers for wholesale footwear buyers: ${MOQ_PAIRS}-pair MOQ, samples, payment terms, Net 30, letters of credit, DDP and FOB shipping, and defects.`,
  path: "/faq",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

const CATEGORIES = FAQ;

/*
 * Every word here is the admin panel's to change (Pages → Buyer FAQ): each category is a section ("faq-1"…) whose
 * questions and answers are fields ("q-1", "a-1"…), and the help box and quick reference are sections of their own.
 */
const PATH = "/faq";

/** The questions and answers as the page shows them (the admin's words where written), for search and AI answer engines. */
const faqSchema = () => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: CATEGORIES.flatMap((c, i) =>
    c.faqs.map((f, j) => ({
      "@type": "Question",
      name: pageCopy(PATH, `faq-${i + 1}.q-${j + 1}`) ?? f.q,
      acceptedAnswer: { "@type": "Answer", text: pageCopy(PATH, `faq-${i + 1}.a-${j + 1}`) ?? f.a },
    })),
  ),
});

export default function FaqPage() {
  // the trade desk's details (Settings → Contact); the links follow whatever the admin writes in their place
  const email = pageCopy(PATH, "help.email") ?? COMPANY.email.general;
  const phone = pageCopy(PATH, "help.phone") ?? COMPANY.phone;
  return (
    <>
      <PageLd path={META.path} name={META.title} description={META.description} />
      <JsonLd data={faqSchema()} />
      <PageIntro
        crumbs={[{ href: "/", label: "Home" }, { label: "Buyer FAQ" }]}
        eyebrow="Buyer FAQ"
        title="Wholesale footwear FAQ."
        text={`The minimum is ${MOQ_PAIRS} pairs per style, samples take about ${LEAD_DAYS.samples} days and production about ${LEAD_DAYS.bulk}. The answers below cover payment, shipping and the rest.`}
      />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
        {/* the answers: one reading column, a category per section */}
        <div className="grid gap-3.5">
          {CATEGORIES.map((cat, i) => (
            <SectionScope key={cat.name} id={`faq-${i + 1}`} path={PATH}>
              <section aria-labelledby={`h-faq-${i}`} className="rounded-shell bg-tile p-[clamp(24px,3.4vw,44px)]">
                <SectionText
                  as="h2"
                  part="title"
                  id={`h-faq-${i}`}
                  className="font-headline text-[clamp(24px,2.4vw,30px)] leading-tight font-semibold tracking-[-0.015em]"
                >
                  {cat.name}
                </SectionText>
                <div className="mt-5 divide-y divide-line border-t border-line">
                  {cat.faqs.map((faq, j) => (
                    <div key={faq.q} className="py-5 last:pb-0">
                      <Txt as="h3" k={`q-${j + 1}`} label={`Question ${j + 1}`} className="text-[17px] font-semibold tracking-[-0.005em]">
                        {faq.q}
                      </Txt>
                      <Txt as="p" k={`a-${j + 1}`} label={`Answer ${j + 1}`} className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-ink-2">
                        {faq.a}
                      </Txt>
                    </div>
                  ))}
                </div>
              </section>
            </SectionScope>
          ))}
        </div>

        {/* help and the key numbers, kept in view while reading */}
        <aside className="grid gap-3.5 lg:sticky lg:top-28">
          <SectionScope id="help" path={PATH}>
            <div data-deco="card" className="rounded-shell bg-studio p-7">
              <Txt as="p" k="eyebrow" label="Small label" className="eyebrow">
                Trade desk
              </Txt>
              <SectionText as="h2" part="title" className="mt-3 font-headline text-[24px] leading-tight font-semibold tracking-[-0.01em]">
                Question not listed here?
              </SectionText>
              <SectionText part="sub" className="mt-2 text-[15px] leading-relaxed text-ink-2">
                Our wholesale accounts team replies to trade inquiries within 24 hours.
              </SectionText>
              <div className="mt-5 grid gap-1 border-t border-line pt-3 text-[14px]">
                <a href={`mailto:${email.trim()}`} className="inline-flex min-h-10 items-center gap-2.5 font-semibold hover:text-brand">
                  <Icon name="mail" className="size-4 text-muted" />
                  <Txt k="email" label="Email address">
                    {COMPANY.email.general}
                  </Txt>
                </a>
                <a href={`tel:${phone.replace(/\([^)]*[a-z][^)]*\)/gi, "").replace(/[^\d+]/g, "")}`} className="inline-flex min-h-10 items-center gap-2.5 text-ink-2 hover:text-brand">
                  <Icon name="phone" className="size-4 text-muted" />
                  <Txt k="phone" label="Phone number">
                    {COMPANY.phone}
                  </Txt>
                </a>
              </div>
              <OpenInquiryButton className="btn btn-dark mt-5 w-full">
                <Txt k="cta" label="Button: contact the team">
                  Contact the accounts team
                </Txt>{" "}
                <Icon name="arrow" />
              </OpenInquiryButton>
              <AskInquiryButton className="btn btn-line mt-2 w-full" />
            </div>
          </SectionScope>

          <SectionScope id="reference" path={PATH}>
            <div className="rounded-shell bg-tile p-7">
              <SectionText as="p" part="title" className="type-label text-muted">
                Quick reference
              </SectionText>
              <dl className="mt-3 divide-y divide-line text-[14px]">
                {[
                  ["Standard MOQ", `${MOQ_PAIRS} pairs (${MOQ_CASES} cases)`],
                  ["Case pack", `${PACK} pairs per case`],
                  ["Sample dispatch", "10 business days"],
                  ["Bulk production", "45 business days"],
                ].map(([k, v], i) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-ink-2">
                      <Txt k={`ref-${i + 1}-label`} label={`Fact ${i + 1}: label`}>
                        {k}
                      </Txt>
                    </dt>
                    <dd className="text-right font-semibold">
                      <Txt k={`ref-${i + 1}-value`} label={`Fact ${i + 1}: value`}>
                        {v}
                      </Txt>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </SectionScope>
        </aside>
      </div>
    </>
  );
}
