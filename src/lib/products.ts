/**
 * One source of truth for every product section, the Quick View and the inquiry list.
 * Style names, sizes, specs, ratios and lead times are client placeholders (see README).
 */

import { kidsPhotoStyles, womenPhotoStyles, type PhotoStyle } from "./catalog-photos";
import shots from "./cloudinary-shots.json";
import { onLive } from "./content/live";
import type { AddedProduct, ProductEdit } from "./content/model";
import { categoryFor } from "./product-categories";
import type { SeasonId } from "./season";
import { SMALL, words } from "./site-words";

export type ProductLine = "men" | "women" | "kids";
export type Filter = ProductLine | "waterproof" | "insulated" | "all";
export type Scene = "sage" | "sand" | "blush" | "stone";
export type MaterialIcon = "boot" | "snow" | "layers" | "sole" | "zip" | "heel" | "tag" | "drop";

export type Material = { icon: MaterialIcon; label: string; value: string };
export type Hotspot = { id: string; label: string; value: string; x: number; y: number };
export type Shot = { src: string; w: number; h: number };

export type Product = {
  id: string;
  slug: string;
  name: string;
  type: string;
  line: ProductLine;
  /** Picked in the admin panel; otherwise worked out from the type (product-categories.ts). */
  category?: string;
  badge?: "Top reorder" | "New" | "Trending";
  sizes: string;
  sizeRun: string[];
  spec: string;
  tags: string[];
  outer: Shot;
  zip?: Shot;
  desc: string;
  materials: Material[];
  hotspots: Hotspot[];
  color: { name: string; hex: string };
  scene: Scene;
  /** "−25°C" style rating shown in the spotlight, if any. */
  rating?: string;
  /** Set from the admin panel (content/model.ts): listed first, and pinned to these seasons. */
  featured?: boolean;
  pinnedSeasons?: SeasonId[];
};

/** Wholesale terms shared by every style. */
export const PACK = 12; // pairs per case
export const MOQ_CASES = 25; // 300 pairs
export const STEP_CASES = 5;
export const MOQ_PAIRS = MOQ_CASES * PACK;
export const PRIVATE_LABEL_MIN = 600;
export const LEAD = { quote: "24h", samples: "10d", bulk: "45d", delivery: "20d" } as const;
/** Indicative pallet load (client placeholder; confirmed on each quote). */
export const CASES_PER_PALLET = 30;
/** Volume thresholds a buyer moves through, in pairs per style. */
export const TIERS = [
  { pairs: MOQ_CASES * PACK, label: "Minimum order" },
  { pairs: 600, label: "Private label" },
  { pairs: 1000, label: "Tier pricing" },
] as const;

export const LINE_LABEL: Record<ProductLine, string> = { men: "Men", women: "Women", kids: "Kids" };

/** Pairs of each size inside one 12-pair case, per line. */
export const CASE_PACK: Record<ProductLine, [size: string, pairs: number][]> = {
  men: [["7", 1], ["8", 2], ["9", 2], ["10", 3], ["11", 2], ["12", 1], ["13", 1]],
  women: [["5", 1], ["6", 2], ["7", 3], ["8", 3], ["9", 2], ["10", 1]],
  kids: [["11", 1], ["12", 2], ["13", 2], ["1", 3], ["2", 2], ["3", 1], ["4", 1]],
};

export const img = (file: string) => `/images/${file}.webp`;
const shot = (file: string, w: number, h: number): Shot => ({ src: img(file), w, h });

