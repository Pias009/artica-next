"use client";

import type { ReactNode } from "react";
import type { Want } from "@/lib/contact-wants";

export const ASK_EVENT = "cl:ask";

/** Takes the buyer to the page's one form with their choice already made. Without JavaScript it is a plain jump link. */
export function AskLink({ want, className, children }: { want: Want; className?: string; children: ReactNode }) {
  return (
    <a href="#ask" data-lq-light className={className} onClick={(e) => {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent<Want>(ASK_EVENT, { detail: want }));
    }}>
      {children}
    </a>
  );
}
