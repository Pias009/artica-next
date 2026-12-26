/*
 * Every word, link and switch around the pages that the admin panel controls: the header and its menus, the footer, the
 * floating buttons, the inquiry drawer and dialogs, product cards, the catalog and the product pages (Pages → Whole
 * site). One typed list, read by both sides: the site shows `words(PART)` (the admin's words, else the ones here) and
 * the panel lists the parts (lib/admin/site-parts.ts). Adding a word to one is all it takes to make it editable.
 *
 * The edits are kept with the home page's, under "<part id>.<key>" (pages["/"].copy), and the parts switched off in
 * pages["/"].hidden. Built-in words may hold {placeholders} that the site fills in (fill()).
 * Pure: used by the server, the browser and the panel.
 */

import { live, onLive, pageCopy, pageHidden } from "./content/live";
import { SEASON_IDS, SEASONS } from "./season";

export type WordKind = "text" | "link" | "switch" | "image" | "style";
export type Word = { label: string; built: string; kind?: WordKind };
type Words = Record<string, Word>;
export type Part<W extends Words = Words> = {
  /** The key the edits are stored under; never change it. */
  id: string;
  label: string;
  kind: string;
  /** A page that shows it, for "See it on the page". */
  at: string;
  hideable?: boolean;
  note?: string;
  words: W;
};

export const t = (label: string, built: string): Word => ({ label, built });
const link = (label: string, built: string): Word => ({ label, built, kind: "link" });
const onOff = (label: string, on = true): Word => ({ label, built: on ? "on" : "off", kind: "switch" });

/** A menu link: its words ("k"), its address ("link-k") and whether it shows ("show-k"). */
const item = <K extends string>(k: K, name: string, built: string, href: string, on = true) =>
  ({
    [k]: t(name, built),
    [`link-${k}`]: link(`${name}: opens`, href),
    [`show-${k}`]: onOff(`${name}: shown`, on),
  }) as Record<K | `link-${K}` | `show-${K}`, Word>;

export const part = <W extends Words>(p: Part<W>) => p;

/* ---- header ---- */

export const TOPBAR = part({
  id: "site-topbar",
  label: "Announcement bar",
  kind: "Header",
  at: "/",
  hideable: true,
  note: "The coloured strip above the menu. Hiding it also hides the season switch on its right (the season button at the bottom of the screen stays).",
  words: {
    p1: t("Message 1", "Samples in 10 days"),
    "show-p1": onOff("Message 1: shown"),
    p2: t("Message 2 (tablet and wider)", "Door-to-door worldwide"),
    "show-p2": onOff("Message 2: shown"),
    p3: t("Message 3 (tablet and wider)", "From 300 pairs per style"),
    "show-p3": onOff("Message 3: shown"),
    p4: t("Message 4 (wide screens)", "Trade buyers only"),
    "show-p4": onOff("Message 4: shown"),
  },
});

export const HEADER = part({
  id: "site-header",
  label: "Header: logo and main menu",
  kind: "Header",
  at: "/",
  note: "The New & Now link has its own settings: Home → New & Now. An extra link shows once it has words, an address and its switch on.",
  words: {
    "img-logo": { label: "Logo", built: "/images/chime-long-logo.png", kind: "image" },
    logo: t("Logo description", "Guangzhou Chime Long Trading Co., Ltd 昌喆隆"),
    ...item("men", "Men's link", "Men's", "/catalog?line=men"),
    ...item("women", "Women's link", "Women's", "/catalog?line=women"),
    ...item("kids", "Kids' link", "Kids", "/catalog?line=kids"),
    ...item("all", "All products link", "All products", "/catalog"),
    ...item("extra", "Extra link", "", "/about", false),
    company: t("Company menu button", "Company"),
    "show-company": onOff("Company menu: shown"),
    search: t("Search button", "Search styles"),
    "show-search": onOff("Search button: shown"),
    inquiry: t("Inquiry list button", "Inquiry list"),
  },
});

export const PEEK = part({
  id: "site-peek",
  label: "Header: hover preview of a line",
  kind: "Header",
  at: "/",
  words: {
    eyebrow: t("Small heading ({line}: Men, Women, Kids)", "Wholesale · {line}"),
    style: t("One style", "style"),
    styles: t("Several styles", "styles"),
    categories: t("Category count", "in {n} categories"),
    terms: t("Terms line", "{sizes} · {pack} pairs per case · from {moq} pairs"),
    shop: t("Category list heading", "Browse by category"),
    all: t("Button", "View all {line}"),
    quick: t("Photo button", "Quick view"),
    more: t("Under a photo", "{name} and {n} more"),
    promo: t("Samples tile: heading", "Samples in {days}"),
    "promo-sub": t("Samples tile: line", "Feel the {line}’s line first"),
    "link-promo": link("Samples tile: opens", "/#samples"),
  },
});

export const COMPANY_MENU = part({
  id: "site-company",
  label: "Header: Company menu",
  kind: "Header",
  at: "/",
  words: {
    heading: t("Heading", "Working with us"),
    ...item("desk", "Link 1", "Buyer desk", "/buyer-desk"),
    "desk-text": t("Link 1: line under it", "Size charts, order dates and import rules"),
    ...item("ship", "Link 2", "Shipping", "/shipping"),
    "ship-text": t("Link 2: line under it", "DDP, FOB and EXW terms and transit times"),
    ...item("about", "Link 3", "About us", "/about"),
    "about-text": t("Link 3: line under it", "Factory-direct from Guangzhou since 2016"),
    ...item("news", "Link 4", "News & blog", "/news"),
    "news-text": t("Link 4: line under it", "Updates from the factory, and advice for buyers"),
    ...item("extra", "Extra link", "", "/faq", false),
    "extra-text": t("Extra link: line under it", ""),
    here: t("Tag on the page you're on", "You’re here"),
    questions: t("Foot: before the Contact link", "Questions?"),
    ...item("contact", "Foot: link", "Contact", "/contact"),
  },
});

export const SEARCH = part({
  id: "site-search",
  label: "Header: search box",
  kind: "Header",
  at: "/",
  words: {
    hint: t("Hint in the box", "Search {n} styles: name, colour, material…"),
    popular: t("Popular searches: heading", "Popular searches"),
    terms: t("Popular searches, separated by commas", "Snow boot, Chelsea, Sandal, Patent, Loafer, Insulated"),
    recent: t("Recent searches: heading", "Recent searches"),
    lines: t("Lines: heading", "Browse a line"),
    all: t("All results button", "See all {n} results in the catalog"),
    one: t("All results button, one result", "See the result in the catalog"),
    none: t("Nothing found", "No styles match “{q}”. Try a type like boot or sandal, or a colour."),
  },
});

