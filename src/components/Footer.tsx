import Link from "next/link";
import { DeskContact } from "./DeskContact";
import { BackToTop, FooterWordmark } from "./FooterLive";
import { BRAND_COLOR, BrandIcon, isBrand, type BrandName } from "./BrandIcon";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { CookieSettingsButton } from "./MarketingTags";
import { COMPANY, SOCIAL, tel, whatsappLink } from "@/lib/company";
import { FOOTER, menuLink, menuLinks, words } from "@/lib/site-words";
import type { IconName } from "./Icon";

/*
 * The footer is a white band across the full width of the screen, under the snow-ground strip with the desk's email
 * card: a call to action across the top, the logo and link columns in the middle, the legal line at the bottom, and the
 * company name very large and faint underneath it all. Links draw
 * their underline in from the left and the columns rise into place as they scroll into view ([data-reveal]); all of it
 * stays still for visitors who ask for less motion.
 */
const range = (col: string, n: number) => Array.from({ length: n }, (_, i) => `${col}-${i + 1}`);
const LINK =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size,color] duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:bg-[length:100%_1px] focus-visible:bg-[length:100%_1px] motion-reduce:transition-none";
const HEAD = "mb-4 text-[12px] font-semibold tracking-[0.14em] text-muted uppercase";
/** A round icon well, so each mark sits in the same circle. */
const WELL = "grid size-10 flex-none place-items-center rounded-full transition-transform duration-300 group-hover/c:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover/c:translate-y-0";
const ROW = "group/c flex min-h-11 items-center gap-3 text-ink-2 transition-colors hover:text-ink";
/** The footer's columns and their links: the words, addresses and switches are in site-words.ts (Pages → Footer). */
const COLS = [
  { k: "c1", links: range("c1", 6) },
  { k: "c2", links: range("c2", 13) },
  { k: "c3", links: range("c3", 6) },
];
/** Social profiles, each shown once the admin panel has its address and it isn't switched off (Pages → Footer). */
export const PROFILES: { icon: IconName; label: string; k: string }[] = [
  { icon: "facebook", label: "Facebook", k: "link-facebook" },
  { icon: "instagram", label: "Instagram", k: "link-instagram" },
  { icon: "tiktok", label: "TikTok", k: "link-tiktok" },
  { icon: "linkedin", label: "LinkedIn", k: "link-linkedin" },
  { icon: "youtube", label: "YouTube", k: "link-youtube" },
];

