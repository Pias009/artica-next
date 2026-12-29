import { EditableImage } from "../ui/SectionData";
import { SectionText } from "../ui/SectionText";
import { Txt } from "../ui/Txt";
import type { AboutPhoto } from "@/lib/about-photos";

export type Step = { photo: AboutPhoto; title: string; text: string };

const pad = (i: number) => String(i + 1).padStart(2, "0");

/**
 * How a pair is made, as a compact list: a small card per step (photo, number, name, one line), two columns on wide
 * screens and one on phones, so the whole process reads at a glance without a tall run of photos. Inside a SectionScope
 * every word and photo is the admin's to change (Pages), each step by its photo's slug.
 */
export function ProcessSteps({ steps }: { steps: Step[] }) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionText as="h2" part="title" id="h-steps" className="type-section">
            From leather to carton.
          </SectionText>
          <SectionText part="sub" className="mt-4 max-w-[56ch] text-[17px] leading-relaxed text-ink-2">
            Eight steps at the factories we work with, each one followed by our production and quality team from the first cut to the sealed container.
          </SectionText>
        </div>
      </div>
      <ol className="loop-steps mt-10 grid gap-3 md:grid-cols-2">
        {steps.map((s, i) => (
          <li key={s.photo.slug} className="group grid grid-cols-[112px_minmax(0,1fr)] items-center gap-4 rounded-card bg-tile p-2.5 pr-5 sm:grid-cols-[136px_minmax(0,1fr)]">
            <span className="relative block aspect-[4/3] overflow-hidden rounded-ph bg-photo">
              <EditableImage
                k={s.photo.slug}
                label={`Step ${i + 1} photo`}
                src={s.photo.src}
                alt={s.photo.alt}
                fill
                sizes="136px"
                className="object-cover transition-transform duration-500 ease-soft group-hover:scale-[1.06]"
              />
            </span>
            <span className="min-w-0 py-1">
              <span className="flex items-baseline gap-2.5">
                <span className="step-mark inline-block rounded-full text-[13px] font-semibold text-brand tabular-nums">{pad(i)}</span>
                <Txt k={`title-${s.photo.slug}`} label={`Step ${i + 1}: name`} className="text-[16px] font-semibold">
                  {s.title}
                </Txt>
              </span>
              <Txt k={`text-${s.photo.slug}`} label={`Step ${i + 1}: text`} className="mt-1 block text-[14px] leading-relaxed text-ink-2">
                {s.text}
              </Txt>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
