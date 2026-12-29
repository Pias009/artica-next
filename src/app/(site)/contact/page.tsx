import "./contact.css";
import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { PageLd } from "@/components/JsonLd";
import Link from "next/link";
import { Fragment } from "react";
import { PageIntro } from "@/components/PageIntro";
import { Icon, type IconName } from "@/components/Icon";
import { AskForm } from "@/components/contact/AskForm";
import { AskLink } from "@/components/contact/AskLink";
import { CopyButton } from "@/components/contact/CopyButton";
import { LiquidStage } from "@/components/contact/LiquidStage";
import { Places, type Place } from "@/components/contact/Places";
import { Roadmap } from "@/components/contact/Roadmap";
import { StepArt, type StepKind } from "@/components/contact/StepArt";
import { ClosingBand } from "@/components/ui/ClosingBand";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { COMPANY, whatsappLink } from "@/lib/company";
import { MOQ_PAIRS } from "@/lib/products";
import { FOOTER, words } from "@/lib/site-words";

/** The page's own search title and description; the admin panel (Pages) can write over both. */
const META = {
  title: "Contact the wholesale trade desk",
  description: "Contact the Chime Long trade desk for wholesale pricing, line sheets, samples and showroom appointments. A real person replies within one working day.",
  path: "/contact",
};

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

const PLACES: Place[] = [
  {
    city: "Guangzhou showroom",
    type: "Sales and samples",
    address: "Guangzhou, China",
    notes: "Try on the full range. By appointment.",
    hours: "Mon–Fri, 9:00–18:00 China time",
    icon: "pin",
  },
  {
    city: "Partner factories",
    type: "Production and quality",
    address: "Guangdong, China",
    notes: "Watch your boots being made, or send your inspector.",
    hours: "Visits arranged by us",
    icon: "shield",
  },
  {
    city: "Export shipping",
    type: "Freight and customs",
    address: "Ningbo or Shanghai",
    notes: "Containers checked at the port, papers sent before sailing.",
    hours: "Mon–Sat, 8:30–18:30 China time",
    icon: "truck",
  },
];

const STEPS: { title: string; text: string; art: StepKind }[] = [
  { title: "We answer your questions", text: "Someone at our Guangzhou desk writes to you within one working day.", art: "letter" },
  { title: "You try the samples", text: "They're ready in 10 days, so you can check the leather and the fit.", art: "boot" },
  { title: "You order when you're happy", text: `From ${MOQ_PAIRS} pairs per style.`, art: "boxes" },
];

/* Every word here is the admin panel's to change (Pages → Contact): each part is a SectionScope. */
const PATH = "/contact";

/** A phone number as a tel: link: the digits and +, an extension after a comma ("ext. 2" → ",2"). */
const telOf = (phone: string) => {
  const [main, ext] = phone.split(/\s*ext\.?\s*/i);
  const digits = main.replace(/\([^)]*[a-z][^)]*\)/gi, "").replace(/[^\d+]/g, "");
  return ext ? `${digits},${ext.replace(/\D/g, "")}` : digits;
};

/*
 * One job: a buyer sends an inquiry. The form is the first thing on the page and every other button leads back to it
 * with its choice made (AskLink); writing, chatting and calling follow for those who would rather. No season theme.
 */
