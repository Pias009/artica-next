"use client";

import { STANDARDS, standardsWith } from "@/lib/about-standards";
import { seasonCopyOf } from "@/lib/content/live";
import { DEFAULT_SEASON, SEASON_IDS } from "@/lib/season";

/**
 * The About page's standards, laid out as a spec sheet, in the visitor's season. Every season's version is in the
 * markup and CSS shows the one matching <html data-season> (globals.css, [data-season-only]): the theme script sets it
 * before first paint, so the right words show at once, and a switch of season swaps them without a reload. The words
 * are the admin's per season (Seasons → a season → About page) over the built-in ones (lib/about-standards.ts).
 */
export function SeasonStandards() {
  return (
    <>
      {SEASON_IDS.map((id) => {
        const s = standardsWith(STANDARDS[id], seasonCopyOf(id)?.about);
        // the default season keeps the section's own anchor (#h-standards)
        const hid = id === DEFAULT_SEASON ? "h-standards" : `h-standards-${id}`;
        return (
          <section key={id} data-season-only={id} aria-labelledby={hid} className="mt-sec">
            <div className="mb-8 max-w-[640px] md:mb-10">
              <h2 id={hid} className="type-section">
                {s.title}
              </h2>
              <p className="mt-3 text-[17px] text-ink-2">{s.sub}</p>
            </div>
            <div className="grid gap-12 border-t border-ink pt-8 lg:grid-cols-12 lg:gap-16">
              <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-7">
                {s.pillars.map((p, i) => (
                  <div key={i}>
                    <dt>
                      <span className="block text-[13px] font-semibold text-brand">{p.tag}</span>
                      <span className="mt-1.5 block text-[17px] font-semibold">{p.title}</span>
                    </dt>
                    <dd className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{p.text}</dd>
                  </div>
                ))}
              </dl>
              <div className="lg:col-span-5">
                <h3 className="block text-[14px] font-semibold text-ink-2">{s.checksTitle}</h3>
                <dl className="mt-3 border-t border-line">
                  {s.checks.map((c, i) => (
                    <div key={i} className="border-b border-line py-3.5">
                      <dt className="text-[15px] font-semibold">{c.name}</dt>
                      <dd className="mt-0.5 text-[14px] text-ink-2">{c.result}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
