/*
 * The business plan as a brief for the business consultant: what the buyer needs from us (the planner's last step),
 * laid out with the plan itself, and the check of both that Kai and the consultant work from. Anything that came from
 * a browser is read here field by field, so the server never trusts it as it is. Pure and unit-tested.
 */

import { marketOf } from "../buyer-desk";
import { COUNTRIES, country, inSentence } from "../countries";
import { fromIsoDay, isoDay } from "../order-plan";
import { byId, LINE_LABEL, MOQ_CASES, PRIVATE_LABEL_MIN, type ProductLine } from "../products";
import { addDays, defaultPlan, EXAMPLE, fmt, LEVELS, seasonName, type Level, type Plan, type PlanInput } from "./index";

/* ---- What the buyer needs ---- */

export const BUSINESS = {
  shop: "Shop or store",
  online: "Online store",
  distributor: "Distributor or wholesaler",
  brand: "Private label brand",
  opening: "Not open yet",
  other: "Something else",
};
export const CHANNELS = {
  shop: "Own shop",
  website: "Own website",
  marketplace: "Amazon, eBay or similar",
  social: "Social media",
  market: "Market stall",
  wholesale: "To other shops",
};
export const VOLUME = {
  none: "Not selling shoes yet",
  "100": "Under 100 pairs a month",
  "500": "100 to 500 pairs a month",
  "2000": "500 to 2,000 pairs a month",
  more: "Over 2,000 pairs a month",
};
export const SAMPLES = { yes: "Yes, samples first", no: "No samples" };
export const LOGO = {
  none: "No, your brand is fine",
  shoe: "My logo on the shoes",
  box: "My logo on the shoes and boxes",
};
export const TERMS = {
  unsure: "Not sure, please advise",
  DDP: "DDP: to my door, duty paid",
  FOB: "FOB: I arrange the shipping",
  EXW: "EXW: I collect from the factory",
};

export type Needs = {
  business: keyof typeof BUSINESS | "";
  channels: (keyof typeof CHANNELS)[];
  volume: keyof typeof VOLUME | "";
  samples: keyof typeof SAMPLES | "";
  logo: keyof typeof LOGO | "";
  terms: keyof typeof TERMS | "";
  /** What they'd like to pay per pair (USD); 0 while not given. */
  targetPrice: number;
  /** yyyy-mm-dd, or empty */
  deliverBy: string;
  sizes: string;
  notes: string;
};
export const NO_NEEDS: Needs = { business: "", channels: [], volume: "", samples: "", logo: "", terms: "", targetPrice: 0, deliverBy: "", sizes: "", notes: "" };

const record = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
const oneOf = <K extends string>(options: Record<K, string>, v: unknown): K | "" => (typeof v === "string" && Object.hasOwn(options, v) ? (v as K) : "");
const words = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const within = (v: unknown, min: number, max: number, otherwise: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : otherwise);

function readDay(v: unknown) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return "";
  // 2027-02-31 rolls over to March: not a day
  return isoDay(fromIsoDay(v)) === v ? v : "";
}

export function readNeeds(raw: unknown): Needs {
  const r = record(raw);
  return {
    business: oneOf(BUSINESS, r.business),
    channels: Array.isArray(r.channels) ? (Object.keys(CHANNELS) as Needs["channels"]).filter((c) => (r.channels as unknown[]).includes(c)) : [],
    volume: oneOf(VOLUME, r.volume),
    samples: oneOf(SAMPLES, r.samples),
    logo: oneOf(LOGO, r.logo),
    terms: oneOf(TERMS, r.terms),
    targetPrice: within(r.targetPrice, 0, 500, 0),
    deliverBy: readDay(r.deliverBy),
    sizes: words(r.sizes, 500),
    notes: words(r.notes, 2000),
  };
}

