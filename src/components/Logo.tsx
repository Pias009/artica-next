import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { HEADER, words } from "@/lib/site-words";

/** Chime Long company logo (the artwork already contains the wordmark); the admin can swap it (Pages → Header). */
export function Logo({ className }: { className?: string }) {
  const w = words(HEADER);
  return (
    <Link href="/" aria-label="Guangzhou Chime Long Trading Co., Ltd, home" className="flex flex-none items-center">
      <Image
        src={w["img-logo"]}
        alt={w.logo}
        width={923}
        height={380}
        priority
        sizes="170px"
        className={clsx("h-11 w-auto sm:h-[52px]", className)}
      />
    </Link>
  );
}
