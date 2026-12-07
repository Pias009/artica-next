"use client";

import type { ReactNode } from "react";
import { AdminIcon, Card, CardHead, Field, Segmented } from "../../ui";
import { SectionProducts } from "./SectionParts";
import type { Item } from "@/lib/admin/product-draft";
import type { NewNowPage } from "@/lib/content/model";
import { NEW_NOW_PAGE_BUILT, NEW_NOW_PAGE_MAX, NEW_NOW_PATH, type NewNowSource } from "@/lib/merch";

/** The page's settings as the panel edits them: every word box filled with what the page shows now. */
export type PageDraft = Required<NewNowPage>;

/** The saved settings with each empty word box filled with the page's own words, ready to edit. */
export const pageDraftOf = (o: PageDraft): PageDraft => ({
  ...o,
  h1: o.h1 || NEW_NOW_PAGE_BUILT.h1,
  text: o.text || NEW_NOW_PAGE_BUILT.text,
  title: o.title || NEW_NOW_PAGE_BUILT.title,
  description: o.description || NEW_NOW_PAGE_BUILT.description,
});

const SOURCES: { id: NewNowSource; label: string; says: string }[] = [
  { id: "section", label: "Home section", says: "The same styles as New & Now on the home page, in its order. Change them in Home → New & Now." },
  { id: "new", label: "Every new style", says: "Every style marked New, added in the panel or one of the built-in picks, with no limit. It keeps itself up to date." },
  { id: "pick", label: "Hand-picked", says: `Exactly the styles you choose, in your order, up to ${NEW_NOW_PAGE_MAX}.` },
];

/**
 * Pages → New & Now page (/catalog?new=1, where the navbar link and "Shop all new" go): its search listing, the styles it
 * lists (the home section's, every new style, or a hand-picked list) and the words at its top. Everything starts with
 * what the page shows now.
 */
export function NewNowPageMain({
  value,
  onChange,
  rows,
  why,
  fallback,
  candidates,
  head,
  onOpen,
  onCreate,
  onHomeSection,
}: {
  value: PageDraft;
  onChange: (patch: Partial<PageDraft>) => void;
  /** What the page lists now, with this draft, and why each new style is there (source "new"). */
  rows: Item[];
  why: Record<string, string[]>;
  /** The source picked names no live style, so the home section's styles show instead. */
  fallback: boolean;
  candidates: Item[];
  head: ReactNode;
  onOpen: (id: string) => void;
  onCreate: () => void;
  onHomeSection: () => void;
}) {
  const source = SOURCES.find((s) => s.id === value.source)!;
  return (
    <>
      <Card i={1}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[12.5px] text-ink/50">Shop</p>
            <h2 className="mt-0.5 text-[24px] font-light tracking-[-0.01em]">New &amp; Now page</h2>
            <a href={NEW_NOW_PATH} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-8 items-center gap-1.5 text-[13px] font-semibold text-ink/60 hover:text-ink">
              {NEW_NOW_PATH} <AdminIcon name="up" className="size-3.5 rotate-45" />
            </a>
          </div>
          <span className="rounded-full bg-white/70 px-4 py-2 text-[13px] font-semibold">{rows.length} styles on the page</span>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Search title" value={value.title} max={70} placeholder={NEW_NOW_PAGE_BUILT.title} onChange={(v) => onChange({ title: v })} />
          <Field label="Search description" value={value.description} max={170} multiline placeholder={NEW_NOW_PAGE_BUILT.description} onChange={(v) => onChange({ description: v })} />
        </div>
        <p className="mt-3 text-[12.5px] text-ink/50">These are the page&apos;s title and description now. Clear a box to go back to the page&apos;s own.</p>
      </Card>

      <Card i={2}>
        <CardHead title="Styles on the page" sub="Which styles the page lists, and in what order" />
        <div className="mt-4 grid gap-2">
          <Segmented label="Which styles the New & Now page lists" value={value.source} options={SOURCES} onChange={(s) => onChange({ source: s })} />
          <p className="text-[12px] text-ink/55">{source.says}</p>
          {value.source === "section" && (
            <button type="button" onClick={onHomeSection} className="justify-self-start text-[12.5px] font-semibold text-ink underline">
              Open Home → New &amp; Now
            </button>
          )}
          {fallback && (
            <p className="rounded-xl bg-ink/[0.05] px-3 py-2 text-[12px] text-ink/60">
              {value.source === "pick" ? "No style chosen yet" : "No style counts as new right now"}, so the page shows the home section&apos;s styles until there is one.
            </p>
          )}
        </div>
        <SectionProducts
          title={value.source === "pick" && !fallback ? "Chosen styles" : "Showing now"}
          rows={rows}
          why={value.source === "new" ? why : undefined}
          head={head}
          note={
            value.source === "pick"
              ? undefined
              : value.source === "new"
                ? "What the page lists now, newest first. Mark a style New in Products, or add one, and it joins on its own."
                : "What the page lists now: the home section's styles."
          }
          list={
            value.source === "pick"
              ? { max: NEW_NOW_PAGE_MAX, candidates, onChange: (ids) => onChange({ ids }), onAuto: () => onChange({ ids: [] }) }
              : undefined
          }
          onOpen={onOpen}
          onCreate={onCreate}
        />
        {value.source !== "pick" && (
          <button
            type="button"
            onClick={() => onChange({ source: "pick", ids: rows.map((p) => p.id).slice(0, NEW_NOW_PAGE_MAX) })}
            className="mt-3 min-h-9 rounded-full bg-white/80 px-4 text-[12.5px] font-semibold ring-1 ring-ink/10 hover:bg-white"
          >
            Start a hand-picked list from these
          </button>
        )}
      </Card>
    </>
  );
}

/** The words at the top of the New & Now page: its headline and the line under it. */
export function NewNowPageWords({ value, onChange, navOn, navLabel }: { value: PageDraft; onChange: (patch: Partial<PageDraft>) => void; navOn: boolean; navLabel: string }) {
  return (
    <>
      <CardHead
        title="Page intro"
        sub="The opening of the New & Now page"
        right={
          <a href={NEW_NOW_PATH} target="_blank" rel="noreferrer" className="flex min-h-9 flex-none items-center gap-1.5 rounded-full bg-ink px-3.5 text-[12.5px] font-semibold text-white hover:bg-ink/85">
            See it on the page <AdminIcon name="up" className="size-3.5 rotate-45" />
          </a>
        }
      />
      <div className="mt-4 grid gap-4">
        <Field label="Headline" value={value.h1} max={90} multiline placeholder={NEW_NOW_PAGE_BUILT.h1} onChange={(v) => onChange({ h1: v })} />
        <Field label="Supporting line" value={value.text} max={300} multiline placeholder={NEW_NOW_PAGE_BUILT.text} onChange={(v) => onChange({ text: v })} />
        <p className="-mt-2 text-[12px] text-ink/50">This is what the page shows now. Clear a box to go back to the page&apos;s own words.</p>
      </div>
      <p className="mt-4 rounded-xl bg-ink/[0.04] px-3 py-2 text-[12px] text-ink/60">
        {navOn ? (
          <>
            The navbar link <strong className="font-semibold">{navLabel}</strong> opens this page.
          </>
        ) : (
          "The navbar link to this page is off."
        )}{" "}
        Its words and whether it shows are set in Home → New &amp; Now.
      </p>
    </>
  );
}
