import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteActions } from "@/components/quote/QuoteActions";
import { dbReady, inquiries, type BuyerAction, type InquiryDoc } from "@/lib/leads/db";
import { quoteTokenOk } from "@/lib/leads/quote-link";
import { fill, nCases, nPairs, nStyles, QUOTE, SMALL, words } from "@/lib/site-words";
import { loadContent } from "@/lib/content/store";

// the link is the buyer's own: never indexed, and not followed from here either
export const metadata: Metadata = { title: "Your quote", robots: { index: false, follow: false } };

type Props = {
  params: Promise<{ ref: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type Quote = Pick<InquiryDoc, "ref" | "company" | "createdAt" | "lines" | "pairs" | "details" | "buyerResponses">;

const REF = /^CL-\d{4}-\d{4,}$/;
const money = (x: number) => `$${x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmt = (x: number) => x.toLocaleString("en-US");
const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Site photos and the studio's Cloudinary shots go through next/image's optimizer; anything else is shown as is. */
const optimizable = (src: string) => src.startsWith("/") || (src.startsWith("https://res.cloudinary.com/doulxmmm/image/upload/") && !src.includes("?"));

const ANSWERED: Record<BuyerAction, string> = {
  accept: "You accepted this quote",
  samples: "You asked for samples",
  question: "You asked a question",
};

/**
 * The buyer's quote page, linked from the details email (detailsEmail in lib/leads/mail.ts). The signed link
 * (lib/leads/quote-link.ts) is the only way in: a wrong or missing token is a 404, so refs can't be guessed. It shows
 * what the desk sent (styles with photos, prices, total, terms, message) and three answers that update the inquiry in
 * the admin panel (respondToQuote in app/quote-actions.ts). Until the details are sent it says the quote is coming.
 */
export default async function QuotePage({ params, searchParams }: Props) {
  await loadContent();
  const w = words(QUOTE);
  const { ref } = await params;
  const t = (await searchParams).t;
  const token = typeof t === "string" ? t : "";
  if (!REF.test(ref) || !quoteTokenOk(ref, token) || !dbReady()) notFound();

  const q = await inquiries().findOne<Quote>(
    { ref },
    { projection: { _id: 0, ref: 1, company: 1, createdAt: 1, lines: 1, pairs: 1, details: 1, buyerResponses: 1 } },
  );
  if (!q) notFound();

  // what was emailed, not a draft the desk saved afterwards (older inquiries have no copy: then the saved details)
  const d = q.details?.sentAt ? { ...q.details, ...(q.details.sent ?? {}) } : null;
  const name = q.company && !q.company.includes("@") ? q.company : null;
  const answers = [...(q.buyerResponses ?? [])].reverse();
  const accepted = answers.find((a) => a.action === "accept");

  return (
    <div className="pt-10 pb-24 md:pt-14">
      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-line pb-8">
        <div className="min-w-0">
          <p className="type-label text-brand tabular-nums">{fill(w.eyebrow, { ref: q.ref })}</p>
          <h1 className="mt-3 font-headline text-[clamp(36px,4.6vw,60px)] leading-[1.04] font-semibold tracking-[-0.02em]">
            {d ? (name ? fill(w["title-name"], { name }) : w.title) : w["wait-title"]}
          </h1>
          <p className="mt-4 max-w-[56ch] text-[17px] text-ink-2">
            {d
              ? fill(w.text, { date: day(d.sentAt!) })
              : fill(w["wait-text"], { date: day(q.createdAt) })}
          </p>
        </div>
        {accepted && (
          <p className="rounded-full bg-sage px-4 py-2 text-[14px] font-semibold text-[#1f6b45]">
            {fill(w.accepted, { date: day(accepted.at) })}
          </p>
        )}
      </header>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
        <div className="grid min-w-0 gap-10">
          {d ? <QuoteBody d={d} /> : <Preparing q={q} />}

          {answers.length > 0 && (
            <section aria-labelledby="your-answers">
              <h2 id="your-answers" className="h-sec">
                {w.messages}
              </h2>
              <ul className="mt-4 grid gap-3">
                {answers.map((a, i) => (
                  <li key={`${a.at.getTime()}-${i}`} className="rounded-card bg-tile p-4">
                    <p className="text-[14px] font-semibold">
                      {ANSWERED[a.action]} <span className="font-normal text-muted">· {day(a.at)}</span>
                    </p>
                    {a.message && <p className="mt-1.5 text-[15px] whitespace-pre-line text-ink-2 [overflow-wrap:anywhere]">{a.message}</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* the total and the answers stay in view on wide screens while the buyer reads the styles */}
        <aside className="grid gap-5 lg:sticky lg:top-28">
          {d && <Summary d={d} />}
          <section aria-labelledby="answer" className="rounded-shell bg-white p-6 ring-1 ring-line">
            <h2 id="answer" className="font-headline text-[24px] leading-tight font-semibold">
              {d ? w["ready-title"] : w["ask-title"]}
            </h2>
            <p className="mt-2 text-[15px] text-ink-2">
              {d ? w["ready-text"] : w["ask-text"]}
            </p>
            <div className="mt-5">
              <QuoteActions refId={q.ref} token={token} actions={d ? ["accept", "samples", "question"] : ["question"]} />
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

type Sent = NonNullable<InquiryDoc["details"]>;

function totals(d: Sent) {
  const priced = d.lines.filter((l) => l.price !== null);
  return {
    priced: priced.length,
    total: priced.reduce((a, l) => a + l.price! * l.pairs, 0),
    pairs: d.lines.reduce((a, l) => a + l.pairs, 0),
    cases: d.lines.reduce((a, l) => a + l.cases, 0),
  };
}

function QuoteBody({ d }: { d: Sent }) {
  const w = words(QUOTE);
  const x = totals(d);
  const terms = (
    [
      [w.lead, d.leadTime],
      [w.samples, d.samples],
      [w.payment, d.payment],
      [w.shipping, d.shipping],
    ] as const
  ).filter(([, v]) => v);

  return (
    <>
      {d.message && (
        <section aria-label="Message from the trade desk" className="rounded-shell border-l-4 border-brand bg-brand-soft p-6">
          <p className="type-label text-brand">{w.from}</p>
          <p className="mt-2 text-[16px] leading-relaxed whitespace-pre-line [overflow-wrap:anywhere]">{d.message}</p>
        </section>
      )}

      {d.lines.length > 0 && (
        <section aria-labelledby="styles">
          <h2 id="styles" className="h-sec">
            {w.styles} <span className="font-normal text-muted">· {d.lines.length}</span>
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {d.lines.map((l) => (
              <li key={l.productId} className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-2 py-5 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center sm:gap-x-6">
                <div className="relative aspect-square overflow-hidden rounded-ph bg-photo">
                  {l.image && (
                    <Image src={l.image} alt={`${l.name}, ${l.color}`} fill sizes="112px" unoptimized={!optimizable(l.image)} className="object-contain p-2" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[16px] leading-snug font-semibold">{l.name}</p>
                  <p className="mt-1 text-[14px] text-ink-2">
                    {l.color} · {fill(w.sizes, { sizes: l.sizes })}
                  </p>
                  <p className="mt-1 text-[14px] text-muted tabular-nums">
                    {nCases(l.cases)} · {nPairs(l.pairs)}
                    {l.price !== null && ` · ${fill(words(SMALL)["per-pair"], { price: money(l.price) })}`}
                  </p>
                </div>
                <p className="col-start-2 text-[17px] font-semibold tabular-nums sm:col-start-3 sm:text-right">
                  {l.price !== null ? money(l.price * l.pairs) : <span className="text-[14px] font-medium text-muted">{w.request}</span>}
                </p>
              </li>
            ))}
          </ul>
          {x.priced > 0 && (
            <div className="flex items-end justify-between gap-4 pt-5">
              <p className="text-[15px] text-ink-2">
                {x.priced === d.lines.length ? w.total : w["total-part"]} · {nPairs(x.pairs)}
                <span className="block text-[13px] text-muted">{w.currency}</span>
              </p>
              <p className="text-[28px] leading-none font-semibold tabular-nums">{money(x.total)}</p>
            </div>
          )}
        </section>
      )}

      {terms.length > 0 && (
        <section aria-labelledby="terms" className="rounded-shell bg-tile p-6">
          <h2 id="terms" className="h-sec">
            {w.terms}
          </h2>
          <dl className="mt-4 grid gap-3 text-[15px]">
            {terms.map(([k, v]) => (
              <div key={k} className="grid gap-1 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-4">
                <dt className="font-semibold">{k}</dt>
                <dd className="text-ink-2 [overflow-wrap:anywhere]">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}

function Summary({ d }: { d: Sent }) {
  const w = words(QUOTE);
  const x = totals(d);
  return (
    <section aria-label="Quote summary" className="rounded-shell bg-ink p-6 text-white">
      <p className="text-[13px] font-semibold text-white/65">{x.priced === d.lines.length ? w.total : w["total-part"]}</p>
      {x.priced > 0 ? (
        <p className="mt-2 text-[44px] leading-none font-semibold tracking-[-0.02em] tabular-nums">{money(x.total)}</p>
      ) : (
        <p className="mt-2 text-[24px] leading-tight font-semibold">{w.unpriced}</p>
      )}
      <p className="mt-2 text-[13px] text-white/65">
        {x.priced < d.lines.length && d.lines.length > 0 ? `${fill(w.part, { n: d.lines.length - x.priced })} · ` : ""}{w.currency}
      </p>
      <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-white/15 pt-4 text-[12px] text-white/65">
        {(
          [
            [w.styles, d.lines.length],
            ["Cases", x.cases],
            ["Pairs", x.pairs],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className="mt-0.5 text-[20px] font-semibold text-white tabular-nums">{fmt(v)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Preparing({ q }: { q: Quote }) {
  const w = words(QUOTE);
  return (
    <section aria-labelledby="asked" className="rounded-shell bg-studio p-[clamp(20px,4vw,32px)]">
      <h2 id="asked" className="h-sec">
        {w.next}
      </h2>
      <ol className="mt-4 grid gap-3 text-[15px] text-ink-2">
        <li>
          <span className="font-semibold text-ink">{w.n1}</span> {w["n1-text"]}
        </li>
        <li>
          <span className="font-semibold text-ink">{w.n2}</span> {w["n2-text"]}
        </li>
        <li>
          <span className="font-semibold text-ink">{w.n3}</span> {w["n3-text"]}
        </li>
      </ol>
      {q.lines.length > 0 && (
        <p className="mt-5 text-[14px] text-muted">
          {fill(w.asked, { styles: `${nStyles(q.lines.length)}${q.pairs ? `, ${nPairs(q.pairs)}` : ""}` })}
        </p>
      )}
      <Link href="/catalog" className="btn btn-line mt-6">
        {w.browse}
      </Link>
    </section>
  );
}
