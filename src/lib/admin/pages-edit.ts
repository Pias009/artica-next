/*
 * The Pages view's data, both ways: the site's pages with the saved edits applied (toPages), and what to save from
 * them (toEdits). Pure, so it's tested (tests/pages-edit.test.mjs): a mistake here loses the admin's words.
 */

import type { PanelData } from "./panel";
import type { Block } from "./page-blocks";
import { PAGE_PARTS, SITE_GROUPS, SITE_PART_IDS } from "./site-parts";
import type { PageEdit } from "../content/model";
import { FOOTER_BLOCK, homeOrder, shownByDefault } from "../home-sections";
import type { Part } from "../site-words";

type PagesData = Pick<PanelData, "pages" | "homeSections"> & { content: Pick<PanelData["content"], "pages"> };
/** The group the parts around the pages are listed in. */
export const WHOLE_SITE = "Whole site";

export type Section = {
  id: string;
  label: string;
  kind: string;
  copy: boolean;
  visible: boolean;
  title: string;
  sub: string;
  /** The words as built, shown as the placeholder (other pages; the home page's live in the sections themselves). */
  builtTitle?: string;
  /** null: this heading has no supporting line to rewrite. */
  builtSub?: string | null;
  hideable: boolean;
  movable: boolean;
  /** Home sections whose words follow the season: edited in Seasons. */
  seasonal?: boolean;
  /**
   * Every other piece of the section: its words, photos (kind "image") and the styles it names (kind "style"), each
   * with its label, what shows as built, and the admin's value ("" keeps what's built).
   */
  fields: { key: string; label: string; text: string; value: string; kind: "text" | "image" | "style" | "link" | "switch" }[];
  /** The styles the section shows on the page now (ids), for sections that show styles. */
  products?: string[];
  /** A part around the pages (lib/site-words.ts, or the footer's form): kept with the home page's edits, wherever it's listed. */
  shared?: boolean;
  /** Where to see it, when it isn't a heading on the page; "" when there's nowhere public. */
  at?: string;
  note?: string;
};
export type AdminPage = {
  path: string;
  name: string;
  summary: string;
  group: string;
  views: number;
  published: boolean;
  title: string;
  description: string;
  sections: Section[];
  /** The page couldn't be read for its headings just now. */
  unread: boolean;
  /** Not a page: a group of the parts around the pages (Whole site). Its `at` is a page that shows them. */
  at?: string;
};

/** Words compared as the page shows them: spacing and line breaks don't count as a change. */
const norm = (t: string) => t.replace(/\s+/g, " ").trim();
/** What to save for a box: its words if they differ from the site's own, else nothing (the site keeps its own). */
const own = (value: string, built: string | null | undefined) => (norm(value) && norm(value) !== norm(built ?? "") ? value.trim() : "");
/** Whether a field was changed from what's built: a text box against its words, a photo or style when chosen. */
export const isChanged = (f: { kind: string; value: string; text: string }) => (f.kind === "image" || f.kind === "style" ? !!f.value.trim() : !!own(f.value, f.text));

/** A field with its value: text boxes start with the words showing now; photos and styles empty ("as built"). */
const withValue = (f: Block["fields"][number], saved?: string) => ({ ...f, kind: f.kind ?? "text", value: saved ?? (f.kind === "text" || !f.kind ? f.text : "") });

/**
 * The site's pages with the saved edits applied: the home page's sections (shown, hidden, ordered, rewritten), and on
 * every other page its intro and section headings, read from the page itself (rewritten, sections shown or hidden).
 */
export function toPages(d: PagesData, blocks: Record<string, Block[] | null>): AdminPage[] {
  const shared = d.content.pages["/"] ?? {};
  const pages = d.pages.map((p): AdminPage => {
    const e = d.content.pages[p.path] ?? {};
    const sections =
      p.path === "/"
        ? [
            ...homeOrder(e.sections).map(({ id, visible }) => {
            const meta = d.homeSections.find((h) => h.id === id)!;
            const copy = e.sections?.find((x) => x.id === id);
            // the words as built, read from the home page itself
            const built = blocks["/"]?.find((b) => b.id === id);
            return {
              id,
              label: meta.label,
              kind: meta.kind,
              copy: meta.copy,
              seasonal: "seasonal" in meta,
              visible,
              // the boxes hold the words showing now (the admin's, else the section's own), ready to edit
              title: copy?.title ?? built?.title ?? "",
              sub: copy?.sub ?? built?.sub ?? "",
              builtTitle: built?.title,
              builtSub: built ? (built.sub ?? "") : undefined,
              fields: (built?.fields ?? []).map((f) => withValue(f, e.copy?.[f.key])),
              products: built?.products,
              hideable: true,
              movable: true,
            } as Section;
            }),
            ...(PAGE_PARTS[p.path] ?? []).map((x) => partOf(x, shared)),
          ]
        : [
            ...(blocks[p.path] ?? []).filter((b) => b.id !== FOOTER_BLOCK.id).map((b): Section => ({
            id: b.id,
            label: b.label,
            kind: b.kind,
            // a section with no heading (a photo band) has no headline to rewrite, only its fields
            copy: !!b.title,
            visible: !e.hidden?.includes(b.id),
            title: e.copy?.[`${b.id}.title`] ?? b.title,
            sub: e.copy?.[`${b.id}.sub`] ?? b.sub ?? "",
            builtTitle: b.title,
            builtSub: b.sub,
            fields: b.fields.map((f) => withValue(f, e.copy?.[f.key])),
            hideable: b.hideable,
            movable: false,
          })),
            ...(PAGE_PARTS[p.path] ?? []).map((x) => partOf(x, shared)),
          ];
    return {
      ...p,
      published: e.published !== false,
      title: e.title ?? "",
      description: e.description ?? "",
      sections,
      unread: p.path !== "/" && !blocks[p.path],
    };
  });
  // and everything around the pages: the header, the footer, what every page or product shares
  const groups = SITE_GROUPS.map(
    (g): AdminPage => ({
      path: g.path,
      at: g.at,
      name: g.name,
      summary: g.summary,
      group: WHOLE_SITE,
      views: 0,
      published: true,
      title: "",
      description: "",
      sections: [...g.parts.map((x) => partOf(x, shared)), ...(g.path === "~footer" ? footerOf(blocks["/"], shared.copy) : [])],
      unread: false,
    }),
  );
  return [...pages, ...groups];
}