export const MOBILE = part({
  id: "site-mobile",
  label: "Header: phone menu",
  kind: "Header",
  at: "/",
  note: "Its photo tiles and first links follow the main menu above.",
  words: {
    count: t("Under each photo tile", "{n} styles"),
    ...item("desk", "Link: Buyer desk", "Buyer desk", "/buyer-desk"),
    ...item("plan", "Link: Business planner", "Business planner", "/business-plan"),
    ...item("ship", "Link: Shipping", "Shipping", "/shipping"),
    ...item("about", "Link: About", "About", "/about"),
    ...item("news", "Link: News & blog", "News & blog", "/news"),
    ...item("faq", "Link: FAQ", "FAQ", "/faq"),
    ...item("contact", "Link: Contact", "Contact", "/contact"),
    title: t("Box at the foot: heading", "Tier pricing within 24 hours."),
    sub: t("Box at the foot: line", "From {moq} pairs per style, samples in 10 days."),
    ...item("send", "Box: button", "Send inquiry", "/send-inquiry"),
    call: t("Box: phone button", "Call us"),
    "show-call": onOff("Box: phone button: shown"),
  },
});

/* ---- footer ---- */

export const FOOTER = part({
  id: "site-footer",
  label: "Footer: links and details",
  kind: "Footer",
  at: "/#footer",
  note: "The email, phone and hours come from Settings → Contact (the hours line is off here by default). Extra links and profiles show once they have an address.",
  words: {
    about: t("Company line", "Guangzhou Chime Long Trading Co., Ltd. Footwear for retailers, distributors and private-label brands worldwide."),
    "show-cta": onOff("Call to action (top of the dark panel): shown"),
    "cta-kicker": t("Call to action: small line", "Factory-direct from Guangzhou"),
    cta: t("Call to action: heading", "Ready to stock"),
    "cta-em": t("Call to action: heading, second part (italic)", "the season?"),
    "cta-sub": t("Call to action: line", "Send your styles and quantities. A real person on the trade desk replies with prices within one working day."),
    ...item("cta-1", "Call to action: main button", "Send an inquiry", "/send-inquiry"),
    ...item("cta-2", "Call to action: second button", "Get the line sheet", "/inquiry"),
    wordmark: t("Big name across the bottom", "CHIME LONG SHOES"),
    "show-wordmark": onOff("Big name across the bottom: shown"),
    "c1": t("Column 1: heading", "Catalog"),
    "show-c1": onOff("Column 1: shown"),
    ...item("c1-1", "Column 1, link 1", "Men's", "/catalog?line=men"),
    ...item("c1-2", "Column 1, link 2", "Women's", "/catalog?line=women"),
    ...item("c1-3", "Column 1, link 3", "Kids", "/catalog?line=kids"),
    ...item("c1-4", "Column 1, link 4", "Waterproof", "/catalog?line=waterproof"),
    ...item("c1-5", "Column 1, link 5", "All products", "/catalog"),
    ...item("c1-6", "Column 1, extra link", "", "/catalog?new=1", false),
    "c2": t("Column 2: heading", "For buyers"),
    "show-c2": onOff("Column 2: shown"),
    ...item("c2-1", "Column 2, link 1", "Send inquiry", "/send-inquiry"),
    ...item("c2-2", "Column 2, link 2", "Line sheet", "/inquiry"),
    ...item("c2-3", "Column 2, link 3", "Buyer desk", "/buyer-desk"),
    ...item("c2-4", "Column 2, link 4", "Size guide", "/size-guide"),
    ...item("c2-5", "Column 2, link 5", "Business planner", "/business-plan"),
    ...item("c2-6", "Column 2, link 6", "Order calendar", "/order-calendar"),
    ...item("c2-7", "Column 2, link 7", "Container planner", "/container-planner", false),
    ...item("c2-8", "Column 2, link 8", "Ships to your country", "/ship-to", false),
    ...item("c2-9", "Column 2, link 9", "Private label", "/private-label", false),
    ...item("c2-10", "Column 2, link 10", "Shipping terms", "/shipping", false),
    ...item("c2-11", "Column 2, link 11", "Buyer FAQ", "/faq", false),
    ...item("c2-12", "Column 2, extra link", "", "/assistant", false),
    ...item("c2-13", "Column 2, link 13", "Buying guide", "/buying-guide"),
    "c3": t("Column 3: heading", "Company"),
    "show-c3": onOff("Column 3: shown"),
    ...item("c3-1", "Column 3, link 1", "About", "/about"),
    ...item("c3-2", "Column 3, link 2", "Quality", "/quality"),
    ...item("c3-3", "Column 3, link 3", "Verify us", "/verify"),
    ...item("c3-4", "Column 3, link 4", "Meet us", "/meet"),
    ...item("c3-5", "Column 3, link 5", "Contact", "/contact"),
    ...item("c3-6", "Column 3, link 6", "News & blog", "/news"),
    contact: t("Contact column: heading", "Contact"),
    "show-contact": onOff("Contact column: shown"),
    "show-phone": onOff("Contact column: phone shown"),
    "show-email": onOff("Contact column: email shown"),
    location: t("Contact column: location", "Liwan, Guangzhou, China"),
    "link-location": link("Location: map link (https://…)", "https://www.google.com/maps/search/?api=1&query=Liwan%2C+Guangzhou%2C+China"),
    "show-location": onOff("Location: shown"),
    "show-hours": onOff("Opening hours line: shown", false),
    copyright: t("Copyright line", "© 2026 Guangzhou Chime Long Trading Co., Ltd. Trade buyers only."),
    "back-top": t("Back to top button", "Back to top"),
    "show-back-top": onOff("Back to top button: shown"),
    ...item("l1", "Bottom link 1", "Terms of trade", "/terms"),
    ...item("l2", "Bottom link 2", "Privacy policy", "/privacy"),
    ...item("l3", "Bottom link 3", "Shipping terms", "/shipping"),
    cookies: t("Cookie settings button", "Cookie settings"),
    "link-facebook": link("Facebook page (https://…)", "https://www.facebook.com/profile.php?id=61596304396466"),
    "show-link-facebook": onOff("Facebook icon: shown"),
    "link-instagram": link("Instagram profile (https://…)", "https://www.instagram.com/chimelongshoes/"),
    "show-link-instagram": onOff("Instagram icon: shown"),
    "link-tiktok": link("TikTok profile (https://…; the icon shows once there is one)", ""),
    "show-link-tiktok": onOff("TikTok icon: shown"),
    "link-linkedin": link("LinkedIn profile (https://…)", ""),
    "show-link-linkedin": onOff("LinkedIn icon: shown"),
    "link-youtube": link("YouTube channel (https://…)", ""),
    "show-link-youtube": onOff("YouTube icon: shown"),
    "link-whatsapp": link("WhatsApp chat (https://wa.me/…; empty: the phone number in Settings → Contact)", ""),
    "show-link-whatsapp": onOff("WhatsApp icon: shown"),
    "show-link-gmail": onOff("Email (Gmail) icon: shown (the address is in Settings → Contact)"),
  },
});

