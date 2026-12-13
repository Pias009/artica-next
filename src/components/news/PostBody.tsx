import Image from "next/image";
import { Fragment } from "react";
import { parseBody, parseInline } from "@/lib/news/model";

/* A post's text, from the simple format in lib/news/model.ts. No hooks: the article page and the admin preview both use it. */

function Line({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((s, i) =>
        s.t === "b" ? (
          <strong key={i} className="font-semibold text-ink">
            {s.v}
          </strong>
        ) : s.t === "i" ? (
          <em key={i}>{s.v}</em>
        ) : s.t === "a" ? (
          <a
            key={i}
            href={s.href}
            {...(/^https?:/i.test(s.href) && { target: "_blank", rel: "noopener noreferrer" })}
            className="font-medium text-ink underline decoration-ink/30 underline-offset-[3px] transition-colors hover:decoration-ink"
          >
            {s.v}
          </a>
        ) : (
          <Fragment key={i}>{s.v}</Fragment>
        ),
      )}
    </>
  );
}

export function PostBody({ body, className }: { body: string; className?: string }) {
  return (
    <div className={className ?? "grid gap-5 text-[17px] leading-[1.7] text-ink-2"}>
      {parseBody(body).map((b, i) => {
        switch (b.type) {
          case "h2":
            return (
              <h2 key={i} className="mt-6 font-headline text-[clamp(22px,2.4vw,28px)] leading-tight font-semibold tracking-[-0.01em] text-ink">
                <Line text={b.text} />
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mt-3 text-[19px] leading-snug font-semibold text-ink">
                <Line text={b.text} />
              </h3>
            );
          case "img":
            return (
              <figure key={i} className="my-3">
                <Image
                  src={b.src}
                  alt={b.alt}
                  width={1600}
                  height={1200}
                  sizes="(min-width: 760px) 680px, 100vw"
                  className="h-auto w-full rounded-card bg-tile"
                />
                {b.alt && <figcaption className="mt-2.5 text-[14px] leading-snug text-muted">{b.alt}</figcaption>}
              </figure>
            );
          case "quote":
            return (
              <blockquote key={i} className="border-l-2 border-brand pl-5 text-[19px] leading-relaxed text-ink italic">
                <Line text={b.text} />
              </blockquote>
            );
          case "ul":
          case "ol": {
            const List = b.type;
            return (
              <List key={i} className={`grid gap-2 pl-6 ${b.type === "ul" ? "list-disc" : "list-decimal"} marker:text-muted`}>
                {b.items.map((item, j) => (
                  <li key={j} className="pl-1">
                    <Line text={item} />
                  </li>
                ))}
              </List>
            );
          }
          default:
            return (
              <p key={i}>
                <Line text={b.text} />
              </p>
            );
        }
      })}
    </div>
  );
}