export const SIZES: Record<ProductLine, string> = { men: "US 7–13", women: "US 5–10", kids: "Youth 11–4" };
const SCENES: Scene[] = ["sage", "sand", "blush", "stone"];
const cloudShots: Record<string, Shot> = shots;
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Turns a studio photo row (catalog-photos.ts) into a full style, cutout served from Cloudinary. */
const fromPhoto = (line: ProductLine) => (s: PhotoStyle, i: number): Product => {
  const tags = [line, ...(s.tags ?? [])];
  return {
    id: `${line[0]}${String(i + 1).padStart(2, "0")}`,
    slug: slugify(s.name),
    name: s.name,
    type: s.type,
    line,
    sizes: SIZES[line],
    sizeRun: CASE_PACK[line].map(([size]) => size),
    spec: `${s.upper} · ${s.heel ?? s.sole}`,
    tags,
    outer: cloudShots[s.photo],
    desc: s.desc,
    materials: [
      { icon: "boot", label: "Upper", value: s.upper },
      ...(tags.includes("insulated") ? [{ icon: "snow", label: "Lining", value: "Warm lining" } as const] : []),
      { icon: /zip/i.test(s.closure) ? "zip" : "tag", label: "Closure", value: s.closure },
      { icon: "sole", label: "Outsole", value: s.sole },
      ...(s.heel ? [{ icon: "heel", label: "Heel", value: s.heel } as const] : []),
    ],
    hotspots: [],
    color: { name: s.color[0], hex: s.color[1] },
    scene: SCENES[i % SCENES.length],
  };
};

