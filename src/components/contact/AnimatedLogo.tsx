"use client";

import Image from "next/image";
import { HEADER, words } from "@/lib/site-words";

const ARTWORK = "/images/chime-long-logo.png";
/* The artwork's four pieces, each animated on its own (globals.css, .logo-*). */
const PARTS = ["logo-cn", "logo-latin", "logo-swoosh", "logo-bloom"];

/** The logo, large: the names rise, the swoosh draws across, the flowers bloom and then sway. */
export function AnimatedLogo() {
  const t = words(HEADER);
  const src = t["img-logo"];
  // the pieces are cut to our own artwork; a logo swapped in the admin panel rises as one
  const parts = src === ARTWORK ? PARTS : ["logo-latin"];
  return (
    <div role="img" aria-label={t.logo} className="relative mx-auto aspect-[923/380] w-full max-w-[560px]">
      {parts.map((part) => (
        <Image key={part} src={src} alt="" fill priority sizes="(min-width: 1024px) 560px, 90vw" className={`object-contain ${part}`} />
      ))}
    </div>
  );
}
