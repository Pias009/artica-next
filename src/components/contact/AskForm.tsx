"use client";

import { startTransition, useActionState, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { requestContact, type ContactResult } from "@/app/actions";
import { isWant, WANT_IDS, WANTS, type Want } from "@/lib/contact-wants";
import { pageCopy } from "@/lib/content/live";
import { tagEvent } from "@/lib/marketing/tags";
import { Icon } from "../Icon";
import { useScopePath, useSectionScope } from "../ui/SectionScope";
import { Txt, TxtCatalog } from "../ui/Txt";
import { ASK_EVENT } from "./AskLink";
import { ASK_START, useAskProgress } from "./ask-progress";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INPUT =
  "w-full rounded-[18px] bg-white/80 px-5 text-base outline-none ring-1 ring-ink/25 transition-[box-shadow,background-color] duration-300 placeholder:text-muted focus:bg-white focus:ring-2 focus:ring-ink aria-invalid:ring-2 aria-invalid:ring-danger";

/**
 * The page's one form: tap what you need, leave an email, send. The choice writes the message hint and the button, so
 * nobody faces an empty box; only the email is required. Sent through requestContact, like "Talk to the desk".
 */
export function AskForm({ whatsapp }: { whatsapp: string }) {
  const uid = useId();
  const [state, action, pending] = useActionState<ContactResult, FormData>(requestContact, { status: "idle" });
  const [want, setWant] = useState<Want>("prices");
  const [typed, setTyped] = useState("");
  const ready = EMAIL.test(typed);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [slip, setSlip] = useState<string | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const scope = useSectionScope();
  const path = useScopePath();
  const t = (k: string, built: string) => (scope && pageCopy(path, `${scope}.${k}`)) || built;

  // the boxes keep their own text, so an answer given before this script ran (a slow phone) is kept, and read here
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const picked = card.current?.querySelector<HTMLInputElement>("input[name=want]:checked")?.value;
      if (isWant(picked)) setWant(picked);
      setTyped(emailRef.current?.value.trim() ?? "");
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // the page's other buttons ("Ask for a visit") land here with their choice made
  useEffect(() => {
    const onAsk = (e: Event) => {
      const next = (e as CustomEvent<unknown>).detail;
      if (isWant(next)) {
        setWant(next);
        const radio = card.current?.querySelector<HTMLInputElement>(`input[name=want][value=${next}]`);
        if (radio) radio.checked = true;
      }
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
      emailRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, []);

  // the roadmap beside the form walks along (Roadmap)
  const phase = state.status === "success" ? "sent" : pending ? "sending" : "filling";
  useEffect(() => useAskProgress.setState({ want, typed: typed.length, ready, phase }), [want, typed, ready, phase]);
  useEffect(() => () => useAskProgress.setState(ASK_START), []);

  useEffect(() => {
    if (state.status === "success") {
      tagEvent("lead");
      thanks.current?.focus({ preventScroll: true });
    } else if (state.status === "error") {
      (state.field === "phone" ? phoneRef : emailRef).current?.focus();
    }
  }, [state]);

  const failed = state.status === "error" && !pending ? state : null;
  const error = slip ?? failed?.error;
  const badPhone = !slip && failed?.field === "phone";
  const badEmail = !!slip || failed?.field === "email";

  // sent by hand, not by the form's action, which would clear the boxes when something needs fixing
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    if (!EMAIL.test(emailRef.current?.value.trim() ?? "")) {
      setSlip(t("bad-email", "Enter your email so we can reply, like you@yourstore.com."));
      emailRef.current?.focus();
      return;
    }
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  return (
    <div ref={card} id="ask" data-lq-light className="lq lq-main scroll-mt-28 p-[clamp(20px,3vw,36px)]">
      {state.status === "success" ? (
        <div className="flex min-h-[420px] flex-col items-start justify-center">
          <span aria-hidden="true" className="lq-done grid size-20 place-items-center text-white">
            <svg viewBox="0 0 24 24" className="size-9 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
              <path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <h2 ref={thanks} tabIndex={-1} className="mt-7 font-headline text-[clamp(28px,3vw,38px)] leading-[1.1] font-semibold outline-none">
            <Txt k="thanks">Thank you. The desk has it.</Txt>
          </h2>
          <p className="mt-3 max-w-[40ch] text-[17px] text-ink-2">
            <Txt k="thanks-line">Someone on the trade desk will write to you within one working day, at</Txt>{" "}
            <strong className="font-semibold text-ink [overflow-wrap:anywhere]">{state.email}</strong>.
          </p>
          {state.ref && (
            <p className="mt-2 text-[15px] text-ink-2">
              <Txt k="thanks-ref">Your reference:</Txt> <span className="font-semibold text-ink tabular-nums">{state.ref}</span>
            </p>
          )}
          {state.demo && <p className="mt-3 text-[13px] text-muted">Demo mode: email delivery isn&rsquo;t connected yet, so nothing was sent.</p>}
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-7">
              <Icon name="whatsapp" />
              <Txt k="thanks-whatsapp">Or chat on WhatsApp</Txt>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
      ) : (
        <form action={action} onSubmit={submit} noValidate>
          <fieldset className="min-w-0">
            <legend className="font-headline text-[clamp(24px,2.4vw,30px)] leading-tight font-semibold">
              <Txt k="title" label="Form: heading">
                What do you need?
              </Txt>
            </legend>
            <Choices want={want} onPick={setWant} />
          </fieldset>

          <label htmlFor={`${uid}-message`} className="mt-6 mb-2 block text-[14px] font-semibold">
            <Txt k="message-label" label="Message box label">
              Tell us a little more
            </Txt>{" "}
            <span className="font-normal text-muted">
              <Txt k="optional" label="Optional">
                (optional)
              </Txt>
            </span>
          </label>
          <textarea
            id={`${uid}-message`}
            name="message"
            rows={2}
            maxLength={1000}
            placeholder={t(`hint-${want}`, WANTS[want].hint)}
            className={`${INPUT} field-sizing-content max-h-48 min-h-[76px] resize-none py-3.5 leading-normal`}
          />

          <label htmlFor={`${uid}-email`} className="mt-4 mb-2 block text-[14px] font-semibold">
            <Txt k="email-label" label="Email box label">
              Where should we reply?
            </Txt>
          </label>
          <input
            ref={emailRef}
            id={`${uid}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            onChange={(e) => {
              setTyped(e.target.value.trim());
              setSlip(null);
            }}
            placeholder={t("email-hint", "you@yourstore.com")}
            aria-invalid={badEmail || undefined}
            aria-describedby={badEmail ? `${uid}-err` : undefined}
            className={`${INPUT} h-14`}
          />

          {phoneOpen || badPhone ? (
            <>
              <label htmlFor={`${uid}-phone`} className="mt-4 mb-2 block text-[14px] font-semibold">
                <Txt k="phone-label">WhatsApp number</Txt> <span className="font-normal text-muted">{t("optional", "(optional)")}</span>
              </label>
              <input
                ref={phoneRef}
                id={`${uid}-phone`}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                autoFocus={phoneOpen}
                placeholder="+1 415 555 0134"
                aria-invalid={badPhone || undefined}
                aria-describedby={badPhone ? `${uid}-err` : undefined}
                className={`${INPUT} h-14`}
              />
            </>
          ) : (
            <button type="button" onClick={() => setPhoneOpen(true)} className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-brand hover:text-brand-deep">
              <Icon name="plus" className="size-3.5" />
              <Txt k="add-phone" label="Add WhatsApp link">
                Add WhatsApp for a faster reply
              </Txt>
            </button>
          )}

          <input type="hidden" name="contact" value="on" />
          <input type="hidden" name="source" value="/contact" />
          {/* one key per form, so a double submit stores one request; set on the device only, after the page loads */}
          <input type="hidden" name="key" defaultValue="" ref={(el) => void (el && !el.value && (el.value = crypto.randomUUID()))} />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />

          {error && (
            <p id={`${uid}-err`} role="alert" className="mt-3 text-[14px] font-medium text-danger">
              {error}
            </p>
          )}

          {/* half full from the start: choosing was the first half */}
          <div className="mt-4 flex items-center gap-3 text-[13.5px] text-ink-2">
            <span aria-hidden="true" className="lq-gauge" data-full={ready || undefined} />
            {ready ? t("gauge-ready", "Ready to send.") : t("gauge-half", "Halfway: we just need your email.")}
          </div>

          <button type="submit" disabled={pending} data-lq-light className="btn lq-btn mt-4 h-14 w-full text-[16px]">
            <span className="relative">{pending ? t("sending", "Sending…") : t(`send-${want}`, WANTS[want].send)}</span>
            {!pending && <Icon name="arrow" className="relative" />}
          </button>
          <p className="mt-3 text-center text-[13.5px] text-ink-2">
            <Txt k="fine" label="Line under the button">
              No order, no obligation. A real person replies within one working day.
            </Txt>
          </p>
        </form>
      )}

      {/* the words shown only in some states, listed for the admin panel */}
      <TxtCatalog
        items={[
          ...WANT_IDS.flatMap((id): [string, string, string][] => [
            [`hint-${id}`, `Message hint: ${WANTS[id].label}`, WANTS[id].hint],
            [`send-${id}`, `Button: ${WANTS[id].label}`, WANTS[id].send],
          ]),
          ["email-hint", "Email box hint", "you@yourstore.com"],
          ["phone-label", "WhatsApp box label", "WhatsApp number"],
          ["gauge-half", "Progress: email still missing", "Halfway: we just need your email."],
          ["gauge-ready", "Progress: ready", "Ready to send."],
          ["bad-email", "Email missing or mistyped", "Enter your email so we can reply, like you@yourstore.com."],
          ["sending", "Button while sending", "Sending…"],
          ["thanks", "After sending: headline", "Thank you. The desk has it."],
          ["thanks-line", "After sending: who writes and when", "Someone on the trade desk will write to you within one working day, at"],
          ["thanks-ref", "After sending: reference", "Your reference:"],
          ["thanks-whatsapp", "After sending: WhatsApp button", "Or chat on WhatsApp"],
        ]}
      />
    </div>
  );
}

/**
 * The choices, with a drop of ink that flows to the one picked: two pills set off together and arrive apart, and the
 * goo filter joins them into one stretching drop. Real radio buttons underneath; before the script runs, and in forced
 * colours, the picked one is simply filled in.
 */
function Choices({ want, onPick }: { want: Want; onPick: (w: Want) => void }) {
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const place = () => {
      const chip = el.querySelector<HTMLElement>(`[data-want="${want}"]`);
      if (!chip) return;
      for (const [k, v] of [["--x", chip.offsetLeft], ["--y", chip.offsetTop], ["--w", chip.offsetWidth], ["--h", chip.offsetHeight]] as const) el.style.setProperty(k, `${v}px`);
    };
    place();
    el.dataset.on = "";
    const id = requestAnimationFrame(() => (el.dataset.flow = ""));
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
    };
  }, [want]);

  return (
    <div ref={box} className="lq-choices mt-4">
      <svg aria-hidden="true" className="absolute size-0">
        <filter id="lq-goo" colorInterpolationFilters="sRGB" x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>
      <span aria-hidden="true" className="lq-goo">
        <i className="lq-lens" />
        <i className="lq-lens lq-lens-tail" />
      </span>
      {WANT_IDS.map((id) => (
        <label key={id} data-want={id} className="lq-chip">
          <input type="radio" name="want" value={id} defaultChecked={id === "prices"} onChange={() => onPick(id)} className="sr-only" />
          <Txt k={`want-${id}`} label="Choice">
            {WANTS[id].label}
          </Txt>
        </label>
      ))}
    </div>
  );
}
