"use client";

import Link from "next/link";
import { useId } from "react";
import { Icon } from "../Icon";
import { TxtCatalog } from "../ui/Txt";
import { useSectionData } from "../ui/SectionData";
import { EXPORT_DOCS, MARKET_COUNTRIES, MARKETS, marketOf } from "@/lib/buyer-desk";
import { sendPlan, useOrderPlan, usePlanCountry } from "@/lib/order-plan-store";
import { DESK_PLAN, words } from "@/lib/site-words";

/** The picker's words and each market's port, transit and rules; editable in Admin → Pages → Ships to your country ("picker"). */
const PICKER_WORDS: [k: string, label: string, text: string][] = [
  ["ask", "Question", "Where does the order ship?"],
  ["arrives", "Port label", "Arrives at"],
  ["transit", "Transit label", "Ocean transit"],
  ["terms", "Trade terms label", "Trade terms"],
  ["shipping-to", "Heading before the country", "Shipping to"],
  ["needs", "Rules label", "What your import usually needs"],
  ["papers", "Papers label", "Papers with every shipment"],
  ...EXPORT_DOCS.map((d, i): [string, string, string] => [`doc-${i + 1}`, `Paper ${i + 1}`, d]),
  ["quote-a", "Button: before the trade term", "Get a"],
  ["quote-to", "Button: before the country", "quote to"],
  ["note", "Small print", "General guidance, not legal advice. Your customs broker confirms the rules for your shipment."],
  ...MARKETS.flatMap((m): [string, string, string][] => [
    [`${m.id}-port`, `${m.name}: ports`, m.port],
    [`${m.id}-transit`, `${m.name}: ocean transit`, m.transit],
    ...m.rules.map((x, i): [string, string, string] => [`${m.id}-rule-${i + 1}`, `${m.name}: rule ${i + 1}`, x]),
  ]),
];
const PICKER_DEFAULT = Object.fromEntries(PICKER_WORDS.map(([k, , t]) => [k, t]));

/** Pick a country: the port, transit time, trade terms and what the import usually needs. */
export function ShipToPicker() {
  const uid = useId();
  // the country is the order plan's, else the one the visitor is browsing from
  const country = usePlanCountry() ?? "United States";
  const setPlan = useOrderPlan((s) => s.setPlan);
  const market = marketOf(country)!;
  const { text } = useSectionData();
  const w = (k: string) => text(k, PICKER_DEFAULT[k]);
  const m = {
    ...market,
    port: w(`${market.id}-port`),
    transit: w(`${market.id}-transit`),
    rules: market.rules.map((_, i) => w(`${market.id}-rule-${i + 1}`)),
  };

  return (
    <div data-deco="card" className="grid gap-8 rounded-shell bg-tile p-[clamp(20px,4vw,48px)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-14">
      <TxtCatalog items={PICKER_WORDS} />
      <div>
        <label htmlFor={`${uid}-country`} className="text-[15px] font-semibold">
          {w("ask")}
        </label>
        <select id={`${uid}-country`} value={country} onChange={(e) => setPlan({ country: e.target.value })} className="field mt-3 max-w-[320px]">
          {MARKET_COUNTRIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <dl aria-live="polite" className="mt-8 grid gap-2">
          {[
            [w("arrives"), m.port],
            [w("transit"), m.transit],
          ].map(([k, v]) => (
            <div key={k} className="rounded-ph bg-white px-4 py-3">
              <dt className="text-[13px] text-muted">{k}</dt>
              <dd className="mt-0.5 text-[16px] font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[14px] font-semibold">{w("terms")}</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {m.terms.map((t) => (
            <li key={t} className="rounded-full bg-white px-3.5 py-1.5 text-[14px] font-semibold">
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div>
        {/* only the heading is announced when the country changes; the details below are there to read */}
        <h3 aria-live="polite" className="font-headline text-[clamp(22px,2.4vw,30px)] leading-tight font-semibold tracking-[-0.02em]">
          {w("shipping-to")} {country}
        </h3>
        <p className="mt-6 text-[14px] font-semibold">{w("needs")}</p>
        <ul className="mt-3 grid gap-2.5 text-[15px] text-ink-2">
          {m.rules.map((r) => (
            <li key={r} className="flex gap-2.5">
              <Icon name="check" className="mt-1 size-4 flex-none text-brand" />
              {r}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[14px] font-semibold">{w("papers")}</p>
        <p className="mt-2 text-[15px] text-ink-2">{EXPORT_DOCS.map((_, i) => w(`doc-${i + 1}`)).join(" · ")}</p>
        <div className="mt-8 flex flex-wrap gap-2">
          <Link href="/quality" onClick={() => setPlan({ country })} className="btn btn-dark">
            {words(DESK_PLAN)["next-check"]} <Icon name="arrow" />
          </Link>
          <button type="button" onClick={() => sendPlan({ country }, "shipping")} className="btn btn-line">
            {w("quote-a")} {m.terms[0]} {w("quote-to")} {country}
          </button>
        </div>
        <p className="mt-3 max-w-[52ch] text-[13px] text-muted">{w("note")}</p>
      </div>
    </div>
  );
}
