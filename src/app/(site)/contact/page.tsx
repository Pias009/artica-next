import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { PageLd } from "@/components/JsonLd";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Icon, type IconName } from "@/components/Icon";
import { AnimatedLogo } from "@/components/contact/AnimatedLogo";
import { OfficeClock } from "@/components/contact/OfficeClock";
import { Places, type Place } from "@/components/contact/Places";
import { OpenInquiryButton } from "@/components/OpenInquiryButton";
import { AskInquiryButton } from "@/components/inquiry/AskInquiry";
import { ClosingBand } from "@/components/ui/ClosingBand";
import { SectionHead } from "@/components/ui/SectionHead";
import { SectionScope } from "@/components/ui/SectionScope";
import { Txt } from "@/components/ui/Txt";
import { COMPANY } from "@/lib/company";
import { pageCopy } from "@/lib/content/live";

/** The page's own search title and description; the admin panel (Pages) can write over both. */
const META = {
    title: "Contact the wholesale trade desk",
    description: "Contact the Chime Long trade desk for wholesale pricing, line sheets, samples and showroom appointments. Replies within 24 hours.",
    path: "/contact",
  };

export const generateMetadata = (): Promise<Metadata> => editableMeta(META);

const PLACES: Place[] = [
  {
    city: "Guangzhou showroom",
    type: "Sales and samples",
    address: "Guangzhou, China",
    notes: "Try on the full range. By appointment.",
    hours: "Mon–Fri, 9:00–18:00",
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
    hours: "Mon–Sat, 8:30–18:30",
    icon: "truck",
  },
];

const DEPARTMENTS: { role: string; icon: IconName }[] = [
  { role: "Retail and line sheets", icon: "mail" },
  { role: "Private label and OEM", icon: "shield" },
  { role: "Freight and customs", icon: "truck" },
];

/* Every word here is the admin panel's to change (Pages → Contact): each part is a SectionScope. */
const PATH = "/contact";

/** A phone number as a tel: link: the digits and +, an extension after a comma ("ext. 2" → ",2"). */
const telOf = (phone: string) => {
  const [main, ext] = phone.split(/\s*ext\.?\s*/i);
  const digits = main.replace(/\([^)]*[a-z][^)]*\)/gi, "").replace(/[^\d+]/g, "");
  return ext ? `${digits},${ext.replace(/\D/g, "")}` : digits;
};

export default function ContactPage() {
  // every department shares the trade desk's email and phone (Settings → Contact) unless the admin writes its own here
  const reach = DEPARTMENTS.map((_, i) => ({
    email: (pageCopy(PATH, `h-directory.dept-${i + 1}-email`) ?? COMPANY.email.general).trim(),
    tel: telOf(pageCopy(PATH, `h-directory.dept-${i + 1}-phone`) || COMPANY.phone),
  }));
  return (
    <>
      <PageLd type="ContactPage" path={META.path} name={META.title} description={META.description} />
      <PageIntro
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact and showrooms" }]}
        title="Let's talk boots."
        text="We reply within 24 hours."
        aside={
          <div className="min-w-0 rounded-shell bg-white p-[clamp(20px,4vw,48px)] shadow-soft">
            <AnimatedLogo />
          </div>
        }
      >
        <OfficeClock />
      </PageIntro>

      {/* The departments first: writing or calling is what most visitors came to do. */}
      <SectionScope id="h-directory" path={PATH}>
        <section aria-labelledby="h-directory">
          <SectionHead
            id="h-directory"
            title={
              <>
                Write or <em>call.</em>
              </>
            }
          />
          <ul className="grid gap-3.5 md:grid-cols-3">
            {DEPARTMENTS.map((d, i) => (
              <li key={d.role} className="group flex flex-col rounded-card bg-tile p-6 transition-[translate,box-shadow] duration-300 hover:shadow-float motion-safe:hover:-translate-y-1.5">
                <span className="grid size-14 place-items-center rounded-full bg-white text-brand transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                  <Icon name={d.icon} className="size-6!" />
                </span>
                <Txt as="h3" k={`dept-${i + 1}-name`} label={`Department ${i + 1}: name`} className="mt-5 flex-1 font-headline text-[22px] leading-tight font-semibold">
                  {d.role}
                </Txt>
                <div className="mt-6 grid gap-2">
                  <a href={`mailto:${reach[i].email}`} className="btn btn-dark min-w-0 px-4">
                    <Icon name="mail" className="size-4" />
                    <Txt k={`dept-${i + 1}-email`} label={`Department ${i + 1}: email`} className="truncate">
                      {COMPANY.email.general}
                    </Txt>
                  </a>
                  <a href={`tel:${reach[i].tel}`} className="btn btn-line px-4">
                    <Icon name="phone" className="size-4" />
                    <Txt k={`dept-${i + 1}-phone`} label={`Department ${i + 1}: phone`}>
                      {COMPANY.phone}
                    </Txt>
                  </a>
                </div>
              </li>
            ))}
          </ul>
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
          eyebrow="By video call"
          title="Can't visit? See it on video."
          text="20 minutes: samples, leather and sizes."
          action={
            <div className="flex flex-none flex-col items-start gap-2 md:items-end">
              <OpenInquiryButton className="btn bg-white text-ink hover:bg-white/85">
                <Txt k="cta-book" label="Button: book a walkthrough">
                  Book a walkthrough
                </Txt>{" "}
                <Icon name="arrow" />
              </OpenInquiryButton>
              <AskInquiryButton className="btn flex-none text-white ring-1 ring-white/30 hover:bg-white/10" />
              <Link
                href="/catalog"
                className="inline-flex min-h-11 items-center text-[14px] font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"
              >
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
