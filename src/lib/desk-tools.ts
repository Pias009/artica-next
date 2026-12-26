import type { IconName } from "@/components/Icon";
import { aboutPhoto } from "./about-photos";
import { CONTAINERS, LEAD_DAYS, MARKET_COUNTRIES, MARKETS, SHELF_DAYS, SIZE_CHART } from "./buyer-desk";

/** A photo from the company's own factory and showroom shoot (Cloudinary). */
const own = (slug: string) => aboutPhoto(slug)!.src;

const men9 = SIZE_CHART.men.find((r) => r.us === "9")!;
const hc = CONTAINERS[CONTAINERS.length - 1];

/** A card's picture: a photo filling the frame, a cutout boot on the card ground, or the dotted world map. */
type DeskImage = { src: string; fit: "cover" | "contain" | "map" };

export type DeskTool = {
  href: string;
  /** Planning the order, or checking who you're buying from. */
  group: "plan" | "check";
  /** Also on the home page, which has its own sections for the others. */
  home?: boolean;
  icon: IconName;
  title: string;
  fact: string;
  cta: string;
  image: DeskImage;
};

/** Each buyer-desk page with the one fact that sells it, in the order a buyer needs them. */
export const DESK: DeskTool[] = [
  {
    href: "/buying-guide",
    group: "plan",
    icon: "list",
    image: { src: own("showroom-boots"), fit: "cover" },
    title: "Buying guide",
    fact: "First import? Start here",
    cta: "Read the guide",
  },
  {
    href: "/business-plan",
    group: "plan",
    icon: "percent",
    image: { src: "/images/models/08-banner-duo-campaign-pavilion.jpg", fit: "cover" },
    title: "Business planner",
    fact: "Your budget, cost and margin",
    cta: "Plan a season",
  },
  {
    href: "/order-calendar",
    group: "plan",
    icon: "clock",
    image: { src: "/images/models/05-kids-pop-pink-combat-lookbook.jpg", fit: "cover" },
    title: "Order calendar",
    fact: `Order ${LEAD_DAYS.bulk + LEAD_DAYS.delivery + SHELF_DAYS} days before you sell`,
    cta: "Plan your dates",
  },
  {
    href: "/container-planner",
    group: "plan",
    home: true,
    icon: "box",
    image: { src: own("step-cartons"), fit: "cover" },
    title: "Container planner",
    fact: `${hc.cases} cases fill a ${hc.name}`,
    cta: "Plan a load",
  },
  {
    href: "/ship-to",
    group: "plan",
    home: true,
    icon: "truck",
    image: { src: "/images/world-dots.svg", fit: "map" },
    title: "Ships to your country",
    fact: `${MARKET_COUNTRIES.length} countries, ${MARKETS.length} trade lanes`,
    cta: "Check your country",
  },
  {
    href: "/size-guide",
    group: "plan",
    home: true,
    icon: "rows",
    image: { src: "/images/workshop-boot-men.webp", fit: "contain" },
    title: "Size guide",
    fact: `US ${men9.us} = EU ${men9.eu} = UK ${men9.uk}`,
    cta: "See all sizes",
  },
  {
    href: "/quality",
    group: "check",
    home: true,
    icon: "shield",
    image: { src: own("room-testing-1"), fit: "cover" },
    title: "Quality and documents",
    fact: "Every batch inspected",
    cta: "How we check",
  },
  {
    href: "/verify",
    group: "check",
    home: true,
    icon: "lock",
    image: { src: "/images/hero-gallery-bg.jpg", fit: "cover" },
    title: "Verify us",
    fact: "We never change bank details by email",
    cta: "Ways to verify",
  },
  {
    href: "/meet",
    group: "check",
    home: true,
    icon: "camera",
    image: { src: own("showroom-table"), fit: "cover" },
    title: "Meet us",
    fact: "Factory tours on a video call",
    cta: "Book a call",
  },
];

/** Where each buyer-desk page sends the buyer next: plan the order, check the supplier, send the inquiry. */
export const DESK_NEXT: Record<string, { href: string; title: string; cta: string } | null> = {
  "/size-guide": { href: "/order-calendar", title: "Next: set your dates.", cta: "Plan your dates" },
  "/order-calendar": { href: "/container-planner", title: "Next: see how much to ship.", cta: "Plan a load" },
  "/container-planner": { href: "/ship-to", title: "Next: check your country.", cta: "Check your country" },
  "/ship-to": { href: "/quality", title: "Next: see how we check quality.", cta: "How we check" },
  "/business-plan": { href: "/quality", title: "Next: see how we check quality.", cta: "How we check" },
  "/quality": { href: "/verify", title: "Next: check who you're paying.", cta: "Ways to verify" },
  "/verify": { href: "/meet", title: "Next: meet the factory.", cta: "Book a call" },
  "/meet": null,
};
