"use client";

import clsx from "clsx";
import Link from "@/components/admin/AdminLink";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  // the address bar shows the panel's private address in place of /admin (lib/admin/door.ts)
  const path = usePathname().replace(/^\/[^/]+/, "/admin");
  // one inquiry (/admin/inquiries/CL-…) counts as Inquiries
  const active = href === "/admin" ? path === "/admin" : path.startsWith(href.replace("/all", ""));
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={clsx("rounded-full px-3 py-1.5 text-[13.5px] font-semibold", active ? "bg-ink text-white" : "text-ink-2 hover:bg-chip hover:text-ink")}
    >
      {children}
    </Link>
  );
}
