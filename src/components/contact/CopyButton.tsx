"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../Icon";

/** Copies a contact detail, for buyers whose browser has no mail or phone app behind the link. */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(`${label}:`, text);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={label}
        title={label}
        className={clsx("grid size-11 flex-none place-items-center rounded-full transition-colors duration-200 hover:bg-tile", copied ? "text-brand" : "text-ink-2 hover:text-ink")}
      >
        <Icon name={copied ? "check" : "copy"} />
      </button>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}
