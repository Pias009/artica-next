import Image from "next/image";
import type { AboutPhoto } from "@/lib/about-photos";

export type Step = { photo: AboutPhoto; title: string; text: string };

const pad = (i: number) => String(i + 1).padStart(2, "0");

/**
 * How a pair is made, as a compact list: a small card per step (photo, number, name, one line), two columns on wide
 * screens and one on phones, so the whole process reads at a glance without a tall run of photos.
 */
export function ProcessSteps({ steps }: { steps: Step[] }) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="h-steps" className="type-section">
            From leather to carton.
          </h2>
          <p className="mt-4 max-w-[56ch] text-[17px] leading-relaxed text-ink-2">
            Seven steps at the factories we work with, each one followed by our production and quality team from the first cut to the sealed container.
          </p>
        </div>
      </div>
      <ol className="mt-10 grid gap-3 md:grid-cols-2">
        {steps.map((s, i) => (
          <li key={s.title} className="group grid grid-cols-[112px_minmax(0,1fr)] items-center gap-4 rounded-card bg-tile p-2.5 pr-5 sm:grid-cols-[136px_minmax(0,1fr)]">
            <span className="relative block aspect-[4/3] overflow-hidden rounded-ph bg-photo">
              <Image src={s.photo.src} alt={s.photo.alt} fill sizes="136px" className="object-cover transition-transform duration-500 ease-soft group-hover:scale-[1.06]" />
            </span>
            <span className="min-w-0 py-1">
              <span className="flex items-baseline gap-2.5">
                <span className="text-[13px] font-semibold text-brand tabular-nums">{pad(i)}</span>
                <span className="text-[16px] font-semibold">{s.title}</span>
              </span>
              <span className="mt-1 block text-[14px] leading-relaxed text-ink-2">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