export const products: Product[] = [
  {
    id: "p04",
    slug: "nord",
    name: "Nord",
    type: "Leather lace-up boot",
    line: "men",
    badge: "Top reorder",
    sizes: "US 7–13",
    sizeRun: CASE_PACK.men.map(([s]) => s),
    spec: "Leather · Shearling",
    tags: ["men", "waterproof", "insulated", "leather", "lace"],
    outer: shot("p04-men-leather-winter-lace-up-outer-view", 1233, 866),
    zip: shot("p04-men-leather-winter-lace-up-zip-view", 1256, 891),
    desc: "Black leather lace-up boot with grey wool herringbone collar and metal hooks",
    materials: [
      { icon: "boot", label: "Upper", value: "Full-grain leather" },
      { icon: "snow", label: "Lining", value: "Shearling blend" },
      { icon: "layers", label: "Collar", value: "Wool herringbone" },
      { icon: "sole", label: "Outsole", value: "Rubber lug, 6 mm" },
      { icon: "zip", label: "Closure", value: "Laces + side zip" },
      { icon: "heel", label: "Heel", value: "3 cm" },
    ],
    hotspots: [
      { id: "collar", label: "Collar", value: "Wool herringbone", x: 17, y: 18 },
      { id: "eyelets", label: "Eyelets", value: "Metal hooks", x: 40, y: 16 },
      { id: "upper", label: "Upper", value: "Full-grain leather", x: 62, y: 64 },
      { id: "welt", label: "Welt", value: "Stitched, sealed", x: 80, y: 81 },
      { id: "outsole", label: "Outsole", value: "Rubber lug, 6 mm", x: 42, y: 94 },
    ],
    color: { name: "Black", hex: "#1D1E19" },
    scene: "sage",
    rating: "−25°C",
  },
  {
    id: "p05",
    slug: "tundra",
    name: "Tundra",
    type: "Shearling leather zip boot",
    line: "men",
    badge: "New",
    sizes: "US 7–13",
    sizeRun: CASE_PACK.men.map(([s]) => s),
    spec: "Leather · Side zip",
    tags: ["men", "insulated", "leather", "zip"],
    outer: shot("p05-leather-shearling-zip-boot-outer-view", 788, 616),
    desc: "Black smooth leather ankle boot with long diagonal side zip and stitched cap toe",
    materials: [
      { icon: "boot", label: "Upper", value: "Smooth leather" },
      { icon: "snow", label: "Lining", value: "Shearling blend" },
      { icon: "tag", label: "Toe", value: "Stitched cap toe" },
      { icon: "sole", label: "Outsole", value: "Rubber lug" },
      { icon: "zip", label: "Closure", value: "Diagonal side zip" },
      { icon: "heel", label: "Heel", value: "3 cm" },
    ],
    hotspots: [
      { id: "pull", label: "Zip pull", value: "Metal, easy grip", x: 15, y: 11 },
      { id: "zip", label: "Side zip", value: "Long diagonal zip", x: 40, y: 48 },
      { id: "toe", label: "Toe", value: "Stitched cap toe", x: 80, y: 72 },
      { id: "outsole", label: "Outsole", value: "Rubber lug", x: 55, y: 92 },
    ],
    color: { name: "Black", hex: "#1D1E19" },
    scene: "sand",
  },
  {
    id: "p01",
    slug: "mira",
    name: "Mira",
    type: "Suede ankle zip boot",
    line: "women",
    badge: "Top reorder",
    sizes: "US 5–10",
    sizeRun: CASE_PACK.women.map(([s]) => s),
    spec: "Suede · Block heel",
    tags: ["women", "insulated", "suede", "zip"],
    outer: shot("p01-women-suede-ankle-outer-view", 984, 916),
    zip: shot("p01-women-suede-ankle-zip-view", 1020, 917),
    desc: "Black suede ankle boot with inside zip, branded Chime Long pull and block heel",
    materials: [
      { icon: "boot", label: "Upper", value: "Suede" },
      { icon: "snow", label: "Lining", value: "Warm lining" },
      { icon: "zip", label: "Closure", value: "Inside zip" },
      { icon: "tag", label: "Zip pull", value: "Branded Chime Long" },
      { icon: "heel", label: "Heel", value: "Block heel" },
      { icon: "sole", label: "Outsole", value: "Rubber lug" },
    ],
    hotspots: [
      { id: "pull", label: "Zip pull", value: "Branded Chime Long", x: 28, y: 11 },
      { id: "upper", label: "Upper", value: "Soft black suede", x: 55, y: 55 },
      { id: "heel", label: "Heel", value: "Block heel", x: 15, y: 82 },
      { id: "outsole", label: "Outsole", value: "Rubber lug", x: 72, y: 93 },
    ],
    color: { name: "Black", hex: "#1D1E19" },
    scene: "sage",
  },
  {
    id: "p02",
    slug: "mira-tall",
    name: "Mira Tall",
    type: "Knee-high suede boot",
    line: "women",
    badge: "Trending",
    sizes: "US 5–10",
    sizeRun: CASE_PACK.women.map(([s]) => s),
    spec: "Suede · Full zip",
    tags: ["women", "suede", "zip", "tall"],
    outer: shot("p02-women-tall-suede-outer-view", 647, 1156),
    zip: shot("p02-women-tall-suede-zip-view", 657, 1096),
    desc: "Black suede knee-high boot with full-length zip and block heel",
    materials: [
      { icon: "boot", label: "Upper", value: "Suede" },
      { icon: "snow", label: "Lining", value: "Warm lining" },
      { icon: "layers", label: "Shaft", value: "38 cm" },
      { icon: "zip", label: "Closure", value: "Full-length zip" },
      { icon: "heel", label: "Heel", value: "Block heel" },
      { icon: "sole", label: "Outsole", value: "Rubber lug" },
    ],
    hotspots: [],
    color: { name: "Black", hex: "#1D1E19" },
    scene: "stone",
  },
  {
    id: "p03",
    slug: "pop",
    name: "Pop",
    type: "Patent lace-up boot",
    line: "kids",
    badge: "New",
    sizes: "Youth 11–4",
    sizeRun: CASE_PACK.kids.map(([s]) => s),
    spec: "Patent · Side zip",
    tags: ["kids", "patent", "lace", "pink"],
    outer: shot("p03-pink-patent-lace-up-outer-view", 948, 751),
    zip: shot("p03-pink-patent-lace-up-zip-view", 932, 720),
    desc: "Pink patent 8-eyelet lace-up boot with black laces, black collar trim and side zip",
    materials: [
      { icon: "boot", label: "Upper", value: "Patent" },
      { icon: "tag", label: "Eyelets", value: "8 eyelets" },
      { icon: "layers", label: "Collar", value: "Black trim" },
      { icon: "zip", label: "Closure", value: "Laces + side zip" },
      { icon: "sole", label: "Sole", value: "Welt-look rubber" },
      { icon: "drop", label: "Finish", value: "Wipe-clean" },
    ],
    hotspots: [
      { id: "collar", label: "Collar", value: "Black trim", x: 28, y: 7 },
      { id: "eyelets", label: "Eyelets", value: "8 eyelets", x: 47, y: 38 },
      { id: "upper", label: "Upper", value: "Pink patent", x: 25, y: 48 },
      { id: "sole", label: "Sole", value: "Welt-look rubber", x: 45, y: 90 },
    ],
    color: { name: "Pink", hex: "#EFC3C6" },
    scene: "blush",
  },
  ...womenPhotoStyles.map(fromPhoto("women")),
  ...kidsPhotoStyles.map(fromPhoto("kids")),
];

