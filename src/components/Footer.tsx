import Link from "next/link";
import { DeskContact } from "./DeskContact";
import { BackToTop } from "./FooterLive";
import { BRAND_COLOR, BrandIcon, isBrand } from "./BrandIcon";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { CookieSettingsButton } from "./MarketingTags";
import { COMPANY, SOCIAL, tel, whatsappLink } from "@/lib/company";
import { FOOTER, menuLinks, words } from "@/lib/site-words";
import type { IconName } from "./Icon";

const range = (col: string, n: number) => Array.from({ length: n }, (_, i) => `${col}-${i + 1}`);
/* The footer's motion: links draw their underline in from the left, each column's heading mark grows while it's
 * pointed at, and the columns rise into place as they scroll into view ([data-reveal]). All of it stays still for
 * visitors who ask for less motion. */
const LINK =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size,color] duration-300 ease-[cubic-bezier(.22,1,.36,1)] hover:bg-[length:100%_1px] hover:text-ink focus-visible:bg-[length:100%_1px] motion-reduce:transition-none";
const ICON =
  "grid size-10 flex-none place-items-center rounded-full bg-white text-muted shadow-[0_1px_2px_rgb(18_20_22/.06)] transition-colors duration-300 group-hover/c:bg-brand group-hover/c:text-white motion-reduce:transition-none";
const HEAD = "mb-2 text-[14px] font-semibold sm:mb-3";
const MARK =
  "mb-3 block h-0.5 w-5 rounded-full bg-brand/70 transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover/col:w-9 motion-reduce:transition-none";
