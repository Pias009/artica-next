"use client";

import { Icon } from "../Icon";
import { OpenInquiryButton } from "../OpenInquiryButton";
import { AskInquiryButton } from "../inquiry/AskInquiry";
import { CATALOG, words } from "@/lib/site-words";

/** Shown when search/filters match nothing: explain, then offer a way out. */
export function EmptyResults({ onReset }: { onReset: () => void }) {
  const w = words(CATALOG);
  return (
    <div className="col-span-full grid justify-items-center gap-3 rounded-card bg-tile px-6 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-surface text-ink-2">
        <Icon name="search" className="size-5" />
      </span>
      <p className="font-bold">{w["empty-title"]}</p>
      <p className="max-w-[38ch] text-[13px] text-muted">
        {w["empty-text"]}
      </p>
      <div className="mt-1 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={onReset} className="btn btn-line">
          {w["empty-clear"]}
        </button>
        <OpenInquiryButton className="btn btn-dark">{w["empty-ask"]}</OpenInquiryButton>
        <AskInquiryButton className="btn btn-line" />
      </div>
    </div>
  );
}
