/** The category a shoe is listed under: worked out from its type, unless the admin panel picked one. */

/** First match on the shoe's type wins, so the specific kinds (chelsea, hiker…) come before the broad ones (lace-up, zip). */
const CATEGORY_RULES: [test: RegExp, label: string][] = [
  [/chelsea/, "Chelsea boots"],
  [/knee-high|tall/, "Tall boots"],
  [/snow boot/, "Snow boots"],
  [/hiker|work boot/, "Hiker boots"],
  [/sandal|slide/, "Sandals & slides"],
  [/loafer/, "Loafers"],
  [/derby|mary jane/, "Derbies & Mary Janes"],
  [/pump/, "Pumps"],
  [/flat/, "Flats"],
  [/sneaker|high-top/, "Sneakers"],
  [/combat/, "Combat boots"],
  [/lace|cuff/, "Lace-up boots"],
  [/ankle|zip/, "Ankle boots"],
];

/** Every category a style can be listed under. */
export const CATEGORIES = [...CATEGORY_RULES.map(([, label]) => label), "Boots"];

/** Worked out once per kind of shoe: every list, filter and season score on a page asks for it. */
const found = new Map<string, string>();
function fromType(type: string) {
  let label = found.get(type);
  if (label === undefined) found.set(type, (label = CATEGORY_RULES.find(([re]) => re.test(type.toLowerCase()))?.[1] ?? "Boots"));
  return label;
}

export function categoryFor(p: { type: string; line: string; category?: string }) {
  if (p.category) return p.category;
  const c = fromType(p.type);
  // Kids have a single lace-up, so it joins their ankle boots rather than standing alone.
  return p.line === "kids" && c === "Lace-up boots" ? "Ankle boots" : c;
}
