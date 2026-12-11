"use client";

import clsx from "clsx";
import "./kai.css";
import { MODES, useKai } from "./kai";
import { deskOn } from "@/lib/content/live";
import { fill, words } from "@/lib/site-words";
import { KAI } from "@/lib/site-words-tools";

/**
 * The business plan desk is out of sight until it's wanted: the chat opens on trade help with no tabs. Once the
 * visitor is at the plan desk (a planning question in the chat, the planner's "Ask the planning desk", the home page's
 * planner teaser), this bar says where they are and takes them back. Each desk keeps its own conversation.
 */
export function KaiModeTabs({ className }: { className?: string }) {
  const mode = useKai((s) => s.mode);
  const setMode = useKai((s) => s.setMode);
  // with one desk switched off in the admin panel there's nothing to switch between
  if (mode !== "plan" || !MODES.every((m) => deskOn(m.id))) return null;
  const plan = MODES.find((m) => m.id === "plan")!;
  return (
    <div className={clsx("kai-pane flex items-center justify-between gap-2 rounded-full p-1 pl-4", className)}>
      <span className="truncate text-[13px] font-semibold" title={plan.hint}>
        {fill(words(KAI).desk, { name: plan.label })}
      </span>
      <button
        type="button"
        onClick={() => setMode("trade")}
        className="min-h-10 shrink-0 rounded-full px-3 text-[13px] font-semibold text-ink-2 transition-colors hover:text-ink md:min-h-9"
      >
        <span aria-hidden="true">← </span>{words(KAI).back}
      </button>
    </div>
  );
}

/** Kai's orb: a lit sphere in the brand colour. `thinking` breathes, `speaking` sends out rings. */
export function KaiAvatar({ className, state }: { className?: string; state?: "thinking" | "speaking" }) {
  return (
    <span aria-hidden="true" data-state={state} className={clsx("kai-orb", className)}>
      K
    </span>
  );
}
