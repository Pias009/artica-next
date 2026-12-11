"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";
import { useReducedMotion } from "../season/live";
import { DataCatalog, useSectionData } from "../ui/SectionData";
import { SectionText } from "../ui/SectionText";
import { Txt, TxtCatalog } from "../ui/Txt";
import { ABOUT_VIDEOS } from "@/lib/about-photos";
import { SMALL, words } from "@/lib/site-words";
import { useNear } from "@/lib/useNear";

/*
 * The About page's two clips, each in a section of its own:
 *   SewingFilm – the sewing floor (a tall clip), on the light page beside a few notes, after how a pair is made
 *   WalkFilm   – the walk along the assembly line (a wide clip), full width on a dark band, later in the page
 * Inside a SectionScope their words, cover photos and clip names are the admin's to change (Pages).
 */

/** A clip's cover photo and name (read aloud by screen readers): the admin's, else the built-in ones, listed for the panel. */
function useClip(poster: string, name: string) {
  const d = useSectionData();
  return {
    poster: d.img("poster", poster),
    title: d.text("film-name", name),
    marks: (
      <>
        <DataCatalog items={[{ k: "poster", label: "Video cover photo", kind: "image", value: poster }]} />
        <TxtCatalog items={[["film-name", "Video name (read aloud by screen readers)", name]]} />
      </>
    ),
  };
}

const clock = (s: number) => (Number.isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "");

/**
 * One clip that plays while it is on screen and stops when scrolled away; the visitor's pause wins, and with reduced
 * motion it waits to be played.
 */
function useFilm() {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const still = useReducedMotion();
  const [inView, setInView] = useState(false);
  const near = useNear(box);
  const [held, setHeld] = useState(false);
  const [asked, setAsked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const want = inView && !held && (!still || asked);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (want) void v.play().catch(() => {});
    else v.pause();
  }, [want]);

  const toggle = () => {
    if (playing) setHeld(true);
    else {
      setHeld(false);
      setAsked(true);
      void video.current?.play().catch(() => {});
    }
  };

  const events = {
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onTimeUpdate: (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const v = e.currentTarget;
      setTime(v.currentTime);
      // the clip can load before the page wakes up and miss its loadedmetadata: take the length here too
      if (Number.isFinite(v.duration)) setDur((d) => d || v.duration);
    },
    onLoadedMetadata: (e: React.SyntheticEvent<HTMLVideoElement>) => setDur(e.currentTarget.duration),
  };

  return { boxRef: box, videoRef: video, film: { near, playing, time, dur, toggle, events } };
}

type Film = ReturnType<typeof useFilm>["film"];
type Refs = { boxRef: React.RefObject<HTMLDivElement | null>; videoRef: React.RefObject<HTMLVideoElement | null> };

/** The picture with its frame: a chip (number, length, a red dot while playing), a play button while stopped, a bar. */
function Screen({ boxRef, videoRef, film, src, poster, title, n, className }: Refs & { film: Film; src: string; poster: string; title: string; n: string; className?: string }) {
  return (
    <div ref={boxRef} className={clsx("relative overflow-hidden bg-black [&_:focus-visible]:outline-white [&_:focus-visible]:-outline-offset-4", className)}>
      <video
        ref={videoRef}
        src={src}
        poster={film.near ? poster : undefined}
        muted
        loop
        playsInline
        preload={film.near ? "metadata" : "none"}
        aria-label={title}
        onClick={film.toggle}
        {...film.events}
        className="size-full cursor-pointer object-cover"
      />
      <span className="pointer-events-none absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full bg-black/50 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur-md">
        <span className={clsx("size-1.5 rounded-full", film.playing ? "bg-[#ff5a4e]" : "bg-white/50")} />
        <span className="tabular-nums">{n}</span>
        {clock(film.dur) && <span className="text-white/65 tabular-nums">{clock(film.dur)}</span>}
      </span>
      <button
        type="button"
        onClick={film.toggle}
        aria-label={`Play: ${title}`}
        aria-hidden={film.playing || undefined}
        tabIndex={film.playing ? -1 : undefined}
        className={clsx(
          "absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition-[opacity,scale] duration-300 ease-out hover:scale-105 motion-reduce:transition-none",
          film.playing && "pointer-events-none scale-90 opacity-0",
        )}
      >
        <Icon name="play" className="ml-0.5 size-6" />
      </button>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15">
        <span className="block h-full origin-left bg-white transition-transform duration-300 ease-linear motion-reduce:transition-none" style={{ transform: `scaleX(${film.dur ? Math.min(film.time / film.dur, 1) : 0})` }} />
      </span>
    </div>
  );
}

/** A round play and pause button for under or beside the picture. */
function PlayButton({ film, title, dark }: { film: Film; title: string; dark?: boolean }) {
  return (
    <button
      type="button"
      onClick={film.toggle}
      aria-label={film.playing ? `Pause: ${title}` : `Play: ${title}`}
      className={clsx(
        "inline-flex min-h-11 items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 text-[14px] font-semibold transition-colors",
        dark ? "ring-1 ring-white/25 hover:bg-white/10" : "bg-white text-ink shadow-soft hover:bg-tile",
      )}
    >
      <span className={clsx("grid size-8 place-items-center rounded-full", dark ? "bg-white text-ink" : "bg-ink text-white")}>
        <Icon name={film.playing ? "pause" : "play"} className="size-3.5" />
      </span>
      {film.playing ? words(SMALL).pause : words(SMALL).play}
      {clock(film.dur) && <span className={clsx("tabular-nums", dark ? "text-white/55" : "text-muted")}>{clock(film.dur)}</span>}
    </button>
  );
}

