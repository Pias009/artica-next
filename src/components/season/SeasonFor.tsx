"use client";

import { useCountryName } from "./SeasonContext";
import { SEASONS, type SeasonId } from "@/lib/season";
import { fill, SMALL, words } from "@/lib/site-words";

/** "Picked for Bangladesh's summer", once the browser knows the country; a neutral line until then. */
export function SeasonFor({ season }: { season: SeasonId }) {
  const country = useCountryName();
  return (
    <p className="mt-3 text-[14px] font-medium text-ink-2">
      {country ? fill(words(SMALL).picked, { country, season: SEASONS[season].name.toLowerCase() }) : words(SMALL)["picked-any"]}
    </p>
  );
}
