"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { marketOf } from "./buyer-desk";
import { EMPTY_PLAN, planNote, readPlan, type OrderPlan } from "./order-plan";
import { SEASON_COOKIE } from "./season";
import { useInquiry, useUI, type Intent } from "./store";

const KEY = "artica-order-plan";
const midnight = () => new Date(new Date().toDateString());

type PlanState = OrderPlan & {
  /** The visitor's country as the site worked it out: prefills the pickers, never counts as the buyer's own answer. */
  guess: string | null;
  setPlan: (patch: Partial<OrderPlan>) => void;
};

/** The order plan, kept in this browser. Loaded after hydration by <StoreHydrator/>, like the inquiry list. */
export const useOrderPlan = create<PlanState>()(
  persist(
    (set) => ({ ...EMPTY_PLAN, guess: null, setPlan: (patch) => set(patch) }),
    {
      name: KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ shelf, cases, country }) => ({ shelf, cases, country }),
      skipHydration: true,
      merge: (kept, current) => ({ ...current, ...readPlan(kept, midnight()) }),
    },
  ),
);

/** The country the site worked out for this visitor (proxy.ts keeps it in a cookie), if we have a trade lane there. */
export function guessCountry() {
  const code = document.cookie.match(new RegExp(`(?:^|; )${SEASON_COOKIE.country}=([A-Z]{2})`))?.[1];
  const name = code && new Intl.DisplayNames(["en"], { type: "region" }).of(code);
  useOrderPlan.setState({ guess: name && marketOf(name) ? name : null });
}

/** The plan's country read straight from the browser, for a tool that starts before the store has loaded. */
export function keptCountry() {
  try {
    return readPlan(JSON.parse(localStorage.getItem(KEY) ?? "{}")?.state, midnight()).country;
  } catch {
    return null;
  }
}

/** The country to show in a picker: the buyer's answer, else the one worked out for them. */
export const usePlanCountry = () => useOrderPlan((s) => s.country ?? s.guess);

/** Cases on the inquiry list, all styles together. */
export const useListCases = () => useInquiry((s) => s.lines.reduce((a, l) => a + l.cases, 0));

/** Keeps `patch`, then opens the inquiry with the whole plan written in its note. */
export function sendPlan(patch: Partial<OrderPlan> = {}, intent?: Intent) {
  useOrderPlan.getState().setPlan(patch);
  useUI.getState().openDrawer(undefined, undefined, planNote(useOrderPlan.getState(), midnight()), intent, "plan");
}