/** The footer's columns and their links: the words, addresses and switches are in site-words.ts (Pages → Footer). */
const COLS = [
  { k: "c1", links: range("c1", 6) },
  { k: "c2", links: range("c2", 12) },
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
  // only profiles that exist: the admin's, else src/lib/company.ts
  const social = [...SOCIAL, ...PROFILES.filter((p) => w[p.k] && w[`show-${p.k}`] !== "off").map((p) => ({ icon: p.icon, label: p.label, href: w[p.k] }))];
  const whatsapp = w["link-whatsapp"] || whatsappLink();
  return (
    <footer id="footer" data-deco="footer" className="mt-sec bg-tile px-(--shell-pad) pt-10 pb-10 max-sm:pb-[calc(88px+env(safe-area-inset-bottom,0px))] sm:pt-16">
      <div className="wrap">
        <DeskContact />
        <div className="mt-10 grid gap-8 sm:mt-12 sm:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.75fr)] lg:gap-12">
          {/* tablets: the logo and the company line side by side, so the block isn't a tall strip with nothing beside it */}
          <div className="sm:max-lg:flex sm:max-lg:flex-wrap sm:max-lg:items-center sm:max-lg:gap-x-8 sm:max-lg:gap-y-4">
            <Logo className="h-14 sm:h-16" />
            <p className="mt-5 max-w-[34ch] text-[15px] text-ink-2 sm:max-lg:mt-0 sm:max-lg:max-w-[52ch]">
              {w.about}
            </p>
            {social.length > 0 && (
              <div className="mt-6 flex gap-2 sm:max-lg:mt-0">
                {social.map((x) => (
                  <a
                    key={x.label}
                    href={x.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${x.label} (opens in a new tab)`}
                    style={isBrand(x.icon) ? { ["--brand" as string]: BRAND_COLOR[x.icon] } : undefined}
                    className="grid size-11 place-items-center rounded-full bg-white text-ink-2 shadow-[0_1px_2px_rgb(18_20_22/.06)] ring-1 ring-transparent transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_-10px_var(--brand,var(--color-brand))] hover:ring-[color-mix(in_srgb,var(--brand,var(--color-brand))_35%,transparent)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    {isBrand(x.icon) ? <BrandIcon name={x.icon} className="size-[22px]" /> : <Icon name={x.icon} className="size-[18px]" />}
                  </a>
                ))}
              </div>
            )}
          </div>
          {/*
           * Every column ends level: a long list (For buyers) runs in two short columns of its own, so no column stands
           * far below the others. Wide screens: one row, spread evenly. Phones: the short lists side by side, then the
           * long one across the width, then Contact.
           */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:flex sm:justify-between sm:gap-x-8 sm:gap-y-10 max-lg:sm:flex-wrap">
            {cols.map((c) => {
              const long = c.links.length > 7;
              return (
              <div key={c.k} data-reveal className={`group/col ${long ? "max-sm:order-1 max-sm:col-span-2" : ""}`}>
                <span aria-hidden="true" className={MARK} />
                <h2 className={HEAD}>{c.title}</h2>
                <ul className={`text-[15px] text-ink-2 ${long ? "columns-2 gap-x-6 sm:gap-x-8" : ""}`}>
                  {c.links.map(({ key, label, href }) => (
                    <li key={key} className="break-inside-avoid sm:pb-2">
                      <Link href={href} className="max-sm:inline-block max-sm:py-2 max-sm:leading-snug">
                        <span className={LINK}>{label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              );
            })}
            {w["show-contact"] !== "off" && (<div data-reveal className="group/col col-span-2 max-sm:order-2 sm:max-w-[280px]">
              <span aria-hidden="true" className={MARK} />
              <h2 className={HEAD}>{w.contact}</h2>
              <ul className="grid gap-1.5 text-[15px] text-ink-2">
                <li>
                  <a href={tel(COMPANY.phone)} className="group/c flex min-h-11 items-center gap-3 transition-colors hover:text-ink">
                    <span className="grid size-10 flex-none place-items-center rounded-full bg-[#34C759] text-white shadow-[0_6px_14px_-8px_#34C759] transition-[transform,background-color] duration-300 group-hover/c:scale-105 group-hover/c:bg-[#2DB24F] motion-reduce:transition-none motion-reduce:group-hover/c:scale-100">
                      <BrandIcon name="phone" className="size-[18px]" />
                    </span>
                    {COMPANY.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${COMPANY.email.general}`} className="group/c flex min-h-11 items-center gap-3 transition-colors hover:text-ink">
                    <span className={ICON}>
                      <Icon name="mail" className="size-4" />
                    </span>
                    {COMPANY.email.general}
                  </a>
                </li>
                {whatsapp && (
                  <li>
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="group/c flex min-h-11 items-center gap-3 transition-colors hover:text-ink">
                      <span className="grid size-10 flex-none place-items-center rounded-full bg-white shadow-[0_1px_2px_rgb(18_20_22/.06)] transition-transform duration-300 group-hover/c:scale-105 motion-reduce:transition-none motion-reduce:group-hover/c:scale-100">
                        <BrandIcon name="whatsapp" className="size-4" />
                      </span>
                      {w.wa}
                    </a>
                  </li>
                )}
                {w["show-location"] !== "off" && w.location && (
                  <li>
                    <a
                      href={w["link-location"] || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(w.location)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/c flex min-h-11 items-center gap-3 transition-colors hover:text-ink"
                    >
                      <span className="grid size-10 flex-none place-items-center rounded-full bg-white shadow-[0_1px_2px_rgb(18_20_22/.06)] transition-transform duration-300 group-hover/c:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover/c:translate-y-0">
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
                  <li className="flex min-h-11 items-center gap-3">
                    <span className={ICON}>
                      <Icon name="clock" className="size-4" />
                    </span>
                    <span className="leading-snug">{COMPANY.hours}</span>
                  </li>
                )}
              </ul>
            </div>)}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-6 text-[13px] text-muted sm:mt-10 sm:gap-4">
          {/* on the left: the floating dock sits over the bottom-right corner */}
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <BackToTop />
            <span>{w.copyright}</span>
          </span>
          <span className="flex flex-wrap gap-x-5 gap-y-2">
            {menuLinks(w, ["l1", "l2", "l3"]).map(({ key, label, href }) => (
              <Link key={key} href={href} className="max-sm:py-2.5">
                <span className={LINK}>{label}</span>
              </Link>
            ))}
            <CookieSettingsButton className="hover:text-ink" />
          </span>
        </div>
      </div>
    </footer>
  );
}