/* ---- on every page ---- */

export const FLOATING = part({
  id: "site-floating",
  label: "Floating buttons",
  kind: "Every page",
  at: "/",
  note: "Bottom right on every page. Kai's desks are switched on and off in AI agent.",
  words: {
    send: t("Inquiry button: first label", "Send inquiry"),
    ask: t("Inquiry button: second label", "Ask inquiry"),
    "show-inquiry": onOff("Inquiry button: shown"),
    "kai-ask": t("Kai button", "Ask {name}"),
    "kai-close": t("Kai button while open", "Close"),
    "kai-hi": t("Kai's invitation: first line", "Hi, I’m {name}, the trade assistant."),
    "kai-text": t("Kai's invitation: second line", "Want the styles that sell best {season}, or help with MOQ and shipping?"),
    "show-kai-hi": onOff("Kai's invitation: shown"),
    "kai-trade": t("Kai's chat: trade desk name", "Trade assistant"),
    "kai-plan": t("Kai's chat: planning desk name", "Planning desk"),
  },
});

export const SEASON_WORDS = part({
  id: "site-season",
  label: "Season welcome card and switch",
  kind: "Every page",
  at: "/",
  note: "The card greets a first visit, then folds into the season button. The seasons' own words are in Seasons.",
  words: {
    title: t("Welcome card: headline", "Stock what sells"),
    accent: t("Welcome card: headline, coloured end", "this season."),
    text: t("Welcome card: before the season's name", "We put the styles your customers are buying right now up front. You’re seeing the"),
    "text-2": t("Welcome card: after the season's name", "; pick another season for a different market."),
    show: t("Welcome card: button", "Show the {season}"),
    foot: t("Welcome card: last line", "Switch any time from the season button, bottom right."),
    panel: t("Season menu: heading", "Browse by season"),
    showing: t("Season menu: before the season's name", "Showing the"),
    auto: t("Season menu: automatic choice", "Auto"),
    note: t("Season menu: last line", "Colours change at once; the products re-sort a moment later."),
    effects: t("Season menu: animation switch", "Season animations"),
    menu: t("Announcement bar's season menu: heading", "Show styles for"),
  },
});

export const DRAWER = part({
  id: "site-drawer",
  label: "Inquiry list drawer",
  kind: "Every page",
  at: "/",
  note: "Slides in from the right. Its form's words are the Inquiry list page's (Pages → Inquiry list).",
  words: {
    title: t("Heading", "Inquiry list"),
    empty: t("Line under it, list empty", "Add styles, set cases, send once"),
    filled: t("Line under it, with styles", "Minimum {cases} cases ({moq} pairs) per style"),
    quick: t("Link to the short form", "Only want to leave your email? Send a quick inquiry"),
  },
});

export const ASK = part({
  id: "site-ask",
  label: "Ask inquiry box",
  kind: "Every page",
  at: "/",
  note: "The small box the Ask inquiry buttons open. Its email form's words are the Get your inquiry by email page's.",
  words: {
    button: t("Ask inquiry buttons", "Ask inquiry"),
    title: t("Heading (wrap words in *asterisks* for the plum italic)", "Add your email here. *We’ll send you the details of your inquiry.*"),
    sheet: t("No styles chosen: heading", "The full line sheet"),
    "sheet-line": t("No styles chosen: line", "{n} styles · line sheet, tier pricing and sample timing"),
    list: t("With a list: heading", "Your inquiry · {n} styles"),
    "list-1": t("With a list of one: heading", "Your inquiry · 1 style"),
    "list-line": t("With a list: line", "{pairs} pairs · line sheet and tier pricing for these styles"),
    full: t("Link to the full page", "Full page"),
    others: t("About one style, with others listed", "+ {n} more from your list · {pairs} pairs in all"),
  },
});

export const COOKIES = part({
  id: "site-cookies",
  label: "Cookie banner",
  kind: "Every page",
  at: "/",
  note: "Shows only while a tracking tag is switched on (Social).",
  words: {
    title: t("Heading", "Can we measure our ads?"),
    text: t("Text", "With your OK we use cookies from {vendors} to see which ads and posts bring buyers here. Nothing loads unless you agree."),
    policy: t("Privacy link", "Privacy policy"),
    no: t("Decline button", "No thanks"),
    yes: t("Accept button", "Accept"),
  },
});

export const CRUMBS = part({
  id: "site-crumbs",
  label: "Page trail (Home / …)",
  kind: "Every page",
  at: "/faq",
  note: "The small links above each page's title.",
  words: {
    home: t("Home", "Home"),
    catalog: t("Catalog", "Catalog"),
    "buyer-desk": t("Buyer desk", "Buyer desk"),
    "size-guide": t("Size guide", "Size guide"),
    "order-calendar": t("Order calendar", "Order calendar"),
    "container-planner": t("Container planner", "Container planner"),
    "business-planner": t("Business planner", "Business planner"),
    "ships-to-your-country": t("Ships to your country", "Ships to your country"),
    "private-label": t("Private label", "Private label"),
    "buyer-faq": t("Buyer FAQ", "Buyer FAQ"),
    "shipping-terms": t("Shipping terms", "Shipping terms"),
    "contact-and-showrooms": t("Contact", "Contact and showrooms"),
    "quality-and-documents": t("Quality", "Quality and documents"),
    "verify-us": t("Verify us", "Verify us"),
    "meet-us": t("Meet us", "Meet us"),
    "inquiry-list": t("Inquiry list", "Inquiry list"),
    "terms-of-trade": t("Terms of trade", "Terms of trade"),
    "privacy-policy": t("Privacy policy", "Privacy policy"),
    unsubscribe: t("Unsubscribe", "Unsubscribe"),
  },
});

/* ---- styles, wherever they show ---- */

export const CARD = part({
  id: "site-card",
  label: "Product cards",
  kind: "Products",
  at: "/catalog",
  note: "Every card in the catalog and the lists. Names, photos and badges are each style's own (Products).",
  words: {
    brand: t("Before a style's name", "Chime Long"),
    styles: t("A category's count", "{n} styles"),
    more: t("A category's line", "{name} and {n} more"),
    moq: t("Minimum order", "{moq} pairs MOQ"),
    pack: t("Case pack", "{pack} per case"),
  },
});

