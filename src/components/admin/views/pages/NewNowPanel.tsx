"use client";

import type { ReactNode } from "react";
import { Field, Segmented, Toggle } from "../../ui";
import { SectionProducts } from "./SectionParts";
import type { Item } from "@/lib/admin/product-draft";
import type { NewNow } from "@/lib/content/model";
import { MAX_ARRIVALS, NEW_NOW_LABEL, NEW_NOW_MIN } from "@/lib/merch";

type Settings = Required<NewNow>;
type Mode = Settings["mode"];

const MODES: { id: Mode; label: string; says: string }[] = [
  { id: "smart", label: "Smart", says: "The site picks the styles for each visitor, by the rules below. Nothing to keep up." },
  { id: "pick", label: "Hand-picked", says: "Exactly the styles you choose, in your order, for everyone." },
  { id: "mix", label: "Pinned + smart", says: "Your styles lead the row; smart picks fill the rest of it." },
];

function Rule({ label, says, checked, onChange }: { label: string; says: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[13px] font-semibold">{label}</p>
        <p className="text-[12px] text-ink/55">{says}</p>
      </div>
      <Toggle label={label} checked={checked} onChange={onChange} />
    </div>
  );
}

/**
 * Pages → Home → New & Now: how the section fills itself (smart, hand-picked, or pinned styles topped up with smart
 * picks), the smart rules, the navbar link, and the styles it shows now, each smart pick with the reasons it was picked.
 */
export function NewNowPanel({
  value,
  onChange,
  sectionHidden,
  pinned,
  smart,
  why,
  candidates,
  onPinned,
  head,
  onOpen,
  onCreate,
}: {
  value: Settings;
  onChange: (v: Settings) => void;
  sectionHidden: boolean;
  /** The admin's chosen styles (merch.arrivals) that show, and the smart picks after them, as the page shows them. */
  pinned: Item[];
  smart: Item[];
  why: Record<string, string[]>;
  candidates: Item[];
  onPinned: (ids: string[]) => void;
  head: ReactNode;
  onOpen: (id: string) => void;
  onCreate: () => void;
}) {
  const set = (patch: Partial<Settings>) => onChange({ ...value, ...patch });
  const mode = MODES.find((m) => m.id === value.mode)!;
  const usesRules = value.mode !== "pick" || !pinned.length;

  return (
    <>
      <section aria-label="Smart control" className="mt-4 grid gap-4 rounded-2xl bg-white/60 p-3">
        <div className="grid gap-2">
          <h3 className="text-[13px] font-semibold">How it fills</h3>
          <Segmented label="How New & Now fills" value={value.mode} options={MODES} onChange={(m) => set({ mode: m })} />
          <p className="text-[12px] text-ink/55">{mode.says}</p>
        </div>

        {usesRules && (
          <div className="grid gap-3 border-t border-ink/[0.06] pt-3">
            {value.mode !== "pick" && (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold">Styles in the row</p>
                  <p className="text-[12px] text-ink/55">
                    {NEW_NOW_MIN} to {MAX_ARRIVALS}
                    {value.mode === "mix" ? ", pinned ones included" : ""}.
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-ink/[0.06] p-1">
                  <button
                    type="button"
                    aria-label="Show one style fewer"
                    disabled={value.count <= NEW_NOW_MIN}
                    onClick={() => set({ count: value.count - 1 })}
                    className="grid size-8 place-items-center rounded-full text-[16px] font-semibold hover:bg-white disabled:opacity-30"
                  >
                    −
                  </button>
                  <output aria-live="polite" className="w-6 text-center text-[14px] font-semibold tabular-nums">
                    {value.count}
                  </output>
                  <button
                    type="button"
                    aria-label="Show one style more"
                    disabled={value.count >= MAX_ARRIVALS}
                    onClick={() => set({ count: value.count + 1 })}
                    className="grid size-8 place-items-center rounded-full text-[16px] font-semibold hover:bg-white disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>
            )}
            <Rule
              label="Follow each visitor's season"
              says="Styles that suit the visitor's season lead; ones that don't suit it are left out."
              checked={value.season}
              onChange={(v) => set({ season: v })}
            />
            <Rule label="No repeats from Hot products" says="Leave out styles already showing in Hot products." checked={value.noRepeats} onChange={(v) => set({ noRepeats: v })} />
            <p className="rounded-xl bg-ink/[0.04] px-3 py-2 text-[12px] text-ink/60">
              Smart picks favour styles marked <strong className="font-semibold">New</strong> in Products, styles you add, the built-in picks and featured styles, then
              top up from the rest of the range. Each line gets at least one place when it has a style to offer.
            </p>
          </div>
        )}

        <div className="grid gap-3 border-t border-ink/[0.06] pt-3">
          <Rule
            label="Show in the navbar"
            says="A link in the top bar and the mobile menu that jumps straight to this section."
            checked={value.nav}
            onChange={(v) => set({ nav: v })}
          />
          {value.nav && <Field label="Navbar label" value={value.navLabel} max={24} placeholder={NEW_NOW_LABEL} onChange={(v) => set({ navLabel: v })} />}
          {value.nav && sectionHidden && (
            <p className="-mt-1 rounded-xl bg-ink/[0.05] px-3 py-2 text-[12px] text-ink/60">The section is hidden, so the navbar link stays hidden too until you show it.</p>
          )}
        </div>
      </section>

      {value.mode === "smart" && (
        <SectionProducts
          title="Smart picks"
          rows={smart}
          why={why}
          head={head}
          note="What the page shows now, in its order. Mark a style New or add one, and it joins on its own."
          onOpen={onOpen}
          onCreate={onCreate}
        />
      )}
      {value.mode === "pick" && (
        <SectionProducts
          rows={pinned.length ? pinned : smart}
          why={pinned.length ? undefined : why}
          automatic={pinned.length ? null : "no style chosen yet, so the smart picks show"}
          head={head}
          list={{ max: MAX_ARRIVALS, candidates, onChange: onPinned, onAuto: () => onPinned([]) }}
          onOpen={onOpen}
          onCreate={onCreate}
        />
      )}
      {value.mode === "mix" && (
        <>
          <SectionProducts
            title="Pinned first"
            rows={pinned}
            head={head}
            note={pinned.length ? "These lead the row, in this order." : "Add styles to pin them ahead of the smart picks."}
            list={{ max: value.count, candidates, onChange: onPinned, onAuto: () => onPinned([]) }}
            onOpen={onOpen}
            onCreate={onCreate}
          />
          <SectionProducts title="Then smart picks" rows={smart} why={why} note="Filling the rest of the row, by the rules above." onOpen={onOpen} />
        </>
      )}
    </>
  );
}
