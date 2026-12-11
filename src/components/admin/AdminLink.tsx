"use client";

import NextLink from "next/link";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";

/*
 * Links inside the panel. They are written as /admin/…, and go to the panel's private address when it has one
 * (lib/admin/door.ts): the address comes down from app/admin/layout.tsx, so it is never in the site's public scripts.
 */
const Door = createContext("/admin");

export function AdminDoor({ door, children }: { door: string | null; children: ReactNode }) {
  return <Door value={door ?? "/admin"}>{children}</Door>;
}

/** Turns an /admin/… path into the panel's real address, for router.push and the like; other paths stay as they are. */
export function useAdminHref() {
  const door = useContext(Door);
  return (href: string) => href.replace(/^\/admin(?=$|[/?#])/, door);
}

/** next/link, for the panel. */
export default function AdminLink({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const at = useAdminHref();
  return <NextLink href={typeof href === "string" ? at(href) : href} {...rest} />;
}