export const QUICK = part({
  id: "site-quick",
  label: "Quick view",
  kind: "Products",
  at: "/catalog",
  words: {
    moq: t("Figure 1: label", "Pairs MOQ"),
    pack: t("Figure 2: label", "Pairs / case"),
    lead: t("Figure 3: label", "Lead time"),
    materials: t("Materials: heading", "Materials"),
    case: t("Case chart: heading", "Case pack"),
    "case-note": t("Case chart: note", "{pack} pairs per case"),
    colours: t("After the colour", "more on request"),
    add: t("Add button", "Add to inquiry"),
    added: t("Add button, once added", "In inquiry list"),
    sample: t("Sample button", "Request sample"),
    full: t("Product page link", "Full product page"),
  },
});

export const BUY = part({
  id: "site-buy",
  label: "Order box and colour chooser",
  kind: "Products",
  at: "/products",
  words: {
    choose: t("Heading, several colours", "Choose colours"),
    colour: t("Heading, one colour", "Colour"),
    of: t("Colours chosen", "{n} of {all} selected"),
    cases: t("Quantity: heading", "Cases per colour"),
    colours: t("Quantity: several colours", "{n} colours × {cases}"),
    add: t("Add button", "Add to list"),
    update: t("Add button, changed", "Update list"),
    remove: t("Add button, nothing chosen", "Remove from list"),
    added: t("Add button, once added", "In your list"),
    save: t("Colour chooser: save button", "Save to list"),
    send: t("Send button", "Send inquiry"),
    email: t("Email link", "Ask inquiry by email"),
    sample: t("Sample link", "Request a sample first"),
  },
});

export const STOCK = part({
  id: "site-stock",
  label: "Availability messages",
  kind: "Products",
  at: "/products",
  note: "Each style's own availability is set in Products.",
  words: {
    order: t("Made to order: on cards", "Made to order"),
    "order-text": t("Made to order", "Made to order: about {days} days of production after you confirm."),
    stock: t("In stock: on cards", "In stock"),
    "stock-text": t("In stock", "In stock: ships in about {days} days, no production wait."),
    ships: t("In production: on cards", "Ships from {date}"),
    "ships-text": t("In production, with a date", "In production: ships from {date}. Order now to be in this run."),
    production: t("In production, no date: on cards", "In production"),
    "production-text": t("In production, no date", "In production now; the trade desk confirms the ship date."),
    soldout: t("Sold out: on cards", "Sold out"),
    "soldout-text": t("Sold out", "Sold out for this season. Send an inquiry to reserve it from the next production run."),
  },
});

export const PRODUCT = part({
  id: "site-product",
  label: "Product pages",
  kind: "Products",
  at: "/products",
  note: "The words every product page shares. Each style's name, photos, description and materials are its own (Products).",
  words: {
    wholesale: t("Under the name", "Chime Long · Wholesale {line} {category}"),
    viewing: t("Style picker: after the count", "viewing {name}, {colour}"),
    moq: t("Figure 1: label", "MOQ"),
    "moq-value": t("Figure 1", "{moq} pairs"),
    pack: t("Figure 2: label", "Pack"),
    "pack-value": t("Figure 2", "{pack} / case"),
    sizes: t("Figure 3: label", "Sizes"),
    run: t("Sizes: heading", "Size run"),
    guide: t("Sizes: link", "Size guide"),
    a1: t("Assurance 1", "Ships worldwide"),
    "a1-sub": t("Assurance 1: line", "DDP, FOB or EXW"),
    a2: t("Assurance 2", "Samples in 10 days"),
    "a2-sub": t("Assurance 2: line", "Before your bulk order"),
    a3: t("Assurance 3", "Every batch inspected"),
    "a3-sub": t("Assurance 3: line", "Photo report included"),
    about: t("About: heading", "About the {name}"),
    related: t("Related styles: heading", "You may also stock"),
    ...item("catalog", "Related styles: link", "Full catalog", "/catalog"),
  },
});

export const SPECS = part({
  id: "site-specs",
  label: "Product pages: performance specs",
  kind: "Products",
  at: "/products",
  hideable: true,
  note: "Waterproof, lining and zip tiles show only on the styles tagged for them.",
  words: {
    title: t("Heading", "Performance specs"),
    waterproof: t("Tile 1", "Waterproof"),
    "waterproof-note": t("Tile 1: line", "Water immersion test"),
    "waterproof-value": t("Tile 1: figure", "6 h"),
    lining: t("Tile 2", "Thermal lining"),
    "lining-note": t("Tile 2: line", "Shearling and wool"),
    "lining-value": t("Tile 2: figure", "−25°C"),
    grip: t("Tile 3", "Grip outsole"),
    "grip-note": t("Tile 3: line", "Deep lug on snow and ice"),
    "grip-value": t("Tile 3: figure", "6 mm"),
    flex: t("Tile 4", "Flex sole"),
    "flex-note": t("Tile 4: line", "Bend cycles, no cracks"),
    "flex-value": t("Tile 4: figure", "100K"),
    heel: t("Tile 5", "Heel support"),
    "heel-note": t("Tile 5: line", "Firm counter, keeps shape"),
    "heel-value": t("Tile 5: figure", "3 layer"),
    zip: t("Tile 6", "Tested zips"),
    "zip-note": t("Tile 6: line", "Pulls per zip, lab tested"),
    "zip-value": t("Tile 6: figure", "10K"),
  },
});

/* ---- the catalog ---- */