export default function ContactPage() {
  const email = COMPANY.email.general;
  const phone = COMPANY.phone;
  // the footer's WhatsApp chat, by the same rule: the admin's link, else the WhatsApp number, else the phone
  const w = words(FOOTER);
  const whatsapp =
    w["show-link-whatsapp"] === "off" ? "" : w["link-whatsapp"] || whatsappLink() || (phone ? `https://wa.me/${phone.replace(/\D/g, "")}` : "");

  const channels: { k: string; label: string; value: string; href: string; icon: IconName; copy?: string }[] = [
    { k: "email", label: "Email", value: email, href: `mailto:${email}`, icon: "mail", copy: "Copy the email address" },
    ...(whatsapp ? [{ k: "whatsapp", label: "WhatsApp", value: "Start a chat", href: whatsapp, icon: "whatsapp" as const }] : []),
    ...(phone ? [{ k: "phone", label: "Phone", value: phone, href: `tel:${telOf(phone)}`, icon: "phone" as const, copy: "Copy the phone number" }] : []),
  ];

  return (
    <>
      <LiquidStage />
      <PageLd type="ContactPage" path={META.path} name={META.title} description={META.description} />
      <PageIntro
        tone="clear"
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact and showrooms" }]}
        title="Let's talk boots."
        text="Three quick steps, and a real person writes back."
        aside={
          <SectionScope id="ask" path={PATH}>
            <AskForm whatsapp={whatsapp} />
          </SectionScope>
        }
      >
        <SectionScope id="road" path={PATH}>
          <Roadmap />
        </SectionScope>
      </PageIntro>

      <SectionScope id="h-directory" path={PATH}>
        <section aria-labelledby="h-directory" className="mt-[clamp(40px,5vw,72px)]">
          <SectionHead
            id="h-directory"
            title={
              <>
                Rather write or <em>call?</em>
              </>
            }
          />
          <ul className="grid gap-4 md:grid-cols-3">
            {channels.map((c) => {
              const web = c.href.startsWith("http");
              return (
                <li key={c.k} data-lq-light className="lq lq-lift flex items-center gap-1 py-2 pr-3 pl-[clamp(18px,2vw,26px)]">
                  <a href={c.href} {...(web && { target: "_blank", rel: "noopener noreferrer" })} className="group flex min-h-20 min-w-0 flex-1 items-center gap-4">
                    <Icon name={c.icon} className="size-6! text-brand" />
                    <span className="min-w-0">
                      <Txt k={`${c.k}-label`} label={`${c.label}: label`} className="block text-[14px] text-ink-2">
                        {c.label}
                      </Txt>
                      <span className="block font-headline text-[clamp(17px,1.5vw,21px)] leading-tight font-semibold underline-offset-4 [overflow-wrap:anywhere] group-hover:underline">
                        {c.k === "whatsapp" ? (
                          <Txt k="whatsapp-value" label="WhatsApp: line">
                            {c.value}
                          </Txt>
                        ) : (
                          // in a narrow card an email breaks after its @, never mid-word
                          c.value.split(/(?<=@)/).map((part, i) => (
                            <Fragment key={part}>
                              {i > 0 && <wbr />}
                              {part}
                            </Fragment>
                          ))
                        )}
                      </span>
                      {web && <span className="sr-only">(opens in a new tab)</span>}
                    </span>
                  </a>
                  {c.copy && <CopyButton text={c.value} label={c.copy} />}
                </li>
              );
            })}
          </ul>
        </section>
      </SectionScope>

      <SectionScope id="h-next" path={PATH}>
        <section aria-labelledby="h-next" className="mt-sec">
          <SectionHead
            id="h-next"
            title={
              <>
                After you <em>send it.</em>
              </>
            }
          />
          <ol className="relative grid gap-14 md:grid-cols-3 md:gap-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="lq-step relative max-md:flex max-md:items-center max-md:gap-5">
                <StepArt kind={s.art} />
                <div>
                  <Txt as="h3" k={`step-${i + 1}-title`} label={`Step ${i + 1}: title`} className="font-headline text-[22px] leading-tight font-semibold md:mt-5">
                    {s.title}
                  </Txt>
                  <Txt as="p" k={`step-${i + 1}-text`} label={`Step ${i + 1}: text`} className="mt-2 max-w-[34ch] text-[16px] text-ink-2">
                    {s.text}
                  </Txt>
                </div>
              </li>
            ))}
          </ol>
          {/* the end of the road: back to the form */}
          <div data-lq-light className="lq mt-10 flex flex-col items-start gap-5 p-[clamp(20px,2.6vw,32px)] md:flex-row md:items-center md:justify-between">
            <Txt as="p" k="last-line" label="Last line" className="font-headline text-[clamp(21px,2vw,27px)] leading-tight font-semibold">
              It starts with one short message.
            </Txt>
            <AskLink want="prices" className="btn lq-btn h-14 flex-none px-7 text-[16px] max-md:w-full">
              <span className="relative">
                <Txt k="last-button" label="Button: to the form">
                  Get my prices
                </Txt>
              </span>
              <Icon name="arrow" className="relative" />
            </AskLink>
          </div>
        </section>
      </SectionScope>

      <SectionScope id="h-hubs" path={PATH}>
        <section aria-labelledby="h-hubs" className="mt-sec">
          <SectionHead
            id="h-hubs"
            title={
              <>
                Come and <em>see us.</em>
              </>
            }
          />
          <Places places={PLACES} />
        </section>
      </SectionScope>

      <SectionScope id="h-walkthrough" path={PATH}>
        <ClosingBand
          id="h-walkthrough"
          title="Can't visit? See it on video."
          text="20 minutes: samples, leather and sizes."
          action={
            <div className="flex flex-none flex-col items-start gap-2 md:items-end">
              <AskLink want="video" className="btn bg-white text-ink hover:bg-white/85">
                <Txt k="cta-book" label="Button: ask for a video call">
                  Ask for a video call
                </Txt>{" "}
                <Icon name="arrow" />
              </AskLink>
              <Link href="/catalog" className="inline-flex min-h-11 items-center text-[14px] font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline">
                <Txt k="cta-catalog" label="Link: browse the catalog">
                  Browse the catalog first
                </Txt>
              </Link>
            </div>
          }
        />
      </SectionScope>
    </>
  );
}
