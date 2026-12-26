"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useState, useTransition, type ReactNode } from "react";
import { deleteInquiriesAction } from "../../../actions";
import { DeleteBar } from "@/components/admin/DeleteInquiry";
import { flash } from "@/components/admin/ui";

type Selection = { refs: string[]; picked: Set<string>; set: (refs: string[], on: boolean) => void };
const Ctx = createContext<Selection | null>(null);
const useSelection = () => useContext(Ctx)!;

/** The list's selection: tick rows (or the whole page), then delete them. The table itself stays server-rendered. */
export function InquirySelection({ refs, children }: { refs: string[]; children: ReactNode }) {
  const router = useRouter();
  const [all, setAll] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  // only rows still on the page count
  const picked = refs.filter((r) => all.has(r));

  const set = (some: string[], on: boolean) => {
    setError(null);
    setAll((p) => {
      const next = new Set(p);
      for (const r of some) if (on) next.add(r); else next.delete(r);
      return next;
    });
  };
  const clear = () => {
    setAll(new Set());
    setError(null);
  };
  const remove = () =>
    start(async () => {
      const r = await deleteInquiriesAction(picked).catch(() => ({ ok: false as const, error: "Couldn't reach the server. Reload to see what's left." }));
      if (!r.ok) {
        setError(r.error);
        return;
      }
      clear();
      flash(picked.length === 1 ? `${picked[0]} deleted` : `${picked.length} inquiries deleted`);
      router.refresh();
    });

  return (
    <Ctx value={{ refs, picked: new Set(picked), set }}>
      {picked.length > 0 && (
        <DeleteBar refs={picked} total={refs.length} pending={pending} error={error} onAll={() => set(refs, true)} onDelete={remove} onDone={clear} className="mt-4" />
      )}
      <div className="mt-4 overflow-x-auto rounded-card bg-white">{children}</div>
    </Ctx>
  );
}

// the label is the tap target: a bare 16px box is hard to hit on a phone
const BOX = "grid size-10 cursor-pointer place-items-center";

export function PickAll() {
  const { refs, picked, set } = useSelection();
  const every = refs.length > 0 && picked.size === refs.length;
  return (
    <label className={BOX}>
      <input
        type="checkbox"
        aria-label="Select every inquiry on this page"
        disabled={!refs.length}
        checked={every}
        ref={(el) => {
          if (el) el.indeterminate = picked.size > 0 && !every;
        }}
        onChange={() => set(refs, !every)}
        className="size-4 accent-ink"
      />
    </label>
  );
}

export function Pick({ refId, label }: { refId: string; label: string }) {
  const { picked, set } = useSelection();
  return (
    <label className={BOX}>
      <input type="checkbox" aria-label={`Select ${label}`} checked={picked.has(refId)} onChange={(e) => set([refId], e.target.checked)} className="size-4 accent-ink" />
    </label>
  );
}
