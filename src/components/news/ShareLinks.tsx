"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { BRAND_COLOR, BrandIcon, type BrandName } from "@/components/BrandIcon";

/*
 * Share a post: LinkedIn, WhatsApp, Facebook and email open their own share screens; the last button copies the link.
 * Instagram has no share address for websites, so its button copies the link and opens Instagram, ready to paste.
 * Round 44px buttons in the footer's style: the real brand marks on white, glowing in the brand's colour on hover.
 * Each has its own label for screen readers.
 */

export function ShareLinks({ url, title, className }: { url: string; title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links: { name: BrandName; label: string; href: string }[] = [
    { name: "linkedin", label: "Share on LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "instagram", label: "Copy the link and open Instagram", href: "https://www.instagram.com/" },
    { name: "whatsapp", label: "Share on WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { name: "facebook", label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "gmail", label: "Share by email", href: `mailto:?subject=${t}&body=${u}` },
  ];
  const btn = "grid size-11 place-items-center rounded-full bg-white text-ink-2 ring-1 ring-line transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_0_4px_color-mix(in_srgb,var(--brand,var(--color-brand))_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none motion-reduce:hover:translate-y-0";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <ul className={className ?? "flex flex-wrap items-center gap-2"} aria-label="Share this post">
      {links.map((l) => (
        <li key={l.name}>
          <a href={l.href} aria-label={l.label} title={l.label} style={{ ["--brand" as string]: BRAND_COLOR[l.name] }} className={btn} onClick={l.name === "instagram" ? copy : undefined} {...(l.name !== "gmail" && { target: "_blank", rel: "noopener noreferrer" })}>
            <BrandIcon name={l.name} className={l.name === "gmail" ? "size-[18px]" : "size-[22px]"} />
          </a>
        </li>
      ))}
      <li>
        <button type="button" onClick={copy} aria-label={copied ? "Link copied" : "Copy the link"} title="Copy the link" className={`${btn} ${copied ? "text-brand" : ""}`}>
          <Icon name={copied ? "check" : "link"} className="size-[18px]" />
        </button>
        <span role="status" className="sr-only">
          {copied ? "Link copied" : ""}
        </span>
      </li>
    </ul>
  );
}
