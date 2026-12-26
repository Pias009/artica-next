"use client";

import { create } from "zustand";
import type { KaiMode } from "@/lib/assistant/tools";

/*
 * What every page needs to know about Kai: its two desks and whether the panel is open. The conversations themselves
 * (and the chat code they pull in) are in kai-chat.ts, which loads when someone opens the chat.
 */

export type { KaiMode };
export const MODES: { id: KaiMode; label: string; hint: string }[] = [
  { id: "trade", label: "Trade help", hint: "Styles, MOQ, samples, shipping, inquiries" },
  { id: "plan", label: "Business plan", hint: "When to order, what to buy, costs and margin" },
];

/** Where the business planner keeps the visitor's answers (see components/planner). */
export const PLAN_KEY = "cl-plan";
/** And what they need from us, from its last step (never their contact details). */
export const NEEDS_KEY = "cl-plan-needs";
/** The question the planner's "check my plan" buttons ask Kai (answered from the plan itself: planner/brief.ts). */
export const CHECK_PLAN = "Check my business plan: what is good, what is risky and what is missing?";

/**
 * The panel's state, so any page can open Kai at a desk (the planner's "Ask the planning desk", the home page) and
 * an optional first question.
 */
export const useKai = create<{ open: boolean; mode: KaiMode; ask?: string; setOpen: (open: boolean) => void; setMode: (mode: KaiMode) => void; show: (mode?: KaiMode, ask?: string) => void; asked: () => void }>()((set) => ({
  open: false,
  mode: "trade",
  setOpen: (open) => set({ open }),
  setMode: (mode) => set({ mode }),
  show: (mode, ask) => set((s) => ({ open: true, mode: mode ?? s.mode, ask })),
  asked: () => set({ ask: undefined }),
}));
