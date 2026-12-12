import Link from "next/link";
import { DeskContact } from "./DeskContact";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { CookieSettingsButton } from "./MarketingTags";
import { COMPANY, SOCIAL, tel, whatsappLink } from "@/lib/company";
import { FOOTER, menuLinks, words } from "@/lib/site-words";
import type { IconName } from "./Icon";

const range = (col: string, n: number) => Array.from({ length: n }, (_, i) => `${col}-${i + 1}`);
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
                    className="grid size-11 place-items-center rounded-full bg-white text-ink-2 transition-colors hover:text-ink"
                  >
                    <Icon name={x.icon} className="size-[18px]" />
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
              <div key={c.k} className={long ? "max-sm:order-1 max-sm:col-span-2" : undefined}>
                <h2 className="mb-2 text-[14px] font-semibold sm:mb-3">{c.title}</h2>
                <ul className={`text-[15px] text-ink-2 ${long ? "columns-2 gap-x-6 sm:gap-x-8" : ""}`}>
                  {c.links.map(({ key, label, href }) => (
                    <li key={key} className="break-inside-avoid sm:pb-2">
                      <Link href={href} className="transition-colors hover:text-ink hover:underline max-sm:block max-sm:py-2 max-sm:leading-snug">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              );
            })}
            {w["show-contact"] !== "off" && (<div className="col-span-2 max-sm:order-2 sm:max-w-[260px]">
              <h2 className="mb-2 text-[14px] font-semibold sm:mb-3">{w.contact}</h2>
              <ul className="grid text-[15px] text-ink-2 max-sm:[&>li]:py-2.5 max-sm:[&_a]:-my-2.5 max-sm:[&_a]:py-2.5 sm:gap-2">
                <li>
                  <a href={tel(COMPANY.phone)} className="flex items-center gap-2.5 transition-colors hover:text-ink">
                    <Icon name="phone" className="size-4 flex-none text-muted" />
                    {COMPANY.phone}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${COMPANY.email.general}`} className="flex items-center gap-2.5 transition-colors hover:text-ink">
                    <Icon name="mail" className="size-4 flex-none text-muted" />
                    {COMPANY.email.general}
                  </a>
                </li>
                {whatsapp && (
                  <li>
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 transition-colors hover:text-ink">
                      <Icon name="whatsapp" className="size-4 flex-none text-muted" />
                      {w.wa}
                    </a>
                  </li>
                )}
                <li className="flex items-center gap-2.5">
                  <Icon name="clock" className="size-4 flex-none text-muted" />
                  {COMPANY.hours}
                </li>
              </ul>
            </div>)}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-6 text-[13px] text-muted sm:mt-10 sm:gap-4">
          <span>{w.copyright}</span>
          <span className="flex flex-wrap gap-x-5 gap-y-2">
            {menuLinks(w, ["l1", "l2", "l3"]).map(({ key, label, href }) => (
              <Link key={key} href={href} className="hover:text-ink max-sm:py-2.5">
                {label}
              </Link>
            ))}
            <CookieSettingsButton className="hover:text-ink" />
          </span>
        </div>
      </div>
    </footer>
  );
}
