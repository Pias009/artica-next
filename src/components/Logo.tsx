import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { HEADER, words } from "@/lib/site-words";

const ARTWORK = "/images/chime-long-logo.png";

/**
 * Chime Long company logo (the artwork already contains the wordmark); the admin can swap it (Pages → Header). On our
 * own artwork the flowers are a second cut of the same picture, so they can sway (globals.css, .logo-sway).
 */
export function Logo({ className }: { className?: string }) {
  const w = words(HEADER);
  const src = w["img-logo"];
  const sways = src === ARTWORK;
  return (
    <Link href="/" aria-label="Guangzhou Chime Long Trading Co., Ltd, home" className="relative flex flex-none items-center">
      <Image
        src={src}
        alt={w.logo}
        width={923}
        height={380}
        priority
        sizes="170px"
        className={clsx("h-11 w-auto sm:h-[52px]", sways && "logo-still", className)}
      />
      {sways && <Image src={src} alt="" width={923} height={380} priority sizes="170px" className={clsx("logo-sway absolute top-0 left-0 h-11 w-auto sm:h-[52px]", className)} />}
    </Link>
  );
}
