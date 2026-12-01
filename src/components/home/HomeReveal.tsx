"use client";

import { whenIdle } from "../season/live";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

const EASE = "expo.out";

/**
 * The home page's entrances. Every heading arrives the same way (the eyebrow slides in, the words rise out of a mask
 * one by one, the line under it follows), playing as it comes into view and backwards as it leaves, from either
 * direction. Each section's main panel opens with its own move, tied to the scroll itself: it opens as you scroll it
 * into view and closes again, in step, as you scroll back. Sections that run their own scroll motion (the hot deck, the range rows, the ship
 * cards, samples, the journey) keep it and only get the heading. Renders nothing; reduced motion skips it all.
 * Mounted last on the page, so its setup runs after every section's own; it then marks <html data-motion-ready>, which
 * lifts the stylesheet's hold on the moving parts (see globals.css) now that they sit in their starting state.
 * The setup waits for the browser to be idle (the headings it moves are below the fold), so it never holds up the
 * first paint, and every panel opens with transform and opacity only, which the GPU moves without repainting.
 */
export function HomeReveal() {
  useGSAP(() => {
    const root = document.documentElement;
    let mm: gsap.MatchMedia | undefined;
    const cancel = whenIdle(() => {
      mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const page = document.getElementById("page") ?? document.body;
        const $ = (s: string) => page.querySelector<HTMLElement>(s);
        const $$ = (s: string) => gsap.utils.toArray<HTMLElement>(page.querySelectorAll(s));

        /** Play on the way in, reverse on the way out, both directions, every time. */
        const visit = (trigger: Element, start = "top 85%", end = "bottom top") => ({
          trigger,
          start,
          end,
          toggleActions: "play reverse play reverse",
          fastScrollEnd: true,
        });

        /** Tied to the scroll: the panel opens as its top travels from the bottom of the screen to the upper third. */
        const scrub = (trigger: Element, start = "top 95%", end = "top 30%") => ({ trigger, start, end, scrub: 1.2 });

        /** Words in their own masks; the masks get a little room so ascenders, descenders and italics are never cut. */
        const words = (el: HTMLElement) => {
          const split = SplitText.create(el, { type: "words", mask: "words" });
          gsap.set(split.masks, { padding: "0.14em 0.1em", margin: "-0.14em -0.1em" });
          return split.words;
        };
        const rise = { yPercent: 125, rotate: 5, duration: 1.45, ease: EASE, stagger: 0.09 };

        // the hero: eyebrow, headline, line, actions. It is the first thing on screen, so it paints at once, finished
        // (no hold, nothing to wait for); the entrance only plays when you scroll back up to it.
        const hero = $("#hero");
        const title = $("#hero-title");
        if (hero && title)
          gsap
            .timeline({ scrollTrigger: visit(hero, "top bottom", "bottom 30%") })
            .from(hero.querySelectorAll('[data-hero-in="eyebrow"]'), { x: -32, autoAlpha: 0, duration: 1.1, ease: "power3.out" }, 0)
            .from(words(title), { ...rise, stagger: 0.075 }, 0.1)
            .from(hero.querySelectorAll('[data-hero-in="copy"]'), { y: 18, autoAlpha: 0, duration: 1.2, ease: "power3.out" }, 0.5)
            .from(hero.querySelectorAll('[data-hero-in="cta"] > *'), { y: 22, autoAlpha: 0, duration: 1.1, ease: EASE, stagger: 0.12 }, 0.65)
            .progress(1);

        // every section heading
        for (const h2 of $$("section h2.type-section")) {
          if (h2.closest("#hero, [data-sheet-copy]")) continue;
          const eyebrow = h2.parentElement?.querySelector(":scope > .eyebrow");
          const sub = h2.nextElementSibling?.matches("p") ? h2.nextElementSibling : null;
          // a heading inside a pinned scene stays put while the page scrolls past it: play in, and only play back out
          // when scrolling back up above it, never on the way through the pin
          const pinned = !!h2.closest("[data-pin-scene]");
          const tl = gsap.timeline({ scrollTrigger: { ...visit(h2, "top 90%"), ...(pinned && { toggleActions: "play none none reverse" }) } });
          if (eyebrow) tl.from(eyebrow, { x: -32, autoAlpha: 0, duration: 1.1, ease: "power3.out" }, 0);
          tl.from(words(h2), rise, 0.1);
          if (sub) tl.from(sub, { y: 18, autoAlpha: 0, duration: 1.2, ease: "power3.out" }, 0.5);
        }

        // new arrivals: the panels grow up from their base, one after another
        const panels = $$('#new [aria-label="New styles"] > li');
        if (panels.length)
          gsap.from(panels, {
            y: 70,
            scaleY: 0.5,
            autoAlpha: 0,
            transformOrigin: "50% 100%",
            duration: 1,
            ease: "power2.out",
            stagger: 0.08,
            scrollTrigger: scrub(panels[0].parentElement!),
          });

        // worldwide: the map opens out of an inset frame, then the lanes slide in
        const map = $("#worldwide > .glass");
        if (map)
          gsap
            .timeline({ scrollTrigger: scrub(map) })
            .fromTo(map, { scale: 0.86, autoAlpha: 0.2 }, { scale: 1, autoAlpha: 1, duration: 1.3, ease: "expo.inOut" })
            .from($$("#worldwide .glass ul > li"), { x: 32, autoAlpha: 0, duration: 0.7, ease: "power3.out", stagger: 0.06 }, 0.6);

        // buyer types: the panel tips up toward you
        const programs = $("#bt-panel");
        if (programs)
          gsap.from(programs, {
            rotateX: 16,
            y: 80,
            autoAlpha: 0,
            transformPerspective: 1400,
            transformOrigin: "50% 0%",
            duration: 1.3,
            ease: EASE,
            scrollTrigger: scrub(programs),
          });

        // up close: the details slide in from the left, the boot's stage from the right
        const close = $("[data-upclose]");
        if (close)
          gsap
            .timeline({ scrollTrigger: scrub(close) })
            .from(close.children[0], { x: -70, autoAlpha: 0, duration: 1.1, ease: EASE }, 0)
            .from(close.children[1], { x: 90, rotateY: -14, transformPerspective: 1400, autoAlpha: 0, duration: 1.3, ease: EASE }, 0.1);

        // samples: an iris opens from the middle of the panel
        const samples = $("#samples > .glass");
        if (samples)
          gsap.fromTo(
            samples,
            { scale: 0.82, autoAlpha: 0, transformOrigin: "50% 55%" },
            { scale: 1, autoAlpha: 1, duration: 1.5, ease: "power3.inOut", scrollTrigger: scrub(samples) },
          );

        // order sheet: the panel splits open from the centre line
        const sheet = $("#order-sheet > .glass");
        if (sheet)
          gsap.fromTo(
            sheet,
            { scale: 0.9, y: 60, autoAlpha: 0 },
            { scale: 1, y: 0, autoAlpha: 1, duration: 1.2, ease: "expo.inOut", scrollTrigger: scrub(sheet) },
          );

        // order journey: a curtain drops from the top
        const journey = $("#journey > .glass");
        if (journey)
          gsap.fromTo(
            journey,
            { y: -70, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 1.2, ease: "expo.inOut", scrollTrigger: scrub(journey) },
          );

        // private label: a curtain wipes in from the left while the pair settles
        const partner = $("#partner > .glass");
        if (partner)
          gsap
            .timeline({ scrollTrigger: scrub(partner) })
            .fromTo(partner, { x: -90, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1.3, ease: "expo.inOut" })
            .from(partner.querySelectorAll("img"), { scale: 1.2, x: 60, rotate: -6, duration: 1.4, ease: EASE }, 0.25);
      });
      // every section's animation is set up by now (this runs last on the page): let the held-back parts show
      root.dataset.motionReady = "";
    }, 800);
    return () => {
      cancel();
      mm?.revert();
      delete root.dataset.motionReady;
    };
  });

  return null;
}