export const byId: Record<string, Product> = Object.fromEntries(products.map((p) => [p.id, p]));
/** A style shown on the site, by its address; hidden styles are not found. */
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const inLine = (line: ProductLine) => products.filter((p) => p.line === line);

/* ---------- categories: shoes of the same kind in a line are one listing, shown once ---------- */

/** The category a shoe is listed under: "Chelsea boots", "Loafers"… */
export const categoryOf = (p: Product) => categoryFor(p);

const groupKey = (p: Product) => `${p.line}:${categoryOf(p)}`;
const GROUPS = new Map<string, Product[]>();
const regroup = (list: Product[]) => {
  GROUPS.clear();
  for (const p of list) GROUPS.set(groupKey(p), [...(GROUPS.get(groupKey(p)) ?? []), p]);
};
regroup(products);

/** Every shoe in p's category and line, p included, in catalogue order. */
export const groupOf = (p: Product) => GROUPS.get(groupKey(p))?.filter((x) => x === p || products.includes(x)) ?? [p];
/* ---------- edits from the admin panel ---------- */

/** Every style, hidden ones included (the admin panel lists them all). `products` is what the site shows. */
export const allProducts: Product[] = [...products];
const BUILT = [...products];
const BASE = new Map(products.map((p) => [p.id, { ...p }]));
/** A style as built, before any admin edit. */
export const builtIn = (id: string) => BASE.get(id);
/** Every style as built, before any admin edit. */
export const builtInProducts = () => [...BASE.values()];

/** A style with an admin edit laid over it: any field left out keeps the base value; null removes an optional one. */
export function mergeEdit(base: Product, e: ProductEdit): Product {
  const line = e.line ?? base.line;
  const tags = e.tags ?? base.tags;
  return {
    ...base,
    name: e.name?.trim() || base.name,
    desc: e.desc?.trim() || base.desc,
    type: e.type?.trim() || base.type,
    line,
    category: e.category === "" ? undefined : (e.category ?? base.category),
    badge: e.badge === "none" ? undefined : (e.badge ?? base.badge),
    sizes: e.sizes?.trim() || base.sizes,
    sizeRun: e.sizeRun ?? base.sizeRun,
    spec: e.spec?.trim() || base.spec,
    // the line is always a tag: the site's filters and search go by it
    tags: [line, ...tags.filter((t) => t !== "men" && t !== "women" && t !== "kids")],
    outer: e.outer ?? base.outer,
    zip: e.zip === null ? undefined : (e.zip ?? base.zip),
    materials: e.materials ?? base.materials,
    color: e.color ?? base.color,
    scene: e.scene ?? base.scene,
    rating: e.rating === null ? undefined : (e.rating ?? base.rating),
    featured: !!e.featured,
    pinnedSeasons: e.seasons?.length ? e.seasons : undefined,
  };
}

/**
 * Applies the admin panel's product edits to the catalogue in place, so every list, page and tool that reads
 * `products` sees them: added styles join the list, hidden ones leave it, featured ones move to the front, and edited
 * fields replace the built-in ones. Idempotent: it starts from the built-in values each time. Run on the server by
 * content/store.ts and in the browser below, from the edits printed into the page.
 */
export function applyProductEdits(edits: Record<string, ProductEdit>, added: AddedProduct[] = [], order: string[] = []) {
  for (const p of allProducts) if (!BASE.has(p.id)) delete byId[p.id];
  const extra = added.filter((p) => !BASE.has(p.id)).map((p) => mergeEdit(p, edits[p.id] ?? {}));
  for (const p of BUILT) Object.assign(p, mergeEdit(BASE.get(p.id)!, edits[p.id] ?? {}));
  for (const p of extra) byId[p.id] = p;
  allProducts.splice(0, allProducts.length, ...BUILT, ...extra);
  regroup(allProducts);
  const shown = allProducts.filter((p) => edits[p.id]?.live !== false);
  // featured first, otherwise catalogue order
  // featured first; then the admin's order (Products → Arrange); then catalogue order
  const rank = (p: Product) => {
    const i = order.indexOf(p.id);
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  shown.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || rank(a) - rank(b) || allProducts.indexOf(a) - allProducts.indexOf(b));
  products.splice(0, products.length, ...shown);
}
onLive((c) => {
  applyProductEdits(c.products, c.added, c.merch?.order);
  // the lines' names (Pages → On every page → Small words)
  const { men, women, kids } = words(SMALL);
  Object.assign(LINE_LABEL, { men, women, kids });
});

