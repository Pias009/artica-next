"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useInquiry, useUI } from "@/lib/store";
import { tagEvent } from "@/lib/marketing/tags";
import { pageClock } from "@/lib/analytics/page-clock";

/*
 * The visitor log (src/lib/analytics/visits.ts): one beacon per page opened, search and opened inquiry form, and a
 * "ping" with the time a page has really been on screen (every minute, and when it's put away or left). Nothing is
 * stored in the browser (no cookie, no storage): the server makes an anonymous id that changes daily, and a page
 * view's own id lives only in the open page. Skipped for browsers that send Global Privacy Control or Do Not Track.
 */

const BEAT = 60_000;
const optedOut = () => {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.globalPrivacyControl === true || n.doNotTrack === "1";
};

function send(data: object) {
  const body = JSON.stringify(data);
  if (!navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) {
    void fetch("/api/track", {
      method: "POST",
      body,
      keepalive: true,
      headers: { "content-type": "application/json" },
    }).catch(() => {});
  }
}

/** The page on screen: its id and its clock. */
let page: { v: string; clock: ReturnType<typeof pageClock> } | null = null;
let first = true;

function ping(away = false) {
  if (!page || optedOut()) return;
  const { ms, ago } = page.clock.read(Date.now());
  send({ k: "ping", v: page.v, ms, ...(ago && { ago }), ...(away && { a: 1 }) });
}
function here() {
  if (!page || document.visibilityState !== "visible") return;
  const was = page.clock.touch(Date.now());
  if (was === "new") track("view");
  else if (was === "back") ping();
}
function gone() {
  if (page?.clock.hide(Date.now())) ping(true);
}

export function track(k: "view" | "search" | "inquiry" | "add", extra: { q?: string; n?: number; id?: string } = {}) {
  if (typeof window === "undefined" || optedOut()) return;
  // the Social team's tags, if the visitor agreed to them (lib/marketing/tags.ts)
  tagEvent(k, extra);
  const before = page?.v;
  if (k === "view") {
    const v = Date.now().toString(36) + Math.random().toString(36).slice(2, 12).padEnd(10, "0");
    page = { v, clock: pageClock(Date.now(), document.visibilityState === "visible") };
  }
  send({
    k,
    p: location.pathname + location.search,
    w: innerWidth,
    ...(k === "view" && { v: page!.v }),
    ...(before && { pv: before }),
    ...(first && k === "view" && { r: document.referrer }),
    ...extra,
  });
  if (k === "view") first = false;
}

export function Track() {
  const path = usePathname();
  const params = useSearchParams();
  // a page is logged when it's opened, not when a filter rewrites its address
  useEffect(() => {
    track("view");
    return () => ping();
  }, [path]);

  // the catalog's search: logged once the words settle, not letter by letter, and once however the filters change
  const q = path === "/catalog" ? (params.get("q") ?? "").trim().toLowerCase() : "";
  useEffect(() => {
    if (!q) return;
    const id = setTimeout(() => track("search", { q }), 1200);
    return () => clearTimeout(id);
  }, [q]);

  // time on the page
  useEffect(() => {
    const seen = () => (document.visibilityState === "visible" ? here() : gone());
    const beat = setInterval(() => page?.clock.counting() && ping(), BEAT);
    const signs = ["pointerdown", "pointermove", "keydown", "scroll"] as const;
    for (const s of signs) addEventListener(s, here, { passive: true, capture: true });
    document.addEventListener("visibilitychange", seen);
    addEventListener("pagehide", gone);
    return () => {
      clearInterval(beat);
      for (const s of signs) removeEventListener(s, here, { capture: true });
      document.removeEventListener("visibilitychange", seen);
      removeEventListener("pagehide", gone);
    };
  }, []);

  // an opened inquiry form: the funnel's "started an inquiry" step
  const open = useUI((s) => s.drawerOpen);
  const was = useRef(open);
  useEffect(() => {
    if (open && !was.current) track("inquiry");
    was.current = open;
  }, [open]);

  // a style put on the inquiry list (from a card, its page, Kai or the planner): the step between looking and asking
  useEffect(
    () =>
      useInquiry.subscribe((s, prev) => {
        // the saved list loading from storage isn't the buyer adding anything
        if (!useInquiry.persist.hasHydrated()) return;
        for (const l of s.lines) if (!prev.lines.some((p) => p.id === l.id)) track("add", { id: l.id });
      }),
    [],
  );
  return null;
}
