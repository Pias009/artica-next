import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { PageLd } from "@/components/JsonLd";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { Icon, type IconName } from "@/components/Icon";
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

const SHOWROOMS: {
  city: string;
  type: string;
  address: string;
  notes: string;
  hours: string;
  icon: IconName;
}[] = [
  {
    city: "Guangzhou showroom",
    type: "Sales and samples",
    address: "Guangzhou, China · the exact address comes with your appointment",
    notes: "The full range on display, with size runs to try on. We meet you here and arrange the factory visits.",
    hours: "Mon–Fri, 9:00–18:00 China time, by appointment",
    icon: "pin",
  },
  {
    city: "Partner factories",
    type: "Production and quality",
    address: "Guangdong, China",
    notes: "Cutting, stitching, lasting and packing on the floors we work with. You or your own inspector are welcome on the line.",
    hours: "Visits arranged by the trade desk",
    icon: "shield",
  },
  {
    city: "Export shipping",
    type: "Freight and customs",
    address: "From the ports of Ningbo or Shanghai",
    notes: "Containers loaded and checked at the port, with customs papers and the inspection report sent to you before sailing.",
    hours: "Mon–Sat, 8:30–18:30 China time",
    icon: "truck",
  },
];

const DEPARTMENTS = [
  {
    role: "Retail accounts and line sheets",
    desc: "For independent boutiques, department stores, and e-commerce stockists ordering existing catalog styles.",
  },
  {
    role: "Private label and OEM projects",
    desc: "For custom tooling, private-label branding, custom Pantone dyeing, and exclusive last development.",
  },
  {
    role: "Freight, customs and DDP tracking",
    desc: "Container manifests, Bill of Lading releases, import customs entry numbers in your country, and dock scheduling.",
  },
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
        eyebrow="Commercial trade inquiries"
        title="Talk to the trade desk."
        text="Showroom visits, samples, line sheets or a shipment on the water: one team, a reply within 24 hours."
      />

      {/* Showrooms: the first section after the intro, so the intro's own margin is the gap */}
      <SectionScope id="h-hubs" path={PATH}>
        <section aria-labelledby="h-hubs">
          <SectionHead
            id="h-hubs"
            eyebrow="Physical hubs"
            title={
              <>
                Showroom, factories <em>and port.</em>
              </>
            }
            right={
              <Txt as="p" k="note" label="Note beside the heading" className="type-label text-muted">
                Trade buyers only · by appointment
              </Txt>
            }
          />
          <ul className="grid gap-3.5 lg:grid-cols-3">
            {SHOWROOMS.map((s, i) => (
              <li key={s.city} className="flex flex-col rounded-card bg-tile p-6">
                <span className="flex items-center justify-between gap-3">
                  <Icon name={s.icon} className="size-6! stroke-[1.4] text-brand" />
                  <Txt k={`hub-${i + 1}-type`} label={`Place ${i + 1}: what it's for`} className="type-label text-muted">
                    {s.type}
                  </Txt>
                </span>
                <Txt
                  as="h3"
                  k={`hub-${i + 1}-name`}
                  label={`Place ${i + 1}: name`}
                  className="mt-6 font-headline text-[24px] leading-tight font-semibold tracking-[-0.01em]"
                >
                  {s.city}
                </Txt>
                <Txt as="p" k={`hub-${i + 1}-address`} label={`Place ${i + 1}: address`} className="mt-2 text-[15px] font-semibold">
                  {s.address}
                </Txt>
                <Txt as="p" k={`hub-${i + 1}-notes`} label={`Place ${i + 1}: notes`} className="mt-1.5 flex-1 text-[14px] leading-relaxed text-ink-2">
                  {s.notes}
                </Txt>
                <p className="mt-6 flex items-center gap-2 border-t border-line pt-4 text-[14px] text-ink-2">
                  <Icon name="clock" className="size-4 text-muted" />
                  <Txt k={`hub-${i + 1}-hours`} label={`Place ${i + 1}: hours`}>
                    {s.hours}
                  </Txt>
                </p>
              </li>
            ))}
          </ul>
        </section>
      </SectionScope>

      {/* Department contacts */}
      <SectionScope id="h-directory" path={PATH}>
        <section aria-labelledby="h-directory" className="mt-sec">
          <SectionHead
            id="h-directory"
            eyebrow="Directory"
            title={
              <>
                Reach the right <em>department.</em>
              </>
            }
          />
          <ul className="grid gap-3.5 md:grid-cols-3">
            {DEPARTMENTS.map((d, i) => (
              <li key={d.role} className="flex flex-col rounded-card bg-tile p-6">
                <Txt as="h3" k={`dept-${i + 1}-name`} label={`Department ${i + 1}: name`} className="text-[16px] font-semibold">
                  {d.role}
                </Txt>
                <Txt as="p" k={`dept-${i + 1}-text`} label={`Department ${i + 1}: who it's for`} className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
                  {d.desc}
                </Txt>
                <div className="mt-5 grid gap-1 border-t border-line pt-3 text-[14px]">
                  <a href={`mailto:${reach[i].email}`} className="inline-flex min-h-10 items-center gap-2.5 font-semibold hover:text-brand">
                    <Icon name="mail" className="size-4 text-muted" />
                    <Txt k={`dept-${i + 1}-email`} label={`Department ${i + 1}: email`}>
                      {COMPANY.email.general}
                    </Txt>
                  </a>
                  <a href={`tel:${reach[i].tel}`} className="inline-flex min-h-10 items-center gap-2.5 text-ink-2 hover:text-brand">
                    <Icon name="phone" className="size-4 text-muted" />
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

      <SectionScope id="h-walkthrough" path={PATH}>
        <ClosingBand
          id="h-walkthrough"
          eyebrow="Digital showroom preview"
          title="Book a one-to-one virtual walkthrough."
          text="Can't visit Guangzhou? Our accounts team hosts a 20-minute private video call to show samples, leather swatches and case-pack curves."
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