export const CATALOG = part({
  id: "site-catalog",
  label: "Catalog: toolbar, filters and results",
  kind: "Catalog",
  at: "/catalog",
  words: {
    "style-left": { label: "Intro picture: left style", built: "lynx", kind: "style" },
    "style-front": { label: "Intro picture: front style", built: "nord", kind: "style" },
    "style-right": { label: "Intro picture: right style", built: "pop", kind: "style" },
    chip1: t("Intro: term 1", "{moq} pairs MOQ"),
    chip2: t("Intro: term 2", "{pack} pairs per case"),
    chip3: t("Intro: term 3", "Samples in 10 days"),
    chip4: t("Intro: term 4", "Mixed size runs"),
    hint: t("Search box hint", "Search style, material, colour or code…"),
    all: t("All lines button", "All"),
    women: t("Women button", "Women"),
    men: t("Men button", "Men"),
    kids: t("Kids button", "Kids"),
    sort: t("Sort label", "Sort"),
    "sort-featured": t("Sort: featured", "Featured"),
    "sort-new": t("Sort: new", "New first"),
    "sort-az": t("Sort: by name", "Name A–Z"),
    grouped: t("View: categories", "Categories"),
    every: t("View: every style", "Every style"),
    filters: t("Filters (phone button and heading)", "Filters"),
    line: t("Filter group: line", "Line"),
    built: t("Filter group: features", "Built for"),
    waterproof: t("Feature 1", "Waterproof"),
    "waterproof-hint": t("Feature 1: line", "Sealed seams, water-resistant uppers"),
    insulated: t("Feature 2", "Insulated"),
    "insulated-hint": t("Feature 2: line", "Warm or shearling-blend lining"),
    category: t("Filter group: category", "Category"),
    colour: t("Filter group: colour", "Colour"),
    clear: t("Clear one filter", "Clear"),
    "clear-all": t("Clear all filters", "Clear all"),
    none: t("Filter group with nothing", "Nothing here matches the search."),
    show: t("Phone filters: show button", "Show {n} styles"),
    "show-1": t("Phone filters: show button, one style", "Show 1 style"),
    season: t("Season banner: bold part", "{season} styles first"),
    "season-text": t("Season banner: the rest", ", picked for this time of year where you are."),
    "season-only": t("Season banner: button", "Only {season} styles"),
    style: t("Results: one style", "style"),
    styles: t("Results: several styles", "styles"),
    in: t("Results: before the categories", "in"),
    cat: t("Results: one category", "category"),
    cats: t("Results: several categories", "categories"),
    terms: t("Results: terms", "· MOQ {moq} pairs · {pack} per case"),
    "empty-title": t("No results: heading", "No styles match"),
    "empty-text": t("No results: line", "Try another word or filter. Need something specific? We develop to order from 600 pairs."),
    "empty-clear": t("No results: clear button", "Clear search and filters"),
    "empty-ask": t("No results: ask button", "Ask about a custom style"),
  },
});

const view = (k: string, name: string, h1: string, text: string, title: string, description: string): Words => ({
  [`${k}-h1`]: t(`${name}: headline`, h1),
  [`${k}-text`]: t(`${name}: line`, text),
  [`${k}-title`]: t(`${name}: search title`, title),
  [`${k}-desc`]: t(`${name}: search description`, description),
});
const LINE_TEXT = "{n} {line} styles: {categories}. Sold by the {pack}-pair case in {sizes}, from {moq} pairs per style.";
const LINE_DESC = "{n} wholesale {line} styles: {categories}. From {moq} pairs per style, {pack} pairs per case, {sizes}.";

/** Each single view of the catalog is a landing page of its own. */
export const CATALOG_VIEWS = part<Words>({
  id: "site-catalog-views",
  label: "Catalog: women's, men's, kids', waterproof, insulated, seasons",
  kind: "Catalog",
  at: "/catalog?line=women",
  note: "The headline and search listing of each filtered catalog page. {n}, {categories}, {sizes}, {moq} and {pack} fill themselves in. The main catalog's own headline is Page intro; New & Now has its own page.",
  words: {
    ...view("women", "Women's", "Wholesale women's shoes and boots.", LINE_TEXT, "Wholesale women's shoes and boots", LINE_DESC),
    ...view("men", "Men's", "Wholesale men's boots.", LINE_TEXT, "Wholesale men's boots", LINE_DESC),
    ...view("kids", "Kids'", "Wholesale kids' shoes and boots.", LINE_TEXT, "Wholesale kids' shoes and boots", LINE_DESC),
    ...view(
      "waterproof",
      "Waterproof",
      "Waterproof boots.",
      "{n} styles built to keep water out, for wet-weather and winter shelves. Sold by the case, from {moq} pairs per style, {pack} pairs per case.",
      "Wholesale waterproof boots",
      "Wholesale waterproof boots for women, men and kids: {n} styles for wet and winter weather, from {moq} pairs per style, {pack} pairs per case. Samples in 10 days.",
    ),
    ...view(
      "insulated",
      "Insulated",
      "Insulated winter boots.",
      "{n} warm-lined styles for the coldest weeks of the year. Sold by the case, from {moq} pairs per style, {pack} pairs per case.",
      "Wholesale insulated winter boots",
      "Wholesale insulated winter boots for women, men and kids: {n} warm-lined styles, from {moq} pairs per style, {pack} pairs per case. Samples in 10 days.",
    ),
    "season-h1": t("A season: headline", "{season} styles."),
    "season-title": t("A season: search title", "Wholesale {season} footwear"),
  },
});

/* ---- small pages ---- */

export const NOT_FOUND = part({
  id: "site-404",
  label: "Page not found",
  kind: "Small page",
  at: "/page-not-found",
  words: {
    code: t("Small heading", "404"),
    title: t("Headline", "Page not found"),
    text: t("Line", "This page or style may have moved. Browse the current line sheet instead."),
    button: t("Button", "View catalog"),
    "link-button": link("Button: opens", "/catalog"),
  },
});

export const UNSUBSCRIBE = part({
  id: "site-unsubscribe",
  label: "Unsubscribe page",
  kind: "Small page",
  at: "/unsubscribe",
  words: {
    title: t("Headline", "Unsubscribe."),
    text: t("Line", "Stop the line-sheet and season emails."),
    ask: t("The question", "Take subscriber {id} off our mailing list?"),
    button: t("Button", "Unsubscribe"),
    "done-title": t("Afterwards: headline", "You're unsubscribed."),
    "done-text": t("Afterwards: line", "You won't get any more line sheets or updates from us. Inquiries you send still get their replies."),
    back: t("Afterwards: before the link", "Changed your mind? Sign up again at the bottom of the"),
    "back-link": t("Afterwards: link", "home page"),
    bad: t("A broken link", "This link isn't complete or has expired. Use the unsubscribe link at the bottom of our latest email, or reply to it with “unsubscribe” and we'll take you off ourselves."),
  },
});

