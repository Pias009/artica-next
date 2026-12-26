import type { IconName } from "@/components/Icon";
import { categoryFor } from "./product-categories";
import type { Product } from "./products";

export type TechSpec = { icon: IconName; title: string; value: number; suffix: string; note: string; tag?: string; /** Shown as written, instead of the number. */ text?: string };

export const TECH: TechSpec[] = [
  { icon: "drop", title: "Waterproof", value: 6, suffix: " h", note: "Water immersion test", tag: "waterproof" },
  { icon: "snow", title: "Thermal lining", value: -25, suffix: "°C", note: "Shearling and wool", tag: "insulated" },
  { icon: "grid", title: "Grip outsole", value: 6, suffix: " mm", note: "Deep lug on snow and ice" },
  { icon: "bolt", title: "Flex sole", value: 100, suffix: "K", note: "Bend cycles, no cracks" },
  { icon: "boot", title: "Heel support", value: 3, suffix: " layer", note: "Firm counter, keeps shape" },
  { icon: "shield", title: "Tested zips", value: 10, suffix: "K", note: "Pulls per zip, lab tested", tag: "zip" },
];

/** Snow-and-ice grip is only claimed for boots whose own outsole is a lug one, never for sandals, pumps or flats. */
const hasSnowGrip = (p: Product) => /boot/i.test(categoryFor(p)) && p.materials.some((m) => /sole/i.test(m.label) && /\blug\b/i.test(m.value));

/** The spec tiles that are true of this style: the ones every style shares, plus those its tags and outsole earn. */
export const specsFor = (p: Product) => TECH.filter((t) => (t.icon === "grid" ? hasSnowGrip(p) : !t.tag || p.tags.includes(t.tag)));