export function Footer() {
  const w = words(FOOTER) as Record<string, string>;
  const cols = COLS.filter((c) => w[`show-${c.k}`] !== "off").map((c) => ({ ...c, title: w[c.k], links: menuLinks(w, c.links) }));
  // WhatsApp and email sit with the profiles. WhatsApp: the admin's chat link, else the WhatsApp number, else the phone
  const whatsapp = w["link-whatsapp"] || whatsappLink() || (COMPANY.phone && `https://wa.me/${COMPANY.phone.replace(/\D/g, "")}`);
  const email = COMPANY.email.general;
  // only profiles that exist: the admin's, else src/lib/company.ts
  const social: { icon: IconName | BrandName; label: string; href: string }[] = [
    ...SOCIAL,
    ...PROFILES.filter((p) => w[p.k] && w[`show-${p.k}`] !== "off").map((p) => ({ icon: p.icon, label: p.label, href: w[p.k] })),
    ...(whatsapp && w["show-link-whatsapp"] !== "off" ? [{ icon: "whatsapp" as const, label: "WhatsApp", href: whatsapp }] : []),
    ...(email && w["show-link-gmail"] !== "off" ? [{ icon: "gmail" as const, label: "Email", href: `mailto:${email}` }] : []),
  ];
  const [main, second] = [menuLink(w, "cta-1"), menuLink(w, "cta-2")];
  const cta = w["show-cta"] !== "off" && (w.cta || w["cta-em"]);
  return (
    <footer id="footer" className="mt-sec">
      {/* no strip on the pages where the card steps aside */}
      <div className="bg-tile px-(--shell-pad) py-10 has-[>.wrap:empty]:hidden sm:py-16">
        <div className="wrap">
          <DeskContact />
        </div>
      </div>
      <div
        data-deco="footer"
        className="relative overflow-hidden border-t border-line bg-white bg-[radial-gradient(45%_55%_at_100%_0%,rgb(152_64_128/.07),transparent_70%)] px-(--shell-pad) max-sm:pb-[calc(88px+env(safe-area-inset-bottom,0px))]"
      >
          <div className="wrap relative z-[2] pt-12 sm:pt-16">
            {cta && (
              <>
                <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
                  <div data-reveal>
                    {w["cta-kicker"] && (
                      <p className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1.5 text-[12.5px] font-semibold text-brand-deep">
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-red" />
                        {w["cta-kicker"]}
                      </p>
                    )}
                    <h2 className="mt-5 max-w-[18ch] font-headline text-[clamp(34px,5.2vw,64px)] leading-[1.02] font-semibold tracking-[-0.03em] text-balance">
                      {w.cta} {w["cta-em"] && <em className="font-normal text-brand">{w["cta-em"]}</em>}
                    </h2>
                    {w["cta-sub"] && <p className="mt-4 max-w-[50ch] text-[16px] leading-relaxed text-ink-2">{w["cta-sub"]}</p>}
                  </div>
                  {(main || second) && (
                    <div data-reveal className="flex flex-wrap gap-3 lg:flex-none lg:justify-end">
                      {main && (
                        <Link
                          href={main.href}
                          className="loop-sheen group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-ink px-6 text-[15px] font-semibold text-white shadow-[0_14px_30px_-16px_rgb(18_20_22/.6)] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-brand motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                        >
                          {main.label}
                          <Icon name="arrow" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                        </Link>
                      )}
                      {second && (
                        <Link
                          href={second.href}
                          className="inline-flex min-h-12 items-center rounded-full px-6 text-[15px] font-semibold text-ink ring-1 ring-ink/15 transition-colors duration-300 hover:bg-tile motion-reduce:transition-none"
                        >
                          {second.label}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
                <hr className="my-10 border-line sm:my-12" />
              </>
            )}

            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-12">
              {/* tablets: the logo and the company line side by side, so the block isn't a tall strip with nothing beside it */}
              <div data-reveal className="sm:max-lg:flex sm:max-lg:flex-wrap sm:max-lg:items-center sm:max-lg:gap-x-8 sm:max-lg:gap-y-4">
                <Logo className="h-14 sm:h-16" />
                <p className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-ink-2 sm:max-lg:mt-0 sm:max-lg:max-w-[52ch]">{w.about}</p>
                {social.length > 0 && (
                  <div className="mt-6 flex gap-2.5 sm:max-lg:mt-0">
                    {social.map((x) => (
                      <a
                        key={x.label}
                        href={x.href}
                        {...(x.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                        aria-label={x.href.startsWith("http") ? `${x.label} (opens in a new tab)` : x.label}
                        style={isBrand(x.icon) ? { ["--brand" as string]: BRAND_COLOR[x.icon] } : undefined}
                        className="grid size-11 place-items-center rounded-full bg-white text-ink-2 ring-1 ring-line transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_0_4px_color-mix(in_srgb,var(--brand,var(--color-brand))_45%,transparent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                      >
                        {isBrand(x.icon) ? <BrandIcon name={x.icon} className="size-[22px]" /> : <Icon name={x.icon} className="size-[18px]" />}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/*
               * Every column ends level: a long list runs in two short columns of its own. Wide screens: one row, spread
               * evenly. Phones: Catalog and Company side by side, then For buyers across the width, then Contact.
               */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-9 sm:flex sm:justify-between sm:gap-x-8 sm:gap-y-10 max-lg:sm:flex-wrap">
                {cols.map((c) => {
                  const long = c.links.length > 7;
                  // phones: For buyers runs across the width in two short columns, so Catalog and Company pair up
                  const span = long || c.k === "c2";
                  return (
                    <nav key={c.k} data-reveal aria-label={c.title} className={span ? "max-sm:order-1 max-sm:col-span-2" : ""}>
                      <h2 className={HEAD}>{c.title}</h2>
                      <ul className={`text-[15px] text-ink-2 ${long ? "columns-2 gap-x-6 sm:gap-x-8" : span ? "max-sm:columns-2 max-sm:gap-x-6" : ""}`}>
                        {c.links.map(({ key, label, href }) => (
                          <li key={key} className="break-inside-avoid sm:pb-2.5">
                            <Link href={href} className="transition-colors hover:text-ink max-sm:inline-block max-sm:py-2 max-sm:leading-snug">
                              <span className={LINK}>{label}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  );
                })}
                {w["show-contact"] !== "off" && (
                  <div data-reveal className="col-span-2 max-sm:order-2 sm:max-w-[290px]">
                    <h2 className={HEAD}>{w.contact}</h2>
                    <ul className="grid gap-1.5 text-[15px]">
                      {w["show-phone"] !== "off" && COMPANY.phone && (
                        <li>
                          <a href={tel(COMPANY.phone)} className={ROW}>
                            <span className={`${WELL} bg-white ring-1 ring-line`}>
                              <BrandIcon name="phone" className="size-[22px]" />
                            </span>
                            {COMPANY.phone}
                          </a>
                        </li>
                      )}
                      {w["show-email"] !== "off" && COMPANY.email.general && (
                        <li>
                          <a href={`mailto:${COMPANY.email.general}`} className={ROW}>
                            <span className={`${WELL} bg-white ring-1 ring-line`}>
                              <BrandIcon name="gmail" className="size-[18px]" />
                            </span>
                            <span className="break-all">{COMPANY.email.general}</span>
                          </a>
                        </li>
                      )}
                      {w["show-location"] !== "off" && w.location && (
                        <li>
                          <a
                            href={w["link-location"] || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(w.location)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={ROW}
                          >
                            <span className={`${WELL} bg-white ring-1 ring-line`}>
                              <BrandIcon name="pin" className="size-5" />
                            </span>
                            <span className="leading-snug">
                              {w.location}
                              <span className="sr-only"> (map, opens in a new tab)</span>
                            </span>
                          </a>
                        </li>
                      )}
                      {w["show-hours"] === "on" && (
                        <li className="flex min-h-11 items-center gap-3 text-ink-2">
                          <span className={`${WELL} bg-tile text-ink-2 ring-1 ring-line`}>
                            <Icon name="clock" className="size-4" />
                          </span>
                          <span className="leading-snug">{COMPANY.hours}</span>
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line pt-6 text-[13px] text-muted sm:mt-12">
              {/* on the left: the floating dock sits over the bottom-right corner */}
              <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {w["show-back-top"] !== "off" && w["back-top"] && <BackToTop label={w["back-top"]} />}
                <span>{w.copyright}</span>
              </span>
              <span className="flex flex-wrap gap-x-5 gap-y-2">
                {menuLinks(w, ["l1", "l2", "l3"]).map(({ key, label, href }) => (
                  <Link key={key} href={href} className="transition-colors hover:text-ink max-sm:py-2.5">
                    <span className={LINK}>{label}</span>
                  </Link>
                ))}
                <CookieSettingsButton className="transition-colors hover:text-ink" />
              </span>
            </div>
          </div>

          {/* the company name, very large and faint, across the full content column */}
          {w["show-wordmark"] !== "off" && w.wordmark && (
            <div className="wrap mt-6 mb-4 overflow-hidden sm:mb-6">
              <FooterWordmark
                text={w.wordmark}
                className="loop-wordmark pointer-events-none flex justify-center bg-linear-to-b from-ink/[0.09] to-ink/[0.03] bg-clip-text font-headline text-[clamp(40px,8.5vw,128px)] leading-[0.95] font-bold tracking-[-0.04em] whitespace-nowrap text-transparent select-none"
              />
            </div>
          )}
      </div>
    </footer>
  );
}