export const QUOTE = part({
  id: "site-quote",
  label: "Buyer's quote page",
  kind: "Small page",
  at: "/",
  note: "The private page each quote email links to. The prices, terms and message are each inquiry's own (Inquiries).",
  words: {
    eyebrow: t("Small heading", "Quote {ref}"),
    title: t("Headline", "Your quote"),
    "title-name": t("Headline with the company's name", "Your quote, {name}"),
    text: t("Line", "Prepared by the Chime Long trade desk in Guangzhou and sent {date}. Prices are per pair in US dollars, FOB."),
    "wait-title": t("Not sent yet: headline", "Your quote is being prepared"),
    "wait-text": t("Not sent yet: line", "The trade desk in Guangzhou is putting together the prices and terms for your inquiry of {date}. We'll email you as soon as it's ready, usually within one working day."),
    accepted: t("Accepted tag", "Accepted {date}"),
    from: t("Desk message: heading", "From the trade desk"),
    styles: t("Styles: heading", "Styles"),
    request: t("A style with no price", "Price on request"),
    total: t("Total", "Order total"),
    "total-part": t("Total, some styles unpriced", "Total for the priced styles"),
    unpriced: t("No prices yet", "Prices on request"),
    currency: t("Under the total", "USD, FOB"),
    terms: t("Terms: heading", "Terms"),
    lead: t("Terms: lead time", "Lead time"),
    samples: t("Terms: samples", "Samples"),
    payment: t("Terms: payment", "Payment"),
    shipping: t("Terms: shipping", "Shipping"),
    messages: t("Buyer's answers: heading", "Your messages"),
    "ready-title": t("Answer box: heading", "Ready to go ahead?"),
    "ready-text": t("Answer box: line", "Answer here and the trade desk is told at once. You can also reply to our email."),
    "ask-title": t("Answer box before the quote: heading", "A question in the meantime?"),
    "ask-text": t("Answer box before the quote: line", "Ask here and the trade desk will answer by email."),
    accept: t("Accept: button", "Accept this quote"),
    "accept-hint": t("Accept: line", "The trade desk will confirm the order and the next steps with you. Anything to add, such as a delivery date or a change of size run?"),
    "accept-ph": t("Accept: hint in the box", "Optional: delivery date, size runs, labels…"),
    "accept-send": t("Accept: send button", "Accept quote"),
    "accept-done": t("Accept: afterwards", "Quote accepted."),
    sample: t("Samples: button", "Request samples first"),
    "sample-hint": t("Samples: line", "We'll send one pair per style before you commit. Tell us where to ship them, or anything else the desk should know."),
    "sample-ph": t("Samples: hint in the box", "Optional: shipping address, courier account, styles you want to see…"),
    "sample-send": t("Samples: send button", "Request samples"),
    "sample-done": t("Samples: afterwards", "Samples requested."),
    question: t("Question: button", "Ask a question"),
    "question-hint": t("Question: line", "Prices, materials, size runs, lead times: the desk answers by email."),
    "question-ph": t("Question: hint in the box", "Your question"),
    "question-send": t("Question: send button", "Send question"),
    "question-done": t("Question: afterwards", "Question sent."),
    done: t("After any answer", "We've told the trade desk. Expect a reply within one working day."),
    again: t("After any answer: button", "Send another message"),
    next: t("Being prepared: heading", "What happens next"),
    "n1": t("Being prepared: step 1", "1. Prices and terms."),
    "n1-text": t("Being prepared: step 1 text", "The desk checks factory prices, lead times and samples for your styles."),
    "n2": t("Being prepared: step 2", "2. Your quote by email."),
    "n2-text": t("Being prepared: step 2 text", "You'll get it with photos, and this page will show it."),
    "n3": t("Being prepared: step 3", "3. Answer in one click."),
    "n3-text": t("Being prepared: step 3 text", "Accept it, ask for samples or ask a question, right here."),
    sizes: t("A style: sizes", "Sizes {sizes}"),
    part: t("Total: styles not priced yet", "{n} on request"),
    asked: t("Being prepared: what was asked about", "You asked about {styles}."),
    browse: t("Being prepared: button", "Browse the catalogue"),
  },
});

/* ---- small words used in many places ---- */

export const SMALL = part({
  id: "site-small",
  label: "Small words: counts, lines, buttons",
  kind: "Every page",
  at: "/catalog",
  note: "The same few words wherever they show: carts, cards, sheets and forms.",
  words: {
    men: t("Line: men", "Men"),
    women: t("Line: women", "Women"),
    kids: t("Line: kids", "Kids"),
    style: t("One style", "{n} style"),
    styles: t("Several styles", "{n} styles"),
    case: t("One case", "{n} case"),
    cases: t("Several cases", "{n} cases"),
    pairs: t("Pairs", "{n} pairs"),
    "per-pair": t("A price", "{price} per pair"),
    more: t("The rest of a list", "and {n} more"),
    remove: t("Remove from the list", "Remove"),
    play: t("Play button", "Play"),
    pause: t("Pause button", "Pause"),
    loading: t("Loading", "Loading…"),
    sending: t("Sending a form", "Sending…"),
    cancel: t("Cancel button", "Cancel"),
    location: t("Season menu: after Auto", ", by location"),
    picked: t("Season line, country known", "Picked for {country}'s {season}."),
    "picked-any": t("Season line", "Picked for this time of year."),
    updated: t("Legal pages: date", "Last updated {date}"),
    all: t("Photo wall: button", "Show all {n} photos"),
    fewer: t("Photo wall: button once open", "Show fewer"),
  },
});

/* ---- the home page's labels ---- */