/** The planner's answers as sent by a browser, with anything missing or out of range set right. */
export function readPlanInput(raw: unknown): PlanInput {
  const r = record(raw);
  const level = typeof r.level === "string" && Object.hasOwn(LEVELS, r.level) ? (r.level as Level) : "new";
  const base = defaultPlan(level, COUNTRIES.find((c) => c.code === r.country)?.code ?? "US");
  const freight = record(r.freight);
  const box = record(freight.container);
  const seen = new Set<string>();
  return {
    ...base,
    firstOrder: typeof r.firstOrder === "boolean" ? r.firstOrder : base.firstOrder,
    lines: Array.isArray(r.lines) ? (Object.keys(LINE_LABEL) as ProductLine[]).filter((l) => (r.lines as unknown[]).includes(l)) : [],
    target: words(r.target, 40),
    budget: within(r.budget, 1000, 10_000_000, base.budget),
    fob: within(r.fob, 1, 500, base.fob),
    styles: (Array.isArray(r.styles) ? r.styles : [])
      .map((s) => record(s))
      .flatMap(({ id, cases }) =>
        typeof id === "string" && Object.hasOwn(byId, id) && Number.isInteger(cases) && (cases as number) >= MOQ_CASES && (cases as number) <= 10_000 && !seen.has(id) && seen.add(id)
          ? [{ id, cases: cases as number }]
          : [],
      )
      .slice(0, 60),
    freight: {
      lclPerCbm: within(freight.lclPerCbm, 0, 50_000, base.freight.lclPerCbm),
      container: Object.fromEntries(Object.entries(base.freight.container).map(([k, v]) => [k, within(box[k], 0, 50_000, v)])) as PlanInput["freight"]["container"],
    },
    insurancePct: within(r.insurancePct, 0, 5, base.insurancePct),
    dutyPct: within(r.dutyPct, 0, 100, 0),
    vatPct: within(r.vatPct, 0, 40, 0),
    fees: within(r.fees, 0, 100_000, base.fees),
    price: within(r.price, 0, 5000, 0),
    targetMargin: within(r.targetMargin, 0.05, 0.9, base.targetMargin),
    markdownPct: within(r.markdownPct, 0, 90, base.markdownPct),
    sellThrough: within(r.sellThrough, 0.1, 1, base.sellThrough),
  };
}

/* ---- The brief ---- */

export type PlanSection = { title: string; rows: [label: string, value: string][] };
const NONE = "Not given";
/** The check's section in the brief: for the consultant, left out of the buyer's own copy. */
export const TO_CHECK = "To check";

