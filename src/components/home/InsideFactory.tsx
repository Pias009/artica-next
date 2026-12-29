"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "../Icon";
import { OpenInquiryButton } from "../OpenInquiryButton";
import { Txt } from "../ui/Txt";
import { EditableImage, PhotoMark, useSectionData } from "../ui/SectionData";
import { ArrowLink, SectionHead } from "../ui/SectionHead";
import { aboutPhoto, type AboutPhoto } from "@/lib/about-photos";
import { Thumb } from "@/components/Thumb";

/*
 * The company's own factory and showroom shoot (About.zip, served from Cloudinary through lib/about-photos.ts), spread
 * over the home page in three places so the page keeps alternating product and place:
 *   FactoryFilm  ("inside")   – the floor walk and the sewing line in a small screening room (LineFilm.tsx)
 *   ShowroomVisit ("showroom") – the showroom, before ordering samples
 *   FloorStrip   ("floor")    – the steps from cut to container, after how it ships
 */

const one = (slug: string) => aboutPhoto(slug)!;

/** A photo tile with its caption set over the bottom of the picture; photo, description and caption editable as tile N. */
function Tile({ n, photo, caption, sizes, className }: { n: number; photo: AboutPhoto; caption: string; sizes: string; className?: string }) {
  return (
    <figure className={clsx("group relative overflow-hidden rounded-card bg-photo", className)}>
      <EditableImage
        k={`tile-${n}`}
        label={`Photo ${n}`}
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.04]"
      />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/60 to-transparent" />
      <Txt as="figcaption" k={`tile-${n}-caption`} label={`Photo ${n}: caption`} className="absolute bottom-3.5 left-4 text-[14px] font-semibold text-white">
        {caption}
      </Txt>
    </figure>
  );
}

/** The showroom: a short pitch for the visit beside three photos of it. */
export function ShowroomVisit() {
  return (
    <section id="showroom" aria-labelledby="h-showroom" className="mt-sec scroll-mt-24 grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
      <div className="lg:col-span-4">
        <SectionHead
          id="h-showroom"
          className="mb-0! md:mb-0!"
          title={
            <>
              Visit our <em>Guangzhou showroom.</em>
            </>
          }
          sub="Every style in the range on one floor, so a buying trip takes a day."
        />
        <ul className="loop-points mt-6 grid gap-3 text-[15px] text-ink-2">
          {[
            ["see", "Handle every style and check the leather and the build."],
            ["team", "Meet the team that develops your samples and checks your order."],
            ["where", "Offices in Guangzhou and Wenzhou, China's two shoemaking centres."],
          ].map(([k, t]) => (
            <li key={k} className="flex gap-3">
              <Icon name="check" className="mt-[3px] size-4 shrink-0 text-brand" />
              <Txt k={`point.${k}`} label="Point">
                {t}
              </Txt>
            </li>
          ))}
        </ul>
        <OpenInquiryButton className="btn btn-dark loop-sheen mt-7">
          <Txt k="cta" label="Button">
            Book a showroom visit
          </Txt>{" "}
          <Icon name="arrow" />
        </OpenInquiryButton>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:col-span-8 lg:h-[clamp(380px,36vw,520px)] lg:grid-cols-3 lg:grid-rows-2">
        <Tile n={1} photo={one("showroom-wide")} caption="The showroom" sizes="(min-width: 1024px) 40vw, 100vw" className="col-span-2 aspect-video lg:row-span-2 lg:aspect-auto" />
        <Tile n={2} photo={one("showroom-boots")} caption="Boots on the wall" sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-square lg:aspect-auto" />
        <Tile n={3} photo={one("showroom-meeting")} caption="The meeting room" sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-square lg:aspect-auto" />
      </div>
    </section>
  );
}

/** The strip: from the cut to the container, with the floors between. */
const STRIP = [
  "step-cutting",
  "floor-36",
  "step-stitching",
  "room-sample-2",
  "floor-12",
  "step-lasting",
  "floor-41",
  "step-finishing",
  "room-testing-1",
  "floor-20",
  "floor-46",
  "step-container",
].map(aboutPhoto);

/**
 * A strip of the steps from cut to container, drifting from right to left (it stops under the pointer, from its own
 * button, and for reduced motion).
 */
export function FloorStrip() {
  const [paused, setPaused] = useState(false);
  const d = useSectionData();
  // each photo (and step caption) as edited in Admin → Pages → Home; the strip runs twice, so the marks sit outside it
  const strip = STRIP.flatMap((p, i) =>
    p ? [{ ...p, k: `strip-${i + 1}`, src: d.img(`strip-${i + 1}`, p.src), alt: d.text(`alt-strip-${i + 1}`, p.alt), caption: d.text(`strip-${i + 1}-caption`, p.caption) }] : [],
  );
  return (
    <section id="floor" aria-labelledby="h-floor" className="mt-sec scroll-mt-24">
      <SectionHead
        id="h-floor"
        title={
          <>
            How our shoes are made, <em>from cutting to container.</em>
          </>
        }
        sub="Our team follows every step at the factories we work with, until the container is sealed."
        right={
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            aria-pressed={paused}
            aria-label={paused ? "Play the photo strip" : "Pause the photo strip"}
            className="grid size-10 place-items-center rounded-full bg-white text-ink-2 shadow-soft transition-colors hover:text-ink motion-reduce:hidden"
          >
            <Icon name={paused ? "play" : "pause"} className="size-3.5" />
          </button>
        }
      />
      {STRIP.map((p, i) =>
        p ? (
          <span key={p.slug} hidden>
            <PhotoMark k={`strip-${i + 1}`} label={`Strip photo ${i + 1}`} src={p.src} alt={p.alt} />
            {p.group === "steps" && <Txt k={`strip-${i + 1}-caption`} label={`Strip photo ${i + 1}: caption`}>{p.caption}</Txt>}
          </span>
        ) : null,
      )}
      <div className="flex gap-3">
        <div
          className="inside-strip relative min-w-0 flex-1 overflow-hidden rounded-card [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]"
          data-paused={paused || undefined}
        >
          <div className="inside-track flex w-max">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 gap-3 pr-3">
                {strip.map((p) => (
                  <li key={`${copy}-${p.k}`} className="relative h-[170px] shrink-0 overflow-hidden rounded-ph bg-photo sm:h-[230px]" style={{ aspectRatio: `${p.w} / ${p.h}` }}>
                    <Thumb src={p.src} alt={copy === 1 ? "" : p.alt} px={320} className="object-cover" />
                    {p.group === "steps" && (
                      <span className="absolute bottom-2.5 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[12px] font-semibold text-ink">{p.caption}</span>
                    )}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
      <Link href="/about" className="mt-5 inline-flex">
        <ArrowLink>
          <Txt k="link" label="Link under the photos">
            See how a pair is made
          </Txt>
        </ArrowLink>
      </Link>
    </section>
  );
}