export const HOME_LABELS = part({
  id: "site-home",
  label: "Labels on the cards and rows",
  kind: "Home",
  at: "/",
  note: "The small labels that repeat through the home page's sections. Product cards' own labels are in Product pages and cards.",
  words: {
    "hero-tag": t("Hero: after the season's edit", "· in production now"),
    "hero-card": t("Hero: line cards", "{n} styles · {pack}/case"),
    sells: t("Choose your season: when it sells", "Sells {from} – {to}"),
    market: t("Choose your season: after the months", "in your market"),
    see: t("Season edit: link", "See every {season} style"),
    min: t("Season edit: figure 1", "Minimum"),
    case: t("Season edit: figure 2", "Case"),
    sizes: t("Season edit: figure 3", "Sizes"),
    "new-all": t("New & Now: filter, all lines", "All"),
    "new-link": t("New & Now: link", "See all new"),
    "link-new-link": link("New & Now: link: opens", "/catalog"),
    worn: t("Campaign: styles worn", "Modeled in this {season} shot"),
    rank: t("All styles, list view: line", "· ranked by reorders"),
    row: t("All styles: count", "{styles} · {n} categories"),
    "row-1": t("All styles: count, one category", "{styles} · 1 category"),
    "row-all": t("All styles: button", "View all {line}"),
    "row-every": t("All styles: last tile", "All styles for {line} in the catalog"),
    look: t("Lookbook: style link", "View style"),
    "look-line": t("Lookbook: line link", "See the line"),
    macro: t("Up close: lens label", "3.6× Macro"),
    store: t("Buyer types: name on the shop's cartons", "YOUR STORE"),
    carton: t("Buyer types: name on the carton", "YOUR BRAND"),
    "camp-winter": t("Campaign: winter tab", "Winter"),
    "camp-autumn": t("Campaign: autumn tab", "Autumn"),
    "camp-spring": t("Campaign: spring tab", "Spring"),
    "camp-summer": t("Campaign: summer tab", "Summer"),
    "camp-rainy": t("Campaign: rainy season tab", "Monsoon"),
    "camp-holiday": t("Campaign: holiday tab", "Holiday"),
    chosen: t("Samples: chosen", "{n} selected"),
    scroll: t("When to order: hint", "Scroll"),
    "s-samples": t("When to order: step 1", "Ask for samples"),
    "s-samples-text": t("When to order: step 1 line", "Pick the styles and check the fit and finish in hand."),
    "s-order": t("When to order: step 2", "Confirm bulk order"),
    "s-order-text": t("When to order: step 2 line", "Sizes, colours and quantities locked in."),
    "s-ships": t("When to order: step 3", "Leaves the factory"),
    "s-ships-text": t("When to order: step 3 line", "Inspected, packed and loaded at the factory."),
    "s-shelf": t("When to order: step 4", "On your shelves"),
    "s-shelf-text": t("When to order: step 4 line", "In store before the season's first rush."),
    "plan-for": t("Business plan: dates label", "{dates} for {country}"),
    "plan-by": t("Business plan: dates headline", "Order for {season} by"),
    "plan-text": t("Business plan: dates line", "A first order with samples takes about {days} days from confirming to your shelf: {bulk} days production, {sea} at sea{estimate}, then customs."),
    "plan-est": t("Business plan: when the sea time is an estimate", " (estimate)"),
    "plan-from": t("Business plan: a season starts", "from {date}"),
    "plan-late": t("Business plan: too late", "Order date passed"),
    "plan-order": t("Business plan: order date", "Order by {date}"),
    size: t("Packing: a size in the case", "US {size}"),
    brand: t("Private label: name on the boot before typing", "YOUR BRAND"),
    "brand-hint": t("Private label: hint in the box", "e.g. Northfield"),
    "brand-get": t("Private label: button once typed", "Get pricing for {brand}"),
    "brand-carton": t("Private label: carton line", "12 PRS · US 7–13"),
  },
});

export const HOME_SHEETS = part({
  id: "site-sheets",
  label: "Order sheet and line sheet",
  kind: "Home",
  at: "/#s-order-sheet",
  words: {
    built: t("Order sheet: note once you've added styles", "Built from your inquiry list · {styles}"),
    company: t("Order sheet: company", "Guangzhou Chime Long Trading Co., Ltd"),
    style: t("Order sheet: column 1", "Style"),
    size: t("Order sheet: column 2", "Pairs per size"),
    cases: t("Order sheet: column 3", "Cases"),
    pairs: t("Order sheet: column 4", "Pairs"),
    prices: t("Order sheet: prices label", "Prices:"),
    lead: t("Order sheet: lead time label", "Lead time:"),
    "lead-text": t("Order sheet: lead time", "samples {samples}, production {production}, delivery {delivery}."),
    unit: t("Order sheet: after the total", "pairs"),
    example: t("Order sheet: stamp on the example", "EXAMPLE"),
    ready: t("Order sheet: stamp once filled", "READY TO SEND"),
    "ls-brand": t("Line sheet: name", "CHIME LONG"),
    "ls-title": t("Line sheet: title", "Wholesale Line sheet"),
    "ls-right": t("Line sheet: top right", "Wholesale · USD"),
    "ls-style": t("Line sheet: column 1", "Style"),
    "ls-sizes": t("Line sheet: column 2", "Sizes"),
    "ls-case": t("Line sheet: column 3", "Case"),
    "ls-prs": t("Line sheet: pairs in a case", "{n} prs"),
    "ls-more": t("Line sheet: last line", "+ {n} more styles · MOQ {moq} pairs"),
    "ls-email": t("Line sheet: email box", "Work email"),
    "ls-s1": t("Line sheet: stamp 1", "TRADE"),
    "ls-s2": t("Line sheet: stamp 2", "PRICING"),
    "ls-s3": t("Line sheet: stamp 3", "within 24h"),
  },
});

const lane = (n: number, port: string, region: string, days: string): Words => ({
  [`p${n}`]: t(`Lane ${n}: port`, port),
  [`r${n}`]: t(`Lane ${n}: region`, region),
  [`d${n}`]: t(`Lane ${n}: transit`, days),
});
/** The map's dots stay where they are; only the words are the admin's. */
export const HOME_LANES = part<Words>({
  id: "site-lanes",
  label: "Worldwide: ports and transit times",
  kind: "Home",
  at: "/#s-worldwide",
  words: {
    ...lane(1, "Rotterdam", "Europe", "30–36 days"),
    ...lane(2, "Dubai", "Middle East", "18–22 days"),
    ...lane(3, "Sydney", "Australia", "14–20 days"),
    ...lane(4, "Los Angeles", "North America", "14–18 days"),
    ...lane(5, "New York", "North America", "26–34 days"),
    ...lane(6, "Santos", "South America", "35–42 days"),
    button: t("Button", "Get pricing to {port}"),
  },
});

export const SEASON_NAMES = part<Words>({
  id: "site-seasons",
  label: "The six seasons: names and lines",
  kind: "Home",
  at: "/#s-season-pick",
  note: "Used by the season cards, menus and the season's edit. Each season's hero and campaign are in Seasons.",
  words: Object.assign(
    {},
    ...SEASON_IDS.map((id) => {
      const s = SEASONS[id];
      return {
        [id]: t(`${s.name}: name`, s.name),
        [`${id}-edit`]: t(`${s.name}: name of its edit`, s.edit),
        [`${id}-lead`]: t(`${s.name}: edit headline`, s.title[0].trim()),
        [`${id}-accent`]: t(`${s.name}: edit headline, coloured end`, s.title[1]),
        [`${id}-line`]: t(`${s.name}: line`, s.line),
      };
    }),
  ),
});

/* ---- the buyer tools' working words ---- */

