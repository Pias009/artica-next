"use client";

import clsx from "clsx";
import { useState } from "react";
import { Field, Toggle } from "../../ui";
import { SAFE_LINK } from "@/lib/site-words";

type F = { key: string; label: string; text: string; value: string; kind: string };

const changed = (f: F) => !!f.value.trim() && f.value.trim() !== f.text;
/** A menu link's words, address and switch go by one name ("desk", "link-desk", "show-desk"): boxed together. */
const nameOf = (f: F) => f.key.split(".")[1].replace(/^(link|show)-/, "");
/** Inside a box the link's name is said once: "Link 1: opens" is just "Opens". */
const short = (f: F, first: F) => {
  const rest = f.label.startsWith(`${first.label}: `) ? f.label.slice(first.label.length + 2) : f.label;
  return rest[0].toUpperCase() + rest.slice(1);
};

/** The words, links and switches of a part around the pages (the header, the footer, dialogs; lib/site-words.ts). */
export function PartWords({ fields, onChange }: { fields: F[]; onChange: (key: string, value: string) => void }) {
  const [query, setQuery] = useState("");
  const all = fields.filter((f) => f.kind !== "image" && f.kind !== "style");
  const groups: F[][] = [];
  for (const f of all) {
    const last = groups.at(-1);
    if (last && nameOf(last[0]) === nameOf(f)) last.push(f);
    else groups.push([f]);
  }
  const q = query.trim().toLowerCase();
  const shown = q ? groups.filter((g) => g.some((f) => `${f.label} ${f.value}`.toLowerCase().includes(q))) : groups;
  return (
    <div className="mt-4 rounded-2xl bg-white/60 p-3">
      <p className="flex items-center justify-between text-[13px] font-semibold">
        Words and links
        <span className="font-medium text-ink/50 tabular-nums">
          {all.filter(changed).length}/{all.length} changed
        </span>
      </p>
      {groups.length > 8 && (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Find a word or link"
          placeholder="Find a word or link"
          className="mt-3 min-h-10 w-full rounded-full bg-white px-4 text-[14px] ring-1 ring-ink/10 outline-none placeholder:text-ink/40 focus:ring-2 focus:ring-ink"
        />
      )}
      <div className="mt-3 grid gap-3">
        {shown.map((g) => {
          const off = g.some((f) => f.kind === "switch" && f.value === "off");
          return (
            <div key={g[0].key} className={clsx(g.length > 1 && "grid gap-3 rounded-2xl bg-white/70 p-3 ring-1 ring-ink/[0.06]")}>
              {g.map((f, i) =>
                f.kind === "switch" ? (
                  <div key={f.key} className="flex min-h-9 items-center justify-between gap-3 text-[13px] font-medium">
                    <span className={clsx(off && "text-ink/50")}>{i ? short(f, g[0]) : f.label}</span>
                    <Toggle label={f.label} checked={f.value !== "off"} onChange={(v) => onChange(f.key, v ? "on" : "off")} />
                  </div>
                ) : (
                  <div key={f.key}>
                    <Field
                      label={i ? short(f, g[0]) : f.label}
                      value={f.value}
                      max={f.kind === "link" ? 300 : Math.min(600, Math.max(60, Math.ceil(f.text.length * 2.2)))}
                      multiline={f.kind === "text" && f.text.length > 48}
                      placeholder={f.text || (f.kind === "link" ? "/page or https://…" : "Write it")}
                      onChange={(v) => onChange(f.key, v)}
                    />
                    {f.kind === "link" && !SAFE_LINK.test(f.value.trim()) && (
                      <p role="alert" className="mt-1 text-[12px] font-medium text-danger">
                        Start with / for a page here, or https://, mailto: or tel:
                      </p>
                    )}
                  </div>
                ),
              )}
            </div>
          );
        })}
        {!shown.length && <p className="text-[13px] text-ink/55">Nothing here matches.</p>}
        <p className="text-[12px] text-ink/50">
          Each box holds what the site shows now. Clear one to go back to the site&apos;s own words. Words in {"{braces}"} fill themselves in.
        </p>
      </div>
    </div>
  );
}