const SEWING_NOTES = [
  { title: "Cut panels come in by size run", text: "Each bundle is tagged with its style, colour and size before it reaches a machine." },
  { title: "One station, one part", text: "Linings, quarters, vamps and collars are stitched in order along the row." },
  { title: "Checked as they come off", text: "Stitch density, edges and symmetry are checked before the uppers go to lasting." },
];

/** The sewing floor: notes on how the uppers are made beside the tall clip, on the light page. */
export function SewingFilm() {
  const { boxRef, videoRef, film } = useFilm();
  const { src } = ABOUT_VIDEOS.sewingLine;
  const { poster, title, marks } = useClip(ABOUT_VIDEOS.sewingLine.poster, "The sewing floor");
  return (
    <section aria-labelledby="h-sewing" className="mt-sec grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
      <div className="lg:col-span-6 lg:col-start-1">
        <SectionText as="h2" part="title" id="h-sewing" className="type-section">
          Where the uppers <em>come together.</em>
        </SectionText>
        <SectionText part="sub" className="mt-4 max-w-[48ch] text-[17px] leading-relaxed text-ink-2">
          A sewing floor at one of the factories we work with, filmed as it runs. Rows of stitchers turn cut leather into finished uppers, station by station.
        </SectionText>
        <ol className="mt-8 grid gap-5">
          {SEWING_NOTES.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[32px_minmax(0,1fr)] gap-x-4 border-t border-line pt-5">
              <span className="text-[13px] font-semibold text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <Txt k={`note-${i + 1}-title`} label={`Note ${i + 1}: title`} className="block text-[16px] font-semibold">
                  {s.title}
                </Txt>
                <Txt k={`note-${i + 1}-text`} label={`Note ${i + 1}: text`} className="mt-1 block text-[14.5px] leading-relaxed text-ink-2">
                  {s.text}
                </Txt>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <PlayButton film={film} title={title} />
        </div>
      </div>
      <figure className="lg:col-span-5 lg:col-start-8">
        <Screen boxRef={boxRef} videoRef={videoRef} film={film} src={src} poster={poster} title={title} n="01" className="mx-auto aspect-[3/4] w-full max-w-[520px] rounded-shell shadow-[0_40px_80px_-40px_rgb(18_20_22/.45)]" />
        <Txt as="figcaption" k="caption" label="Video caption" className="mx-auto mt-3.5 block max-w-[520px] text-[13px] text-muted">
          Uppers stitched and checked, unedited and silent.
        </Txt>
      </figure>
      {marks}
    </section>
  );
}

const WALK_FACTS = [
  { icon: "camera", title: "Filmed on the floor", text: "At the factories we work with in Guangzhou and Wenzhou." },
  { icon: "zoom", title: "Unedited and silent", text: "What you would see walking the line yourself." },
  { icon: "shield", title: "Our team is there", text: "Production and quality staff follow every run in person." },
] as const;

/** The walk along the assembly line: the wide clip at full width on a dark band, facts under it and a tour to book. */
export function WalkFilm() {
  const { boxRef, videoRef, film } = useFilm();
  const { src } = ABOUT_VIDEOS.factoryWalk;
  const { poster, title, marks } = useClip(ABOUT_VIDEOS.factoryWalk.poster, "Along the assembly line");
  return (
    <section aria-labelledby="h-walk" className="bleed mt-sec bg-ink px-(--shell-pad) py-[clamp(56px,7vw,104px)] text-white [&_:focus-visible]:outline-white">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <SectionText as="h2" part="title" id="h-walk" className="type-section text-white">
              See the line at work.
            </SectionText>
            <SectionText part="sub" className="mt-4 max-w-[54ch] text-[17px] leading-relaxed text-white/65">
              A walk along an assembly line we work with: lasting, soling, finishing and packing, from the line to the carton.
            </SectionText>
          </div>
          <div className="flex flex-wrap gap-3">
            <PlayButton film={film} title={title} dark />
            <Link href="/meet" className="btn bg-white text-ink hover:bg-white/90">
              <Txt k="cta-tour" label="Button: video call tour">
                Book a video call tour
              </Txt>{" "}
              <Icon name="arrow" />
            </Link>
          </div>
        </div>

        <Screen boxRef={boxRef} videoRef={videoRef} film={film} src={src} poster={poster} title={title} n="02" className="mt-10 aspect-video w-full rounded-shell ring-1 ring-white/10" />

        <ul className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
          {WALK_FACTS.map((f, i) => (
            <li key={f.title} className="flex gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[.06] text-white/85">
                <Icon name={f.icon} className="size-[18px]" />
              </span>
              <span>
                <Txt k={`fact-${i + 1}-title`} label={`Fact ${i + 1}: title`} className="block text-[15px] font-semibold">
                  {f.title}
                </Txt>
                <Txt k={`fact-${i + 1}-text`} label={`Fact ${i + 1}: text`} className="mt-0.5 block text-[14px] leading-relaxed text-white/60">
                  {f.text}
                </Txt>
              </span>
            </li>
          ))}
        </ul>
        {marks}
      </div>
    </section>
  );
}