export const DESK_PLAN = part({
  id: "site-desk-plan",
  label: "Order plan: questions and answers",
  kind: "Tool",
  at: "/buyer-desk",
  note: "The three questions on the buyer desk, and the plan shown at the end of each of its pages.",
  words: {
    "date-ask": t("Question 1", "On your shelves by when?"),
    "date-empty": t("Question 1: nothing chosen", "We work back to your order date."),
    "date-order": t("Question 1: answer", "Order by {date}"),
    "date-samples": t("Question 1: line, time for samples", "Ask for samples by {date} to check them first."),
    "date-no-samples": t("Question 1: line, no time for samples", "Too late for a sample round, in time for a style you know."),
    "date-late": t("Question 1: too late", "Too soon to make"),
    "date-late-sub": t("Question 1: line, too late", "Pick a later date, or send this and ask what ships from stock."),
    "date-link": t("Question 1: link", "See every date"),
    "cases-ask": t("Question 2", "How many cases?"),
    "cases-ph": t("Question 2: hint in the box", "e.g. 100"),
    "cases-empty": t("Question 2: nothing entered", "12 pairs a case, from 25 cases a style."),
    "cases-pairs": t("Question 2: answer", "{n} pairs"),
    "cases-link": t("Question 2: link", "See the load"),
    "country-ask": t("Question 3", "Where does it ship?"),
    "country-none": t("Question 3: nothing chosen", "Choose a country"),
    "country-empty": t("Question 3: line, nothing chosen", "Port, transit time and import rules."),
    "country-terms": t("Question 3: answer", "Terms: {terms}"),
    "country-link": t("Question 3: link", "See the import rules"),
    progress: t("Under the questions", "{n} of 3 answered. Saved on this device only."),
    ready: t("Under the questions, all answered", "Your plan is ready. We reply with prices within one working day."),
    send: t("Button: send the plan", "Send my plan"),
    strip: t("End of each page: heading", "Your plan so far"),
    "strip-date": t("End of each page: no date", "Add a shelf date"),
    "strip-by": t("End of each page: date", "On shelves by {date}"),
    "strip-cases": t("End of each page: no cases", "Add your cases"),
    "strip-n": t("End of each page: cases", "{n} cases"),
    "strip-country": t("End of each page: no country", "Add your country"),
    "next-load": t("Order calendar: button to the next tool", "Save and plan the load"),
    "next-ship": t("Container planner: button to the next tool", "Save and check your country"),
    "next-check": t("Ships to your country: button to the next page", "Save and see quality checks"),
  },
});

export const CONTAINER = part({
  id: "site-container",
  label: "Planner: results",
  kind: "Tool",
  at: "/container-planner",
  words: {
    pairs: t("After the cases", "= {n} pairs"),
    range: t("Under the box", "{min} to {max} cases, in steps of {step}"),
    list: t("Your list's cases", "({n} cases)"),
    shared: t("Small order", "Below {n} cases a shared container usually costs less than a whole one."),
    room: t("Room left", "Room for about {cases} more cases ({pairs} pairs) at the same freight cost."),
    needed: t("Several containers", "{n} needed"),
    full: t("One container", "{pct}% of {n} cases"),
  },
});

export const CALENDAR = part({
  id: "site-calendar",
  label: "Planner: how long each step takes",
  kind: "Tool",
  at: "/order-calendar#h-plan",
  words: {
    text: t("Line", "Samples take {samples} days, production {bulk}, delivery {delivery}. We allow {review} days for you to approve the sample and {shelf} to get the delivery onto the shelf."),
  },
});

export const ROUTE = part({
  id: "site-route",
  label: "Freight picture: tag and line",
  kind: "Tool",
  at: "/shipping",
  words: {
    tag: t("Tag on the picture", "{mode} freight"),
    best: t("Under it", "{mode} freight."),
  },
});

export const SEND_PAGE = part({
  id: "site-send",
  label: "What you'll get: line with no styles chosen",
  kind: "Form",
  at: "/send-inquiry",
  words: { none: t("Line", "{n} styles · from {moq} pairs per style · {pack} pairs per case") },
});

export const SIZES = part({
  id: "site-sizes",
  label: "Size cards",
  kind: "Tool",
  at: "/size-guide",
  words: {
    eq: t("Under each line", "US {us} = EU {eu}"),
    cm: t("Unit in the tables", "cm"),
  },
});

/* ---- reading them ---- */

/** An address a link may open: a page here, a section, or a full https, mail or phone address. "" is none. */
export const SAFE_LINK = /^$|^\/(?![/\\])[^\s<>"'\\]*$|^#[\w-]*$|^https:\/\/[^\s<>"'\\]+$|^mailto:[^\s<>"'\\]+$|^tel:[+\d() -]+$/;

const cache = new WeakMap<object, Map<string, Record<string, string>>>();
const none = {};

/** A part's words as the site shows them now: the admin's, else the built-in ones. Call it while rendering. */
export function words<W extends Words>(p: Part<W>): Record<keyof W & string, string> {
  const c = live() ?? none;
  let mine = cache.get(c);
  if (!mine) cache.set(c, (mine = new Map()));
  let out = mine.get(p.id);
  if (!out) {
    out = Object.fromEntries(
      Object.entries(p.words).map(([k, w]) => {
        const own = pageCopy("/", `${p.id}.${k}`);
        return [k, own && (w.kind !== "link" || SAFE_LINK.test(own)) ? own : w.built];
      }),
    );
    mine.set(p.id, out);
  }
  return out as Record<keyof W & string, string>;
}

/** Whether the admin switched the part off. */
export const partHidden = (p: Part) => !!p.hideable && pageHidden("/", p.id);

/** Fills a word's {placeholders}; one it doesn't know stays as written. */
export const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));

/** A menu link (item() above) as set: null when it's switched off, or has no words or no address. */
export function menuLink(w: Record<string, string>, k: string): { key: string; label: string; href: string } | null {
  const [label, href] = [w[k], w[`link-${k}`]];
  return w[`show-${k}`] === "off" || !label || !href ? null : { key: k, label, href };
}
export const menuLinks = (w: Record<string, string>, keys: readonly string[]) => keys.flatMap((k) => menuLink(w, k) ?? []);

/** "3 styles", "1 case", "1,200 pairs", as the site says them (Pages → On every page → Small words). */
export const nStyles = (n: number) => fill(n === 1 ? words(SMALL).style : words(SMALL).styles, { n: n.toLocaleString("en-US") });
export const nCases = (n: number) => fill(n === 1 ? words(SMALL).case : words(SMALL).cases, { n: n.toLocaleString("en-US") });
export const nPairs = (n: number) => fill(words(SMALL).pairs, { n: n.toLocaleString("en-US") });

// the seasons' names and lines are read straight from SEASONS all over the site, so the admin's are put into it
onLive(() => {
  const w = words(SEASON_NAMES);
  for (const id of SEASON_IDS) Object.assign(SEASONS[id], { name: w[id], edit: w[`${id}-edit`], line: w[`${id}-line`], title: [`${w[`${id}-lead`]} `, w[`${id}-accent`]] });
});

/** A page-trail label's own words ("Buyer desk" → its word in CRUMBS). */
export const crumbWord = (label: string) =>
  (words(CRUMBS) as Record<string, string>)[
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  ] || label;