/** The plan and the buyer's needs in the order a consultant reads them. No contact details: those are added by whoever has them. */
export function planSections(p: Plan, needs: Needs): PlanSection[] {
  const { input, target, shipment, cost, margin, cash } = p;
  return [
    {
      title: "Business",
      rows: [
        ["Stage", LEVELS[input.level].name],
        ["Type", needs.business ? BUSINESS[needs.business] : NONE],
        ["Sells through", needs.channels.map((c) => CHANNELS[c]).join(", ") || NONE],
        ["Shoes sold now", needs.volume ? VOLUME[needs.volume] : NONE],
        ["Market", p.timing.country?.name ?? input.country],
        ["Customers", input.lines.map((l) => LINE_LABEL[l]).join(", ") || "All"],
        ["Ordered before", input.firstOrder ? "No, first order" : "Yes"],
      ],
    },
    {
      title: "Order",
      rows: [
        ["Season", `${seasonName(target.season)} ${target.start.getFullYear()} (${fmt.date(target.start)} to ${fmt.date(target.end)})`],
        ["Order by", target.verdict === "late" ? `${fmt.date(target.orderBy)} (passed)` : fmt.date(target.orderBy)],
        ["Budget", fmt.usd(input.budget)],
        ["Quantity", `${p.picks.length} ${p.picks.length === 1 ? "style" : "styles"}, ${p.cases.toLocaleString("en-US")} cases, ${p.pairs.toLocaleString("en-US")} pairs`],
        ["Ships as", shipment.lcl ? `Shared container (LCL), ${shipment.cbm.toFixed(1)} m³` : `${shipment.count} × ${shipment.container.name}`],
      ],
    },
    {
      title: "Needs",
      rows: [
        ["Samples", needs.samples ? SAMPLES[needs.samples] : NONE],
        ["Own logo", needs.logo ? LOGO[needs.logo] : NONE],
        ["Sizes and colours", needs.sizes || NONE],
        ["Target price", needs.targetPrice ? `${fmt.usd(needs.targetPrice, 2)} a pair` : NONE],
        ["Delivery terms", needs.terms ? TERMS[needs.terms] : NONE],
        ["Needed by", needs.deliverBy ? fmt.date(fromIsoDay(needs.deliverBy)) : NONE],
      ],
    },
    {
      title: "Planning figures (the buyer's, not quoted)",
      rows: [
        ["Price per pair (FOB)", `${fmt.usd(input.fob, 2)}${input.fob === EXAMPLE.fob ? " (our example)" : ""}`],
        ["Import duty", input.dutyPct ? `${input.dutyPct}%` : NONE],
        ["Import VAT / GST", input.vatPct ? `${input.vatPct}%` : NONE],
        ["Landed cost", `${fmt.usd(cost.perPair, 2)} a pair, ${fmt.usd(cost.total)} in all`],
        ["Selling price", `${fmt.usd(p.price, 2)} (${fmt.pct(margin.unitMargin)} margin)`],
        ["Break-even", `${fmt.pct(margin.breakEven)} sold`],
        ["Profit", `${fmt.usd(p.chosen.profit)} with ${fmt.pct(input.sellThrough)} sold at full price`],
        ["Most cash tied up", fmt.usd(cash.peak)],
      ],
    },
  ];
}

/* ---- The check ---- */

export type PlanReview = { good: string[]; risks: string[]; missing: string[] };

