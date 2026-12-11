"use client";

import Link from "@/components/admin/AdminLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Presence as Active } from "@/lib/admin/team";

/** Fired with the admins active now each time a super admin's heartbeat is answered (the Team page listens). */
export const PRESENCE = "admin-presence";

const EVERY = 45_000;
/** No pointer or key for this long: the tab is still open, but nobody's using it. */
const AWAY = 5 * 60_000;

/**
 * The panel's heartbeat (api/admin/presence): tells the server this admin is here while the tab is in front and in
 * use. For a super admin it also shows how many are active now, linking to Team. If this admin's role changes, the
 * panel reloads with the new one; if they're signed out or blocked, it says so (and leaves what's on screen, so
 * unsaved work can be copied out).
 */
export function Presence({ className }: { className?: string }) {
  // whatever address the panel is served from, the section is what follows its first part
  const path = usePathname().replace(/^\/[^/]+/, "/admin");
  const [active, setActive] = useState<Active[] | null>(null);
  const [out, setOut] = useState(false);
  const used = useRef(0);
  const access = useRef<string | null>(null);

  useEffect(() => {
    used.current = Date.now();
    const touch = () => {
      used.current = Date.now();
    };
    const opts = { passive: true, capture: true } as const;
    const kinds = ["pointerdown", "pointermove", "keydown", "scroll"] as const;
    kinds.forEach((k) => window.addEventListener(k, touch, opts));
    return () => kinds.forEach((k) => window.removeEventListener(k, touch, opts));
  }, []);

  useEffect(() => {
    if (out) return;
    let gone = false;
    const beat = async () => {
      if (document.hidden) return;
      const res = await fetch("/api/admin/presence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, busy: Date.now() - used.current < AWAY }),
      }).catch(() => null);
      if (gone || !res) return;
      if (res.status === 401) return setOut(true);
      if (!res.ok) return;
      const r = (await res.json().catch(() => null)) as { access: string; active: Active[] | null } | null;
      if (gone || !r) return;
      if (access.current !== null && access.current !== r.access) return window.location.reload();
      access.current = r.access;
      setActive(r.active);
      if (r.active) window.dispatchEvent(new CustomEvent(PRESENCE, { detail: r.active }));
    };
    beat();
    const t = window.setInterval(beat, EVERY);
    const back = () => !document.hidden && beat();
    document.addEventListener("visibilitychange", back);
    return () => {
      gone = true;
      window.clearInterval(t);
      document.removeEventListener("visibilitychange", back);
    };
  }, [path, out]);

  if (out)
    return (
      <p role="alert" className="fixed top-3 left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-danger px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-lg">
        You&apos;ve been signed out.{" "}
        <a href="/admin/login" className="underline">
          Sign in again
        </a>
      </p>
    );
  if (!active?.length) return null;
  return (
    <Link
      href="/admin/team"
      prefetch={false}
      title={active.map((a) => a.name).join(", ")}
      className={className ?? "flex min-h-11 items-center gap-2 rounded-full bg-white/70 px-4 text-[13.5px] font-medium ring-1 ring-white transition-colors hover:bg-white"}
    >
      <span aria-hidden="true" className="size-2 rounded-full bg-[#2f8f5b] ring-4 ring-[#2f8f5b]/20" />
      {active.length} active
    </Link>
  );
}
