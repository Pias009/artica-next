import { SectionScope } from "./ui/SectionScope";
import { SectionText } from "./ui/SectionText";
import { Txt } from "./ui/Txt";
import { fill, SMALL, words } from "@/lib/site-words";

/**
 * A legal page's body: numbered sections of plain paragraphs, set for reading. With `path`, every clause is its own
 * section in the admin panel (Pages → the page → "1. Trade buyers only"…): its heading and each paragraph can be
 * rewritten, and the clause hidden. The "last updated" date is editable too.
 */
export function LegalText({ updated, sections, path }: { updated: string; sections: { title: string; body: string[] }[]; path?: string }) {
  const clauses = sections.map((s, i) => (
    <section key={s.title} aria-labelledby={`legal-${i}`}>
      <h2 className="text-[22px] font-semibold tracking-[-0.01em]">
        {i + 1}.{" "}
        <SectionText as="span" part="title" id={`legal-${i}`}>
          {s.title}
        </SectionText>
      </h2>
      {s.body.map((p, j) => (
        <Txt key={p} as="p" k={`para-${j + 1}`} label={`Paragraph ${j + 1}`} className="mt-3 text-[16px] leading-[1.65] text-ink-2">
          {p}
        </Txt>
      ))}
    </section>
  ));
  return (
    <div className="wrap">
      {path ? (
        <SectionScope id="updated" path={path}>
          <p className="text-[14px] text-muted">
            <Txt k="label" label="Words before the date">
              Last updated
            </Txt>{" "}
            <Txt k="date" label="Date last updated">
              {updated}
            </Txt>
          </p>
        </SectionScope>
      ) : (
        <p className="text-[14px] text-muted">{fill(words(SMALL).updated, { date: updated })}</p>
      )}
      <div className="mt-8 grid max-w-[760px] gap-10">
        {path
          ? clauses.map((c, i) => (
              <SectionScope key={c.key} id={`clause-${i + 1}`} path={path}>
                {c}
              </SectionScope>
            ))
          : clauses}
      </div>
    </div>
  );
}
