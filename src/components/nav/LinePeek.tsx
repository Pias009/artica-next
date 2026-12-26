"use client";

import { categoryHref } from "@/lib/category-links";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "../Icon";
import { categoryOf, groupOf, inLine, LEAD, LINE_LABEL, MOQ_PAIRS, PACK, stylesIn, type ProductLine } from "@/lib/products";
import { fill, PEEK, words } from "@/lib/site-words";
import { useUI } from "@/lib/store";
import { Thumb } from "@/components/Thumb";

/** Columns the samples tile spans (2 cols, 4 from lg) after 0–3 category tiles, so the row is always full. */
const PROMO_SPAN = ["col-span-2 lg:col-span-4", "lg:col-span-3", "col-span-2", ""];
/** A line with this many categories gets two rows of photo tiles (7 + the samples tile), so the panel stays balanced. */
const TWO_ROWS = 7;

/** Mega-menu preview of one line: its terms, its categories, and the biggest ones to open straight away. */
export function LinePeek({ line }: { line: ProductLine }) {
  const openQuickView = useUI((s) => s.openQuickView);
  const shoes = inLine(line);
  const label = LINE_LABEL[line];
  const w = words(PEEK);
  // Biggest categories first: those are the ones worth a photo.
  const cats = stylesIn(line)
    .map((p) => ({ p, name: categoryOf(p), n: groupOf(p).length }))
    .sort((a, b) => b.n - a.n);
  const two = cats.length >= TWO_ROWS;
  const tiles = cats.slice(0, two ? TWO_ROWS : 3);
  const ratio = two ? "aspect-[5/4]" : "aspect-square";

  return (
    <div className="grid gap-8 p-6 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] lg:p-7">
      <div className="flex flex-col">
        <p className="text-[13px] font-semibold tracking-[0.08em] text-brand uppercase">{fill(w.eyebrow, { line: label })}</p>
        <p className="mt-2 text-[34px] leading-none font-semibold tracking-[-0.035em] tabular-nums">
          {shoes.length} <span className="text-ink-2">{shoes.length === 1 ? w.style : w.styles}</span>
        </p>
        {cats.length > 1 && <p className="mt-1.5 text-[13px] font-medium text-brand">{fill(w.categories, { n: cats.length })}</p>}
        <p className="mt-2 text-[14px] text-muted">
          {fill(w.terms, { sizes: shoes[0]?.sizes ?? "", pack: PACK, moq: MOQ_PAIRS })}
        </p>

        {cats.length > 1 && (
          <>
            <p className="mt-6 flex items-baseline justify-between text-[13px] font-semibold text-ink-2">
              {w.shop}
              <span className="text-[12px] font-medium text-muted tabular-nums">{cats.length}</span>
            </p>
            {/* a long category list scrolls inside its own box instead of stretching the panel */}
            <div className="mt-2 overflow-hidden rounded-card bg-tile ring-1 ring-line">
              <ul className="scrollbar-soft mask-fade-bottom flex max-h-[196px] flex-wrap content-start gap-1.5 overflow-y-auto overscroll-contain p-2.5 pr-2 pb-7">
              {cats.map((c) => (
                <li key={c.name}>
                  <Link
                    href={categoryHref(line, c.name)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium text-ink-2 shadow-[0_1px_2px_rgb(18_20_22/.06)] transition-colors hover:bg-ink hover:text-white"
                  >
                    {c.name}
                    <span className="text-[12px] tabular-nums opacity-60">{c.n}</span>
                  </Link>
                </li>
              ))}
              </ul>
            </div>
          </>
        )}

        <div className="mt-auto pt-7">
          <Link href={`/catalog?line=${line}`} className="btn btn-dark group/v h-11! px-5! text-[14px]!">
            {fill(w.all, { line: label.toLowerCase() })}
            <Icon name="arrow" className="size-4 transition-transform duration-300 ease-soft group-hover/v:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <ul className="grid grid-cols-2 content-start gap-3 lg:grid-cols-4">
        {tiles.map(({ p, name, n }, i) => (
          <li key={p.id} className="animate-rise-in" style={{ animationDelay: `${60 + i * 50}ms` }}>
            <button type="button" onClick={() => openQuickView(p.id)} aria-haspopup="dialog" className="group flex h-full w-full flex-col text-left">
              <span className={clsx("relative block overflow-hidden rounded-card bg-tile", ratio)}>
                <span className="absolute inset-[13%_9%] transition-transform duration-500 ease-soft group-hover:scale-[1.07] group-hover:-rotate-2">
                  <Image src={p.outer.src} alt="" fill sizes="(min-width: 1184px) 240px, 45vw" className="object-contain drop-shadow-boot" />
                </span>
                {n > 1 && (
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink-2 tabular-nums shadow-soft">
                    {n} {w.styles}
                  </span>
                )}
                <span className="absolute inset-x-2.5 bottom-2.5 flex translate-y-2 items-center justify-center gap-1.5 rounded-full bg-ink py-2 text-[12px] font-semibold text-white opacity-0 transition-[opacity,translate] duration-300 ease-soft group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <Icon name="zoom" className="size-3.5" /> {w.quick}
                </span>
              </span>
              <span className="mt-2.5 block text-[15px] font-semibold">{n > 1 ? name : p.name}</span>
              <span className="block truncate text-[13px] text-muted">{n > 1 ? fill(w.more, { name: p.name, n: n - 1 }) : p.type}</span>
            </button>
          </li>
        ))}

        {/* one wholesale nudge, stretching over whatever slots a small line leaves empty */}
        <li className={clsx("animate-rise-in [animation-delay:210ms]", PROMO_SPAN[Math.min(3, tiles.length)])}>
          <Link
            href={w["link-promo"]}
            className={clsx(
              "group relative flex flex-col justify-between overflow-hidden rounded-card bg-brand p-4 text-white transition-colors hover:bg-brand-deep",
              cats.length < 3 ? "h-full min-h-[180px]" : ratio,
            )}
          >
            <span aria-hidden className="absolute -top-10 -right-10 size-36 rounded-full bg-white/10 transition-transform duration-700 ease-soft group-hover:scale-125" />
            <span aria-hidden className="absolute -right-4 -bottom-16 size-40 rounded-full bg-white/5" />
            {cats.length < 3 && shoes[0] && (
              <span aria-hidden className="absolute top-[10%] right-[6%] bottom-[10%] w-[46%] -rotate-6 transition-transform duration-700 ease-soft group-hover:-rotate-3 group-hover:scale-105 max-lg:hidden">
                <Thumb src={shoes[0].outer.src} alt="" px={280} className="object-contain drop-shadow-hero" />
              </span>
            )}
            <Icon name="sample" className="relative size-6" />
            <span className="relative">
              <span className="block text-[19px] leading-tight font-semibold tracking-[-0.02em]">{fill(w.promo, { days: LEAD.samples.replace("d", " days") })}</span>
              <span className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-white/80">
                {fill(w["promo-sub"], { line: label.toLowerCase() })}
                <Icon name="arrow" className="size-3.5 transition-transform duration-300 ease-soft group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
