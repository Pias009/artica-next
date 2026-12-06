"use client";

import { type SeasonId } from "@/lib/season";
import { useEffect, useState } from "react";

export function useSeason(): SeasonId {
  const [season, setSeason] = useState<SeasonId>(() => {
    // Initial state from html[data-season] set by the paint script
    if (typeof document === "undefined") return "winter";
    const s = document.documentElement.dataset.season as SeasonId | undefined;
    return s || "winter";
  });

  useEffect(() => {
    const html = document.documentElement;

    // Listen for season changes via MutationObserver (called in callback, not synchronously)
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((m) => {
        if (m.attributeName === "data-season") {
          const newSeason = html.dataset.season as SeasonId | undefined;
          if (newSeason) setSeason(newSeason);
        }
      });
    });

    observer.observe(html, { attributes: true, attributeFilter: ["data-season"] });
    return () => observer.disconnect();
  }, []);

  return season;
}