/** One shoe per category, keeping the first of each in list order (so a filter's best match fronts its category). */
export function collapse(list: Product[]) {
  const seen = new Set<string>();
  return list.filter((p) => {
    const k = groupKey(p);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
/** A line's categories, one lead shoe each. */
export const stylesIn = (line: ProductLine) => collapse(inLine(line));

/* ---------- detail crops (cut from the same photos with CSS, no extra files) ---------- */

export type Crop = {
  id: string;
  productId: string;
  label: string;
  shot: Shot;
  /** Crop center and width, as fractions of the source photo. */
  cx: number;
  cy: number;
  w: number;
};

const P = byId;
export const CROPS: Crop[] = [
  { id: "collar", productId: "p04", label: "Wool collar", shot: P.p04.outer, cx: 0.17, cy: 0.2, w: 0.25 },
  { id: "eyelets", productId: "p04", label: "Metal hooks", shot: P.p04.outer, cx: 0.44, cy: 0.27, w: 0.27 },
  { id: "lining", productId: "p04", label: "Shearling lining", shot: P.p04.zip!, cx: 0.71, cy: 0.2, w: 0.25 },
  { id: "stitching", productId: "p04", label: "Stitched welt", shot: P.p04.outer, cx: 0.68, cy: 0.8, w: 0.25 },
  { id: "zip-pull", productId: "p01", label: "Chime Long zip pull", shot: P.p01.zip!, cx: 0.77, cy: 0.3, w: 0.26 },
  { id: "heel", productId: "p02", label: "Block heel", shot: P.p02.zip!, cx: 0.67, cy: 0.86, w: 0.46 },
  { id: "patent", productId: "p03", label: "Pink patent", shot: P.p03.zip!, cx: 0.51, cy: 0.33, w: 0.32 },
];
export const cropsFor = (productId: string) => CROPS.filter((c) => c.productId === productId);

/** Background styles that show a crop at a given box aspect (width / height). */
export function cropStyle(c: Pick<Crop, "shot" | "cx" | "cy" | "w">, aspect = 4 / 5) {
  const { w: W, h: H, src } = c.shot;
  const h = Math.min(1, (c.w * W) / (H * aspect));
  const x = Math.min(Math.max(c.cx - c.w / 2, 0), 1 - c.w);
  const y = Math.min(Math.max(c.cy - h / 2, 0), 1 - h);
  return {
    backgroundImage: `url(${src})`,
    backgroundSize: `${100 / c.w}% auto`,
    backgroundPosition: `${c.w < 1 ? (x / (1 - c.w)) * 100 : 50}% ${h < 1 ? (y / (1 - h)) * 100 : 50}%`,
    backgroundRepeat: "no-repeat",
  } as const;
}

/* ---------- filters ---------- */

/** Every query word must start a word somewhere in the style's text ("red" finds "Red", not "flared"). */
export function filterProducts(list: Product[], filter: Filter, query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const starts = words.map((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
  return list.filter((p) => {
    if (filter !== "all" && !p.tags.includes(filter)) return false;
    const text = [p.name, p.type, categoryOf(p), p.spec, p.line, p.id, p.color.name, p.desc, ...p.tags].join(" ").toLowerCase();
    return starts.every((re) => re.test(text));
  });
}

/** Other categories to stock alongside p: its own line first, never p's own category (that has its own picker). */
export const related = (p: Product, n = 4) => {
  const others = products.filter((x) => groupKey(x) !== groupKey(p));
  return collapse([...others.filter((x) => x.line === p.line), ...others.filter((x) => x.line !== p.line)]).slice(0, n);
};

export const badgeTone = (b?: Product["badge"]) => (b === "New" ? "new" : "hot");
