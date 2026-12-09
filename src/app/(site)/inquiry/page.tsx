import { editableMeta } from "@/lib/content/meta";
import type { Metadata } from "next";
import { InquiryPanel } from "@/components/inquiry/InquiryForm";
import { PageIntro } from "@/components/PageIntro";
import { DeskContact } from "@/components/DeskContact";
import { SectionScope } from "@/components/ui/SectionScope";

export const generateMetadata = (): Promise<Metadata> => editableMeta({
  title: "Inquiry list",
  description: "Review your styles and case quantities, then request the line sheet and wholesale pricing.",
  path: "/inquiry",
  noindex: true,
});

export default function InquiryPage() {
  return (
    <>
      <PageIntro
        crumbs={[{ href: "/", label: "Home" }, { label: "Inquiry list" }]}
        title="Inquiry list"
        text="Set cases per style (minimum 25 cases, 300 pairs), then send once. Wholesale pricing within 24 hours."
      />
      <SectionScope id="form" path="/inquiry">
        <InquiryPanel variant="page" />
      </SectionScope>
      {/* not ready to send a list: leave an email and the desk writes first (the footer's copy steps aside here) */}
      <section aria-label="Talk to the desk" className="mt-sec">
        <DeskContact where="page" />
      </section>
    </>
  );
}