/** What is sound in the plan, what could cost the buyer money, and what the consultant still needs to know. */
export function reviewPlan(p: Plan, needs: Needs): PlanReview {
  const { input, target, margin, cash, timing } = p;
  const good: string[] = [];
  const risks: string[] = [];
  const missing: string[] = [];
  const season = `${seasonName(target.season).toLowerCase()} ${target.start.getFullYear()}`;
  const lands = addDays(p.today, timing.leadDays);

  if (target.verdict === "on-time") good.push(`The timing works for ${season} if you order by ${fmt.date(target.orderBy)}.`);
  else if (target.verdict === "tight") risks.push(`Timing is tight for ${season}: ordered now, stock arrives around ${fmt.date(target.arrival)}, after the season starts.`);
  else risks.push(`It's too late for ${season}: ordered now, stock arrives around ${fmt.date(target.arrival)}. Pick a later season in step 2.`);
  if (needs.deliverBy && fromIsoDay(needs.deliverBy) < lands)
    risks.push(`You need the shoes by ${fmt.date(fromIsoDay(needs.deliverBy))}, but an order placed today lands around ${fmt.date(lands)}.`);

  if (cash.peak > input.budget * 1.05) risks.push(`The plan needs about ${fmt.usd(cash.peak)} in cash, more than your ${fmt.usd(input.budget)} budget.`);
  else if (cash.peak > input.budget) risks.push(`The plan uses your whole ${fmt.usd(input.budget)} budget (about ${fmt.usd(cash.peak)} in cash), with nothing left for surprises.`);
  else good.push(`The cash it needs, about ${fmt.usd(cash.peak)}, fits your ${fmt.usd(input.budget)} budget.`);

  if (margin.unitMargin <= 0) risks.push(`At ${fmt.usd(p.price, 2)} a pair you'd sell below your landed cost of ${fmt.usd(p.cost.perPair, 2)}.`);
  else if (margin.breakEven > 0.75) risks.push(`You only break even once ${fmt.pct(margin.breakEven)} of the pairs sell at full price. Check your selling price.`);
  else good.push(`At ${fmt.usd(p.price, 2)} a pair you keep a ${fmt.pct(margin.unitMargin)} margin and break even at ${fmt.pct(margin.breakEven)} sold.`);

  if (needs.logo === "shoe" || needs.logo === "box") {
    const small = p.picks.filter((x) => x.pairs < PRIVATE_LABEL_MIN).length;
    if (small) risks.push(`Your own logo starts at ${PRIVATE_LABEL_MIN} pairs a style; ${small === p.picks.length ? "none of your styles reaches that" : `${small} of your ${p.picks.length} styles ${small === 1 ? "is" : "are"} below that`}.`);
    else good.push(`Every style reaches the ${PRIVATE_LABEL_MIN} pairs needed for your own logo.`);
  }
  if (input.firstOrder && needs.samples === "no") risks.push("This is a first order without samples. We suggest checking fit and quality on samples before you pay for the full order.");
  if (needs.targetPrice && Math.abs(needs.targetPrice - input.fob) >= 0.5)
    risks.push(`Your target price is ${fmt.usd(needs.targetPrice, 2)} a pair, but the plan is worked out at ${fmt.usd(input.fob, 2)}. Use the same price in step 3 to see your real margin.`);
  const market = timing.market;
  if (market && (needs.terms === "DDP" || needs.terms === "FOB" || needs.terms === "EXW") && !market.terms.includes(needs.terms))
    risks.push(`${needs.terms} isn't one of our usual terms for ${inSentence(market.name)}. The consultant will tell you what's possible.`);

  if (input.fob === EXAMPLE.fob && !needs.targetPrice) missing.push(`A real price per pair: the plan still uses our ${fmt.usd(EXAMPLE.fob)} example. The consultant will quote yours.`);
  if (!input.dutyPct) missing.push("Your import duty rate, which raises the landed cost. A customs broker can give it.");
  const ask = [
    !needs.business && "your type of business",
    !needs.channels.length && "where you sell",
    !needs.volume && "how many pairs you sell now",
    !needs.samples && "whether you want samples",
    !needs.logo && "whether you want your own logo",
    !needs.sizes && "sizes and colours",
    !needs.terms && "delivery terms",
    !needs.deliverBy && "the date you need the shoes",
  ].filter((x) => x !== false);
  if (ask.length) missing.push(`In step 8: ${ask.join(", ")}.`);

  return { good, risks, missing };
}

/** The usual terms for a country, for the hint beside the question. */
export const usualTerms = (code: string) => {
  const c = country(code);
  return c ? marketOf(c.name)?.terms : undefined;
};

/** Plan, needs and check as plain text, for Kai's instructions. */
export function planBrief(p: Plan, needs: Needs) {
  const r = reviewPlan(p, needs);
  const list = (title: string, xs: string[]) => (xs.length ? [`${title}:`, ...xs.map((x) => `- ${x}`)] : []);
  return [
    ...planSections(p, needs).map((s) => `${s.title}: ${s.rows.map(([k, v]) => `${k}: ${v}`).join("; ")}.`),
    `Styles: ${p.picks.map((x) => `${x.product.name} (${x.cases} cases)`).join(", ")}.`,
    ...list("Check, good", r.good),
    ...list("Check, risky", r.risks),
    ...list("Check, missing", r.missing),
  ].join("\n");
}

/** The check as a chat reply, for when Kai answers without the AI model. */
export function reviewReply(r: PlanReview) {
  const part = (title: string, xs: string[]) => (xs.length ? [`**${title}**`, ...xs.map((x) => `- ${x}`)] : []);
  return [
    "I checked your plan against our lead times and order terms.",
    ...part("Good", r.good),
    ...part("Risky", r.risks),
    ...part("Missing", r.missing),
    r.risks.length ? "Fix the first risk before anything else, then send the plan to our business consultant in step 8." : "Next, send the plan to our business consultant in step 8 for real prices and dates.",
  ].join("\n");
}
