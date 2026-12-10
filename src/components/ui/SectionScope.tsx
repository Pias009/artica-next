"use client";

import { createContext, useContext, type ReactNode } from "react";
import { pageHidden } from "@/lib/content/live";

/**
 * Which section a heading, a piece of text or a photo belongs to, and on which page (the home page unless `path` says
 * otherwise), so SectionHead, SectionText, Txt and SectionData show the admin's own words and photos for it and mark
 * themselves for the panel (Pages) under "<section>.<key>".
 */
const Scope = createContext<string | null>(null);
const Path = createContext("/");
const Quiet = createContext(false);

/** `quiet`: shows the admin's words without marking them for the panel (another page's words, shown here too). */
export function SectionScope({ id, path = "/", quiet = false, children }: { id: string; path?: string; quiet?: boolean; children: ReactNode }) {
  // on a page other than home, a section the admin hid stays in the markup (the panel reads its words from there), unseen
  const hidden = !quiet && path !== "/" && id !== "intro" && pageHidden(path, id);
  return (
    <Path value={path}>
      <Quiet value={quiet}>
        <Scope value={id}>{hidden ? <div hidden>{children}</div> : children}</Scope>
      </Quiet>
    </Path>
  );
}

export const useSectionScope = () => useContext(Scope);
export const useQuietScope = () => useContext(Quiet);
/** The page the section's edits are saved under ("/" for the home page and the footer). */
export const useScopePath = () => useContext(Path);