/** A part around the pages, with the admin's words (stored with the home page's). */
function partOf(p: Part, saved: PageEdit): Section {
  return {
    id: p.id,
    label: p.label,
    kind: p.kind,
    copy: false,
    visible: !saved.hidden?.includes(p.id),
    title: "",
    sub: "",
    fields: Object.entries(p.words).map(([k, w]) => {
      const kind = w.kind ?? "text";
      const key = `${p.id}.${k}`;
      return { key, label: w.label, text: w.built, kind, value: saved.copy?.[key] ?? (kind === "image" || kind === "style" ? "" : w.built) };
    }),
    hideable: !!p.hideable,
    movable: false,
    shared: true,
    at: p.at,
    note: p.note,
  };
}

/** The footer's form, read from the home page: its words only (it can't be moved or hidden), kept with the home page's. */
function footerOf(blocks: Block[] | null | undefined, saved: Record<string, string> | undefined): Section[] {
  const b = blocks?.find((x) => x.id === FOOTER_BLOCK.id);
  if (!b) return [];
  const { id, label, kind } = FOOTER_BLOCK;
  return [{ id, label, kind, copy: false, visible: true, title: "", sub: "", fields: b.fields.map((f) => withValue(f, saved?.[f.key])), hideable: false, movable: false, shared: true, at: "/#footer" }];
}

/** Only what differs from the site as built is saved. */
export function toEdits(pages: AdminPage[], d: PagesData): Record<string, PageEdit> {
  const builtOrder = d.homeSections.map((h) => h.id).join();
  // the parts around the pages are kept with the home page's edits, wherever they're listed
  const shared = pages.flatMap((p) => p.sections.filter((x) => x.shared));
  return Object.fromEntries(
    pages.flatMap((p) => {
      if (p.at) return [];
      const home = p.path === "/";
      const was = d.content.pages[p.path] ?? {};
      const mine = p.sections.filter((x) => !x.shared);
      const sections = home ? [...mine, ...shared] : mine;
      const ordered = p.sections.filter((x) => x.movable);
      const changed =
        home &&
        ordered.length &&
        (ordered.map((x) => x.id).join() !== builtOrder || ordered.some((x) => x.visible !== shownByDefault(x.id) || own(x.title, x.builtTitle) || own(x.sub, x.builtSub)));
      // every field the admin wrote; home headlines and lines live with the section order instead
      const written = Object.fromEntries(
        sections.flatMap((x) => [
          ...(!home && own(x.title, x.builtTitle) ? [[`${x.id}.title`, own(x.title, x.builtTitle)]] : []),
          ...(!home && own(x.sub, x.builtSub) ? [[`${x.id}.sub`, own(x.sub, x.builtSub)]] : []),
          ...x.fields.filter(isChanged).map((f) => [f.key, f.value.trim()]),
        ]),
      );
      // what's saved for anything the panel isn't showing now (the page couldn't be read, a section that comes and goes
      // with the season) stays as it is
      const listed = new Set(sections.flatMap((x) => [...(home ? [] : [`${x.id}.title`, `${x.id}.sub`]), ...x.fields.map((f) => f.key)]));
      const known = new Set(sections.map((x) => x.id));
      const gone = (id: string) => id.startsWith("site-") && !SITE_PART_IDS.has(id);
      const copy = { ...Object.fromEntries(Object.entries(was.copy ?? {}).filter(([k]) => !listed.has(k) && !gone(k.split(".")[0]))), ...written };
      const hidden = [
        ...(was.hidden ?? []).filter((id) => !known.has(id) && !gone(id)),
        ...sections.filter((x) => !x.visible && (!home || x.shared)).map((x) => x.id),
      ];
      const e: PageEdit = {
        ...(!p.published && { published: false }),
        ...(p.title.trim() && { title: p.title.trim() }),
        ...(p.description.trim() && { description: p.description.trim() }),
        ...(Object.keys(copy).length && { copy }),
        ...(hidden.length && { hidden }),
        ...(changed && {
          sections: ordered.map((x) => ({
            id: x.id,
            visible: x.visible,
            ...(own(x.title, x.builtTitle) && { title: own(x.title, x.builtTitle) }),
            ...(own(x.sub, x.builtSub) && { sub: own(x.sub, x.builtSub) }),
          })),
        }),
      };
      return Object.keys(e).length ? [[p.path, e]] : [];
    }),
  );
}
