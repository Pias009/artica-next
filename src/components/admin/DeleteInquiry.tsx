"use client";

import clsx from "clsx";
import { startTransition, useActionState, useRef, useState, type ReactNode } from "react";
import { deleteInquiryAction } from "@/app/admin/actions";

/* Deleting inquiries, one or several: shared by the board, the full list and an inquiry's own page. */

export const DELETE_NOTE = "This can't be undone. The buyer's details, conversation and quote page go too, and any email still waiting won't be sent.";

/**
 * Two presses, never one: the first asks, the second deletes. It stays the same button, so the keyboard's place is kept,
 * and a second press within half a second (a double-click, a double tap, a held Enter key) is ignored.
 */
export function DeleteButton({
  label = "Delete",
  confirm,
  pending,
  disabled,
  onDelete,
  dark = false,
  note,
}: {
  label?: string;
  confirm: string;
  pending: boolean;
  disabled?: boolean;
  onDelete: () => void;
  /** On the dark selection bar. */
  dark?: boolean;
  /** Shown under the question, where the page doesn't already say it. */
  note?: string;
}) {
  const [asking, setAsking] = useState(false);
  const pressedAt = useRef(-Infinity);
  // the buttons move when it asks, so "Keep" can land under a double-click: both use this
  const tooQuick = (at: number) => {
    const quick = at - pressedAt.current < 500;
    pressedAt.current = at;
    return quick;
  };
  return (
    <span
      className="inline-flex flex-wrap items-center gap-2"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !asking) return;
        // only the question closes, not the sheet it's in (a dialog closes on Escape unless it is prevented)
        e.preventDefault();
        e.stopPropagation();
        setAsking(false);
      }}
    >
      <button
        type="button"
        disabled={pending || disabled}
        onClick={(e) => {
          const quick = tooQuick(e.timeStamp);
          if (!asking) setAsking(true);
          else if (!quick) onDelete();
        }}
        className={clsx(
          "min-h-10 rounded-full px-4 text-[13px] font-semibold transition-colors disabled:opacity-50",
          asking ? "bg-danger text-white" : dark ? "bg-white/10 hover:bg-white/20" : "text-danger ring-1 ring-danger/30 hover:bg-danger/[0.06]",
        )}
      >
        {pending ? "Deleting…" : asking ? confirm : label}
      </button>
      {asking && !pending && (
        <button
          type="button"
          onClick={(e) => !tooQuick(e.timeStamp) && setAsking(false)}
          className={clsx("min-h-10 rounded-full px-3 text-[13px] font-semibold", dark ? "hover:bg-white/10" : "hover:bg-ink/[0.06]")}
        >
          Keep
        </button>
      )}
      {asking && note && <span className="max-w-[34ch] basis-full text-[12px] leading-snug text-ink/60">{note}</span>}
    </span>
  );
}

/** The bar over a list while inquiries are selected. */
export function DeleteBar({
  refs,
  total,
  pending,
  error,
  onAll,
  onDelete,
  onDone,
  className,
}: {
  refs: string[];
  total: number;
  pending: boolean;
  error: string | null;
  onAll: () => void;
  onDelete: () => void;
  onDone: () => void;
  className?: string;
}) {
  const n = refs.length;
  return (
    <div role="group" aria-label="Selected inquiries" className={clsx("sticky top-16 z-20 rounded-3xl bg-ink px-5 py-2.5 text-[13px] text-white shadow-[0_20px_40px_-16px_rgb(18_20_22/.6)]", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <span role="status" className="mr-auto font-semibold tabular-nums">
          {n ? `${n} selected` : "Pick the inquiries to delete"}
        </span>
        {n < total && (
          <button type="button" disabled={pending} onClick={onAll} className="min-h-10 rounded-full px-3 font-semibold hover:bg-white/10">
            Select all {total}
          </button>
        )}
        {/* a changed selection asks again */}
        <DeleteButton key={refs.join()} dark confirm={`Delete ${n} for good?`} pending={pending} disabled={!n} onDelete={onDelete} />
        <button type="button" disabled={pending} onClick={onDone} className="min-h-10 rounded-full bg-white px-4 font-semibold text-ink">
          Cancel
        </button>
      </div>
      {n > 0 && <p className="mt-1 text-[12px] text-white/65">{DELETE_NOTE}</p>}
      {error && (
        <p role="alert" className="mt-1 font-semibold text-[#ffb4a3]">
          {error}
        </p>
      )}
    </div>
  );
}

/** The tick on a card while selecting. The card itself is the button, so this is only for the eye. */
export function PickMark({ on }: { on: boolean }): ReactNode {
  return (
    <span aria-hidden="true" className={clsx("grid size-5 shrink-0 place-items-center rounded-full", on ? "bg-ink text-white" : "bg-white ring-1 ring-ink/30")}>
      {on && (
        <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 13l4 4L19 7" />
        </svg>
      )}
    </span>
  );
}

/** Delete, on the inquiry's own page: when it's done the page is gone, so the action goes back to the board or the list. */
export function DeleteInquiry({ refId, back }: { refId: string; back: "board" | "list" }) {
  const [state, act, pending] = useActionState(deleteInquiryAction, {});
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <DeleteButton note={DELETE_NOTE} confirm="Delete for good?" pending={pending} onDelete={() => startTransition(() => act({ ref: refId, back }))} />
      {state.error && (
        <span role="alert" className="text-[12.5px] font-semibold text-danger">
          {state.error}
        </span>
      )}
    </span>
  );
}
