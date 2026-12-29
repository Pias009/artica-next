import { create } from "zustand";
import type { Want } from "@/lib/contact-wants";

/** How far the buyer is with the form (AskForm writes it), so the roadmap beside it can walk along. */
type AskProgress = {
  want: Want;
  /** Characters in the email box, and whether they make an address. */
  typed: number;
  ready: boolean;
  phase: "filling" | "sending" | "sent";
};

export const ASK_START: AskProgress = { want: "prices", typed: 0, ready: false, phase: "filling" };
export const useAskProgress = create<AskProgress>(() => ASK_START);

/** The same as a place on the road: 1 is the choice, 2 the email, 3 sending, 4 the desk's reply. */
export const placeOf = ({ typed, ready, phase }: AskProgress) =>
  phase === "sent" ? 4 : phase === "sending" ? 3 : ready ? 2 : 1 + Math.min(typed / 24, 1) * 0.8;
