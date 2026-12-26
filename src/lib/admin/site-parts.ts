import {
  ASK,
  BUY,
  CALENDAR,
  CARD,
  CATALOG,
  CATALOG_VIEWS,
  COMPANY_MENU,
  CONTAINER,
  COOKIES,
  CRUMBS,
  DESK_PLAN,
  DRAWER,
  FLOATING,
  FOOTER,
  HEADER,
  HOME_LABELS,
  HOME_LANES,
  HOME_SHEETS,
  MOBILE,
  NOT_FOUND,
  PEEK,
  PRODUCT,
  QUICK,
  QUOTE,
  ROUTE,
  SEARCH,
  SEASON_NAMES,
  SEASON_WORDS,
  SEND_PAGE,
  SIZES,
  SMALL,
  SPECS,
  STOCK,
  TOPBAR,
  UNSUBSCRIBE,
  type Part,
} from "../site-words";
import { KAI, PLANNER } from "../site-words-tools";

/* The parts of lib/site-words.ts as the panel's Pages view lists them. Only the panel loads this file. */

/** The parts as the panel groups them: each group is an entry in Pages. */
export const SITE_GROUPS: { path: string; name: string; summary: string; at: string; parts: Part[] }[] = [
  { path: "~header", name: "Header", summary: "The announcement bar, the menu, search and the phone menu.", at: "/", parts: [TOPBAR, HEADER, PEEK, COMPANY_MENU, SEARCH, MOBILE] },
  { path: "~footer", name: "Footer", summary: "The footer's links, details and contact form.", at: "/#footer", parts: [FOOTER] },
  { path: "~every", name: "On every page", summary: "Floating buttons, the inquiry drawer, dialogs and the page trail.", at: "/", parts: [DRAWER, ASK, FLOATING, SEASON_WORDS, COOKIES, CRUMBS, SMALL, KAI] },
  { path: "~products", name: "Product pages and cards", summary: "The words every style shares.", at: "/catalog", parts: [PRODUCT, BUY, SPECS, STOCK, CARD, QUICK] },
  { path: "~small", name: "Quote, unsubscribe, not found", summary: "The small pages buyers reach from emails and old links.", at: "/unsubscribe", parts: [QUOTE, UNSUBSCRIBE, NOT_FOUND] },
];
/** Parts shown with a real page's own sections. */
export const PAGE_PARTS: Record<string, Part[]> = {
  "/": [SEASON_NAMES, HOME_LABELS, HOME_SHEETS, HOME_LANES],
  "/catalog": [CATALOG, CATALOG_VIEWS],
  "/business-plan": [PLANNER],
  "/buyer-desk": [DESK_PLAN],
  "/container-planner": [CONTAINER],
  "/order-calendar": [CALENDAR],
  "/shipping": [ROUTE],
  "/send-inquiry": [SEND_PAGE],
  "/size-guide": [SIZES],
};

export const SITE_PARTS: Part[] = [...SITE_GROUPS.flatMap((g) => g.parts), ...Object.values(PAGE_PARTS).flat()];
export const SITE_PART_IDS = new Set(SITE_PARTS.map((p) => p.id));

