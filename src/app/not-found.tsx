import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";
import { loadContent } from "@/lib/content/store";
import { NOT_FOUND, words } from "@/lib/site-words";

/** Unmatched addresses and notFound() on the public site. It sits outside (site)/, so it brings the site chrome itself. */
export default async function NotFound() {
  await loadContent();
  const w = words(NOT_FOUND);
  return (
    <SiteChrome>
      <div className="bg-studio grid place-items-center rounded-shell px-6 py-24 text-center">
        <p className="text-xs font-bold tracking-[.14em] text-muted uppercase">{w.code}</p>
        <h1 className="mt-2 font-headline text-[clamp(28px,4vw,44px)] leading-tight font-semibold tracking-[-0.015em]">{w.title}</h1>
        <p className="mt-2 max-w-[40ch] text-ink-2">{w.text}</p>
        <Link href={w["link-button"]} className="btn btn-dark mt-6">
          {w.button}
        </Link>
      </div>
    </SiteChrome>
  );
}
