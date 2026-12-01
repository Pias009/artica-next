"use client";

import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";
import { OpenInquiryButton } from "../OpenInquiryButton";
import { useReducedMotion } from "../season/live";
import { Txt } from "../ui/Txt";
import { ArrowLink, SectionHead } from "../ui/SectionHead";
import { ABOUT_VIDEOS, aboutPhoto, type AboutPhoto } from "@/lib/about-photos";

/*
 * The company's own factory and showroom shoot (About.zip, served from Cloudinary through lib/about-photos.ts), spread
 * over the home page in three places so the page keeps alternating product and place:
 *   FactoryFilm  ("inside")   – the walk along the production floor, large, after the close-up of the boot
 *   ShowroomVisit ("showroom") – the showroom, before ordering samples
 *   FloorStrip   ("floor")    – the sewing line and the steps from cut to container, after how it ships
 */

const one = (slug: string) => aboutPhoto(slug)!;

/**
 * A short silent clip that plays while it's on screen and stops when it scrolls away, with its own small pause button
 * (anything that moves for more than five seconds needs one). With reduced motion it waits on its poster.
 */
function Clip({ src, poster, label, className }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const still = useReducedMotion();
  const [stopped, setStopped] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || still || stopped) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()), { threshold: 0.3 });
    io.observe(v);
    return () => io.disconnect();
  }, [still, stopped]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      setStopped(false);
      void v.play().catch(() => {});
    } else {
      setStopped(true);
      v.pause();
    }
  };

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={clsx("absolute inset-0 size-full object-cover", className)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause: ${label}` : `Play: ${label}`}
        className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-ink/45 text-white backdrop-blur-sm transition-colors hover:bg-ink/65"
      >
        <Icon name={playing ? "pause" : "play"} className="size-4" />
      </button>
    </>
  );
}

/** A photo tile with its caption set over the bottom of the picture. */
function Tile({ photo, caption, sizes, className }: { photo: AboutPhoto; caption: string; sizes: string; className?: string }) {
  return (
    <figure className={clsx("group relative overflow-hidden rounded-card bg-photo", className)}>
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover transition-transform duration-700 ease-soft group-hover:scale-[1.04]" />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/60 to-transparent" />
      <figcaption className="absolute bottom-3.5 left-4 text-[14px] font-semibold text-white">{caption}</figcaption>
    </figure>
  );
}

/** The walk along a production floor, large, with the heading over it. */
export function FactoryFilm() {
  return (
    <section id="inside" aria-labelledby="h-inside" className="mt-sec scroll-mt-24">
      <div className="relative isolate overflow-hidden rounded-card bg-ink text-white">
        <div className="relative aspect-[4/5] sm:aspect-video lg:aspect-auto lg:h-[clamp(460px,48vw,640px)]">
          <Clip src={ABOUT_VIDEOS.factoryWalk.src} poster={ABOUT_VIDEOS.factoryWalk.poster} label="A walk along a production floor we work with" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(12_13_14/.7)_0%,rgb(12_13_14/.25)_55%,transparent_80%)]" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink/75 to-transparent" />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-9 lg:p-12">
          <h2 id="h-inside" className="type-section max-w-[16ch] text-white">
            <Txt k="title.a" label="Title">
              The floors behind
            </Txt>{" "}
            <em>
              <Txt k="title.b" label="Title, in italic">
                your order.
              </Txt>
            </em>
          </h2>
          <Txt as="p" k="sub" label="Line under the title" className="mt-3 max-w-[48ch] text-[clamp(15px,1.3vw,17px)] leading-relaxed text-white/80">
            Cutting, stitching, lasting and packing at the factories we work with in Guangzhou and Wenzhou, every run followed by our production and quality team.
          </Txt>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/about" className="btn bg-white text-ink hover:bg-white/90">
              <Txt k="link" label="Button">
                Inside Chime Long
              </Txt>{" "}
              <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </div>
    </section>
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
              Visit the <em>showroom.</em>
            </>
          }
          sub="Every style in the range on one floor, so a buying trip takes a day, not a week."
        />
        <ul className="mt-6 grid gap-3 text-[15px] text-ink-2">
          {[
            ["see", "Feel the leather and the build of every style in hand."],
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
        <OpenInquiryButton className="btn btn-dark mt-7">
          <Txt k="cta" label="Button">
            Book a showroom visit
          </Txt>{" "}
          <Icon name="arrow" />
        </OpenInquiryButton>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:col-span-8 lg:h-[clamp(380px,36vw,520px)] lg:grid-cols-3 lg:grid-rows-2">
        <Tile photo={one("showroom-wide")} caption="The showroom" sizes="(min-width: 1024px) 40vw, 100vw" className="col-span-2 aspect-video lg:row-span-2 lg:aspect-auto" />
        <Tile photo={one("showroom-boots")} caption="Boots on the wall" sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-square lg:aspect-auto" />
        <Tile photo={one("showroom-meeting")} caption="The meeting room" sizes="(min-width: 1024px) 20vw, 50vw" className="aspect-square lg:aspect-auto" />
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
 * The sewing line playing beside a strip of the steps from cut to container, drifting from right to left (it stops
 * under the pointer, from its own button, and for reduced motion).
 */
export function FloorStrip() {
  const [paused, setPaused] = useState(false);
  return (
    <section id="floor" aria-labelledby="h-floor" className="mt-sec scroll-mt-24">
      <SectionHead
        id="h-floor"
        title={
          <>
            From cut to <em>container.</em>
          </>
        }
        sub="Every step at the factories we work with, followed by our team from the first cut to the sealed container."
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
      <div className="flex gap-3">
        <figure className="relative h-[170px] w-[128px] shrink-0 overflow-hidden rounded-card bg-ink sm:h-[230px] sm:w-[172px]">
          <Clip src={ABOUT_VIDEOS.sewingLine.src} poster={ABOUT_VIDEOS.sewingLine.poster} label="The sewing line at work" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/60 to-transparent" />
          <figcaption className="pointer-events-none absolute bottom-3 left-3.5 text-[13px] font-semibold text-white">The sewing line</figcaption>
        </figure>
        <div
          className="inside-strip relative min-w-0 flex-1 overflow-hidden rounded-card [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]"
          data-paused={paused || undefined}
        >
          <div className="inside-track flex w-max">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0 gap-3 pr-3">
                {STRIP.map((p) =>
                  p ? (
                    <li key={`${copy}-${p.slug}`} className="relative h-[170px] shrink-0 overflow-hidden rounded-ph bg-photo sm:h-[230px]" style={{ aspectRatio: `${p.w} / ${p.h}` }}>
                      <Image src={p.src} alt={copy === 1 ? "" : p.alt} fill sizes="320px" className="object-cover" />
                      {p.group === "steps" && (
                        <span className="absolute bottom-2.5 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[12px] font-semibold text-ink">{p.caption}</span>
                      )}
                    </li>
                  ) : null,
                )}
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
