"use client";

import { useState, type ChangeEvent, type KeyboardEvent } from "react";
import { clampCases, MAX_CASES } from "@/lib/order-plan";
import { MOQ_CASES, STEP_CASES } from "@/lib/products";

/**
 * A number box for cases. What's being typed is kept as-is until blur or Enter, so "300" isn't rounded up to the
 * minimum at its first digit; then it's brought into range. An emptied box gives null.
 */
export function useCasesField(cases: number | null, onCases: (cases: number | null) => void) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null) onCases(draft.trim() && Number.isFinite(Number(draft)) ? clampCases(Number(draft)) : null);
    setDraft(null);
  };
  return {
    type: "number",
    inputMode: "numeric",
    min: MOQ_CASES,
    max: MAX_CASES,
    step: STEP_CASES,
    value: draft ?? cases ?? "",
    onChange: (e: ChangeEvent<HTMLInputElement>) => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter") commit();
    },
  } as const;
}
