/*
 * The About page's standards section ("Built for the cold."), one version per season: the heading and its line, four
 * standards (tag, title, text) and the checks list. The visitor sees their season's version (SeasonStandards); the
 * admin panel rewrites any of it per season (Seasons → a season → About page). Only what the admin changed is stored.
 * Plain claims only: no certificates, test codes or figures the company can't show on paper.
 */

import type { SeasonId } from "./season";

export type Pillar = { tag: string; title: string; text: string };
export type Check = { name: string; result: string };
export type Standards = { title: string; sub: string; checksTitle: string; pillars: Pillar[]; checks: Check[] };
/** What the admin wrote for one season: any field, empty ones keep the built-in words. Lists keep their positions. */
export type StandardsEdit = { title?: string; sub?: string; checksTitle?: string; pillars?: Partial<Pillar>[]; checks?: Partial<Check>[] };

export const PILLAR_COUNT = 4;
export const CHECK_COUNT = 3;

const SHIP: Check = { name: "Check before shipping", result: "Each order is inspected before it is packed" };

export const STANDARDS: Record<SeasonId, Standards> = {
  spring: {
    title: "Light on the feet.",
    sub: "Soft, flexible shoes, checked before they ship.",
    checksTitle: "What we check",
    pillars: [
      { tag: "Leather and suede", title: "Soft uppers", text: "Supple leathers and suedes that bend with the foot from the first wear." },
      { tag: "Lightweight", title: "Flexible soles", text: "Light soles that flex with every step and keep their grip on wet spring pavements." },
      { tag: "Breathable", title: "Linings that breathe", text: "Leather and textile linings that let air through, so feet stay dry on warmer days." },
      { tag: "All-day comfort", title: "Cushioned footbeds", text: "Padded footbeds that keep a pair comfortable from morning to evening." },
    ],
    checks: [
      { name: "Flex check", result: "Checked that soles bend without cracking" },
      { name: "Seam and sole check", result: "Checked that stitching and soles hold firm" },
      SHIP,
    ],
  },
  summer: {
    title: "Made for the heat.",
    sub: "Light, breathable pairs, checked before they ship.",
    checksTitle: "What we check",
    pillars: [
      { tag: "Straps and buckles", title: "Straps that stay put", text: "Straps and buckles set to hold the foot steady without rubbing." },
      { tag: "Footbeds", title: "Cork and cushioned footbeds", text: "Footbeds that shape to the foot and stay comfortable through long, hot days." },
      { tag: "Grip", title: "Soles with grip", text: "Rubber outsoles that hold on smooth floors and hot pavement." },
      { tag: "Breathable", title: "Open, airy builds", text: "Open designs and breathable linings that keep feet cool in the heat." },
    ],
    checks: [
      { name: "Strap check", result: "Checked that straps and buckles hold firm" },
      { name: "Colour check", result: "Checked that colours match the approved sample" },
      SHIP,
    ],
  },
  rainy: {
    title: "Built for the rain.",
    sub: "Water-resistant pairs with good grip, checked before they ship.",
    checksTitle: "What we check",
    pillars: [
      { tag: "Water-resistant", title: "Uppers that shed water", text: "Water-resistant leathers and coated uppers that keep rain from soaking through." },
      { tag: "Grip", title: "Soles for wet ground", text: "Lugged rubber soles that hold their grip on wet roads and slick floors." },
      { tag: "Quick-drying", title: "Linings that dry fast", text: "Linings and footbeds that dry quickly between downpours." },
      { tag: "Closed-toe", title: "Covered toes", text: "Closed-toe sandals and boots that keep feet covered through puddles." },
    ],
    checks: [
      { name: "Water check", result: "Checked that water stays out of the upper" },
      { name: "Grip check", result: "Checked that soles hold on wet surfaces" },
      SHIP,
    ],
  },
  autumn: {
    title: "Ready for the first cold snap.",
    sub: "Leather and suede boots, checked before they ship.",
    checksTitle: "What we check",
    pillars: [
      { tag: "Leather and suede", title: "Selected leathers", text: "Cowhide leathers and suedes chosen for each style, and checked before they are cut." },
      { tag: "All-weather", title: "Soles for changing weather", text: "Rubber soles that keep their grip on wet leaves and cold mornings." },
      { tag: "Construction", title: "Built to last", text: "Stitched and bonded soles that hold up through a full season of wear." },
      { tag: "Lined", title: "Warmth without bulk", text: "Leather and soft textile linings that add warmth without the weight of a winter boot." },
    ],
    checks: [
      { name: "Leather check", result: "Checked for grain, colour and thickness before cutting" },
      { name: "Sole bond check", result: "Checked that soles hold firm to the upper" },
      SHIP,
    ],
  },
  winter: {
    title: "Built for the cold.",
    sub: "Waterproof, cold-rated boots, checked before they ship.",
    checksTitle: "What we check",
    pillars: [
      { tag: "Leather and suede", title: "Selected leathers", text: "Cowhide leathers and suedes chosen for each style, and checked before they are cut." },
      { tag: "Cold-rated", title: "Soles made for winter", text: "Rubber soles that stay flexible and keep their grip when the weather turns cold." },
      { tag: "Waterproof", title: "Waterproof construction", text: "Our waterproof styles are built with a sealed inner lining and taped seams to keep water out." },
      { tag: "Built for warmth", title: "Warm linings", text: "Insulated linings and footbeds that help keep feet warm on cold ground." },
    ],
    checks: [
      { name: "Waterproof test", result: "Checked that water stays out" },
      { name: "Cold rating test", result: "Checked for warmth and flexibility in the cold" },
      SHIP,
    ],
  },
  holiday: {
    title: "Dressed for the season.",
    sub: "Party finishes and warm cuffs, checked before they ship.",
    checksTitle: "What we check",
    pillars: [
      { tag: "Finishes", title: "Patent and shine", text: "Patent leathers and polished finishes kept clean and even from pair to pair." },
      { tag: "Comfort", title: "Steady heels", text: "Padded footbeds and steady heels for long evenings out." },
      { tag: "Warmth", title: "Fur-cuff boots", text: "Fur-cuff boots with warm linings for cold nights out." },
      { tag: "Your labels", title: "Ready for your shelves", text: "Pairs boxed and packed by the case, with your own labels and barcodes as ordered." },
    ],
    checks: [
      { name: "Finish check", result: "Checked that patent and shine are free of marks" },
      { name: "Pair match check", result: "Checked that left and right match in colour and size" },
      SHIP,
    ],
  },
};

const pick = (own: string | undefined, built: string) => (own && own.trim() ? own : built);

/** A season's section as shown: the admin's words over the built-in ones, field by field. */
export function standardsWith(base: Standards, edit: StandardsEdit | undefined): Standards {
  if (!edit) return base;
  return {
    title: pick(edit.title, base.title),
    sub: pick(edit.sub, base.sub),
    checksTitle: pick(edit.checksTitle, base.checksTitle),
    pillars: base.pillars.map((p, i) => ({ tag: pick(edit.pillars?.[i]?.tag, p.tag), title: pick(edit.pillars?.[i]?.title, p.title), text: pick(edit.pillars?.[i]?.text, p.text) })),
    checks: base.checks.map((c, i) => ({ name: pick(edit.checks?.[i]?.name, c.name), result: pick(edit.checks?.[i]?.result, c.result) })),
  };
}
