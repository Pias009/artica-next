"use client";

import { useEffect } from "react";
import { guessCountry, useOrderPlan } from "@/lib/order-plan-store";
import { useInquiry } from "@/lib/store";

/** Loads the persisted inquiry list and order plan after hydration so server and client HTML match. */
export function StoreHydrator() {
  useEffect(() => {
    useInquiry.persist.rehydrate();
    useOrderPlan.persist.rehydrate();
    guessCountry();
  }, []);
  return null;
}
