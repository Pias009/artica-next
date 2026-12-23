"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";
import { useReducedMotion } from "../season/live";
import { Txt, TxtCatalog } from "../ui/Txt";
import { useSectionData } from "../ui/SectionData";
import { ABOUT_VIDEOS } from "@/lib/about-photos";

/** The clips, in the order they play (the company's own footage, on Cloudinary). */
const CLIPS = [
  { key: "walk", ...ABOUT_VIDEOS.factoryWalk, title: "Along the assembly line", text: "Lasting, soling and packing on a production floor we work with." },
  { key: "sewing", ...ABOUT_VIDEOS.sewingLine, title: "The sewing floor", text: "Uppers stitched row after row, checked as they come off the line." },
];

const clock = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

/**
 * The line at work, as a small screening room on a dark band: one large stage playing the chosen clip with its own
 * controls (play, a seek bar, the time, full screen), and the clips listed beside it, each with its picture, a line,
 * its length and a bar that fills while it plays. The clips play one after the other while the band is on screen and
 * stop when it scrolls away; a tall clip sits on a blurred copy of itself rather than being cropped. With reduced
 * motion nothing starts on its own.
 */
export function FactoryFilm() {
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const still = useReducedMotion();
  const [n, setN] = useState(0);
  const [inView, setInView] = useState(false);
  // the stills and the clip are only fetched as the band comes near: it sits far down a long page
  const [near, setNear] = useState(false);
  // the visitor's own pause wins over the autoplay; with reduced motion nothing plays until they press play
  const [held, setHeld] = useState(false);
  const [asked, setAsked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState<number[]>([]);
  const { text } = useSectionData();
  // each clip's caption, as edited in Admin → Pages → Home
  const clips = CLIPS.map((c) => ({ ...c, title: text(`clip-${c.key}-title`, c.title), text: text(`clip-${c.key}-text`, c.text) }));
  const clip = clips[n];
  const want = inView && !held && (!still || asked);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    const ahead = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        ahead.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    ahead.observe(el);
    return () => {
      io.disconnect();
      ahead.disconnect();
    };
  }, []);

  // play or stop as the band comes and goes, and when the clip changes
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (want) void v.play().catch(() => {});
    else v.pause();
  }, [want, n]);

  const choose = (i: number) => {
    setN(i);
    setTime(0);
    setHeld(false);
    setAsked(true);
  };
  const toggle = () => {
    if (playing) setHeld(true);
    else {
      setHeld(false);
      setAsked(true);
      // pressed play with the band partly scrolled away: play anyway
      void video.current?.play().catch(() => {});
    }
  };
  const full = () => {
    const el = stage.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.().catch(() => {});
  };
  const dur = length[n] ?? 0;

  return (
    <section id="inside" aria-labelledby="h-inside" className="bleed mt-sec scroll-mt-24 bg-ink px-(--shell-pad) py-[clamp(56px,7vw,104px)] text-white">
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.15fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-8">
        <TxtCatalog
          items={CLIPS.flatMap((c, i): [string, string, string][] => [
            [`clip-${c.key}-title`, `Clip ${i + 1}: title`, c.title],
            [`clip-${c.key}-text`, `Clip ${i + 1}: caption`, c.text],
          ])}
        />
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <h2 id="h-inside" className="type-section text-white">
            <Txt k="title" label="Title">
              Watch the shoes being made.
            </Txt>
          </h2>
          <Txt as="p" k="sub" label="Line under the title" className="mt-4 max-w-[38ch] text-[16px] leading-relaxed text-white/65">
            Unedited, silent clips from a production floor we work with. Pick one, or let them play through.
          </Txt>
        </div>

        {/* the stage */}
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div ref={stage} className="group/stage relative aspect-video overflow-hidden rounded-shell bg-black shadow-[0_40px_80px_-40px_rgb(0_0_0/.8)]">
            {/* a tall clip sits on a blurred copy of its own first frame */}
            <span aria-hidden="true" className="absolute inset-0 scale-110 bg-cover bg-center opacity-60 blur-2xl" style={near ? { backgroundImage: `url(${clip.poster})` } : undefined} />
            <video
              ref={video}
              key={clip.key}
              src={clip.src}
              poster={near ? clip.poster : undefined}
              muted
              playsInline
              preload={near ? "metadata" : "none"}
              aria-label={clip.title}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                setTime(v.currentTime);
                // the first clip can load before the page wakes up and miss its loadedmetadata: take the length here
                if (!length[n] && Number.isFinite(v.duration)) setLength((l) => Object.assign([...l], { [n]: v.duration }));
              }}
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                setLength((l) => Object.assign([...l], { [n]: d }));
                if (want) void e.currentTarget.play().catch(() => {});
              }}
              onEnded={() => choose((n + 1) % clips.length)}
              onClick={toggle}
              className="relative size-full cursor-pointer object-contain"
            />

            {/* which clip this is */}
            <span className="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-[12.5px] font-semibold backdrop-blur-md">
              <span className={clsx("size-1.5 rounded-full", playing ? "bg-[#ff5a4e]" : "bg-white/50")} />
              <span className="tabular-nums text-white/70">
                {String(n + 1).padStart(2, "0")} / {String(clips.length).padStart(2, "0")}
              </span>
              {clip.title}
            </span>

            {/* a big play button while stopped */}
            {!playing && (
              <button
                type="button"
                onClick={toggle}
                aria-label={`Play: ${clip.title}`}
                className="absolute top-1/2 left-1/2 grid size-[72px] -translate-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg transition-transform hover:scale-105"
              >
                <Icon name="play" className="ml-1 size-7" />
              </button>
            )}

            {/* the controls */}
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/75 to-transparent px-4 pt-10 pb-3.5 sm:gap-4 sm:px-5">
              <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="hit-44 relative grid size-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25">
                <Icon name={playing ? "pause" : "play"} className="size-4" />
              </button>
              <input
                type="range"
                min={0}
                max={dur || 1}
                step={0.1}
                value={Math.min(time, dur || 1)}
                onChange={(e) => {
                  const v = video.current;
                  if (v) v.currentTime = Number(e.target.value);
                  setTime(Number(e.target.value));
                }}
                aria-label="Seek"
                aria-valuetext={`${clock(time)} of ${clock(dur)}`}
                className="h-1 min-w-0 flex-1 cursor-pointer accent-white max-sm:h-8"
              />
              <span className="shrink-0 text-[12.5px] text-white/80 tabular-nums">
                {clock(time)} / {clock(dur)}
              </span>
              <button type="button" onClick={full} aria-label="Full screen" className="hit-44 relative grid size-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-[1.8]">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* the clips, each a button; the one playing fills its bar */}
        <div className="lg:col-start-1 lg:row-start-2">
          <ol className="grid gap-2.5" aria-label="Clips">
            {clips.map((c, i) => {
              const on = i === n;
              const d = length[i];
              return (
                <li key={c.key}>
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    aria-current={on}
                    className={clsx(
                      "group relative grid w-full grid-cols-[96px_minmax(0,1fr)] items-center gap-4 overflow-hidden rounded-card p-2.5 pr-4 text-left transition-colors",
                      on ? "bg-white/12" : "bg-white/[.04] hover:bg-white/[.08]",
                    )}
                  >
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-ph bg-white/5">
                      <span aria-hidden="true" className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105" style={near ? { backgroundImage: `url(${c.poster})` } : undefined} />
                      {d ? <span className="absolute right-1.5 bottom-1.5 rounded bg-black/60 px-1.5 py-px text-[11px] font-semibold tabular-nums">{clock(d)}</span> : null}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-baseline gap-2">
                        <span className="text-[12px] font-semibold text-white/70 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-[15px] leading-snug font-semibold sm:truncate">{c.title}</span>
                      </span>
                      <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-white/60">{c.text}</span>
                    </span>
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
                      <span className="block h-full bg-white transition-[width] duration-300 ease-linear" style={{ width: on && dur ? `${(time / dur) * 100}%` : "0%" }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <Link href="/about" className="mt-6 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-white/85 hover:text-white">
            <Txt k="link" label="Link under the clips">
              Inside Chime Long
            </Txt>
            <Icon name="arrow" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
