"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { submitPlan, type PlanField, type PlanResult } from "@/app/plan-actions";
import { inSentence } from "@/lib/countries";
import { deskOn } from "@/lib/content/live";
import { tagEvent } from "@/lib/marketing/tags";
import { isoDay } from "@/lib/order-plan";
import { addDays, fmt, seasonName, type Plan } from "@/lib/planner";
import { BUSINESS, CHANNELS, LOGO, readNeeds, SAMPLES, TERMS, usualTerms, VOLUME, type Needs } from "@/lib/planner/brief";
import { PRIVATE_LABEL_MIN } from "@/lib/products";
import { fill, nPairs, words } from "@/lib/site-words";
import { PLANNER } from "@/lib/site-words-tools";
import { Icon } from "../Icon";
import { NEEDS_KEY } from "../assistant/kai";
import { Choice, NumberField, Results } from "./parts";

const options = <K extends string>(o: Record<K, string>) => (Object.entries(o) as [K, string][]).map(([id, label]) => ({ id, label }));

function keptNeeds(): Needs {
  try {
    return readNeeds(JSON.parse(localStorage.getItem(NEEDS_KEY) ?? "null"));
  } catch {
    return readNeeds(null);
  }
}

/**
 * The planner's last step: who the buyer is and what they need, sent with the plan to the business consultant, or
 * checked by Kai first. What they need is kept in this browser with the plan; their contact details aren't, and only
 * ever go with the plan when they send it.
 */
export function SendPlan({ plan, onCheck }: { plan: Plan; onCheck: () => void }) {
  // a sent plan starts over with a new form (and a new key, so the changed plan isn't taken for a repeat)
  const [round, setRound] = useState(0);
  return <Form key={round} plan={plan} onCheck={onCheck} onAgain={() => setRound((r) => r + 1)} />;
}

function Form({ plan, onCheck, onAgain }: { plan: Plan; onCheck: () => void; onAgain: () => void }) {
  const tx = words(PLANNER);
  const uid = useId();
  const [state, action, pending] = useActionState<PlanResult, FormData>(submitPlan, { status: "idle" });
  const [needs, setNeeds] = useState<Needs>(keptNeeds);
  const set = (patch: Partial<Needs>) => setNeeds((n) => ({ ...n, ...patch }));
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  // one key per plan sent, kept across retries, so a double click is stored once
  const key = useRef<string | null>(null);
  const errors = state.status === "error" ? state.errors : {};
  const ai = deskOn("plan");

  useEffect(() => {
    try {
      localStorage.setItem(NEEDS_KEY, JSON.stringify(needs));
    } catch {}
  }, [needs]);

  useEffect(() => {
    if (state.status === "error") form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    if (state.status !== "success") return;
    tagEvent("lead");
    done.current?.focus();
  }, [state]);

  if (state.status === "success")
    return (
      <div className="py-4 text-center">
        <div className="mx-auto mb-3.5 grid size-14 place-items-center rounded-full bg-badge-new text-accent">
          <Icon name="check" className="size-[26px]" />
        </div>
        <h3 ref={done} tabIndex={-1} className="font-headline text-[24px] leading-tight font-semibold tracking-[-0.015em] outline-none">
          {tx["b-done"]}
        </h3>
        <p className="mx-auto mt-2 max-w-[46ch] text-[15px] text-ink-2">{fill(tx["b-done-text"], { email: state.email })}</p>
        {state.ref && <p className="mt-3 text-[15px] font-semibold tabular-nums">{fill(tx["b-ref"], { ref: state.ref })}</p>}
        <button type="button" onClick={onAgain} className="btn btn-line mt-6">
          {tx["b-again"]}
        </button>
      </div>
    );

  const contact = (name: PlanField | "site", label: string, input: React.ComponentProps<"input">, hint?: string) => {
    const id = `${uid}-${name}`;
    const error = name === "site" ? undefined : errors[name];
    return (
      <Field id={id} label={label} hint={hint} error={error} optional={!input.required}>
        <input
          id={id}
          name={name}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
          className="field mt-1.5 h-[50px]"
          {...input}
        />
      </Field>
    );
  };
  const pick = <K extends string>(name: string, label: string, from: Record<K, string>, value: K | "", onChange: (v: K | "") => void, hint?: string) => {
    const id = `${uid}-${name}`;
    return (
      <Field id={id} label={label} hint={hint}>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value as K | "")} aria-describedby={hint ? `${id}-hint` : undefined} className="field mt-1.5 h-[50px]">
          <option value="">{tx.choose}</option>
          {options(from).map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
    );
  };

  const terms = usualTerms(plan.input.country);

  return (
    <form
      ref={form}
      noValidate
      aria-busy={pending}
      onSubmit={(e) => {
        // submitted by hand so React doesn't clear the fields when the server returns errors
        e.preventDefault();
        if (pending) return;
        const data = new FormData(e.currentTarget);
        key.current ??= crypto.randomUUID?.() ?? "";
        data.set("key", key.current);
        data.set("source", location.pathname);
        data.set("plan", JSON.stringify(plan.input));
        data.set("needs", JSON.stringify(needs));
        startTransition(() => action(data));
      }}
    >
      {/* for spam bots only: hidden from people and from screen readers, never focused */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />

      <Part title={tx["b-you"]}>
        {contact("name", tx["b-name"], { required: true, autoComplete: "name", maxLength: 120 })}
        {contact("company", tx["b-company"], { required: true, autoComplete: "organization", maxLength: 200 })}
        {contact("email", tx["b-email"], { required: true, type: "email", inputMode: "email", autoComplete: "email", maxLength: 200 })}
        {contact("phone", tx["b-phone"], { type: "tel", autoComplete: "tel", maxLength: 40 }, tx["b-phone-hint"])}
        {contact("site", tx["b-site"], { inputMode: "url", autoComplete: "url", maxLength: 200 })}
      </Part>

      <Part title={tx["b-business"]}>
        {pick("business", tx["b-type"], BUSINESS, needs.business, (business) => set({ business }))}
        {pick("volume", tx["b-volume"], VOLUME, needs.volume, (volume) => set({ volume }))}
        <div className="md:col-span-2">
          <Choice label={tx["b-channels"]} multi options={options(CHANNELS)} value={needs.channels} onChange={(channels) => set({ channels })} />
        </div>
      </Part>

      <Part title={tx["b-needs"]}>
        <Choice label={tx["b-samples"]} options={options(SAMPLES)} value={needs.samples ? [needs.samples] : []} onChange={([samples]) => set({ samples })} />
        {pick("logo", tx["b-logo"], LOGO, needs.logo, (logo) => set({ logo }), fill(tx["b-logo-hint"], { n: PRIVATE_LABEL_MIN }))}
        {pick(
          "terms",
          tx["b-terms"],
          TERMS,
          needs.terms,
          (v) => set({ terms: v }),
          terms && plan.timing.country ? fill(tx["b-terms-hint"], { country: inSentence(plan.timing.country.name), terms: terms.join(", ") }) : undefined,
        )}
        <NumberField label={tx["b-target"]} prefix="$" value={needs.targetPrice} placeholder="0.00" min={0} max={500} step={0.5} onChange={(targetPrice) => set({ targetPrice })} hint={tx["b-target-hint"]} />
        <Field id={`${uid}-by`} label={tx["b-by"]} hint={fill(tx["b-by-hint"], { date: fmt.date(addDays(plan.today, plan.timing.leadDays)) })}>
          <input
            id={`${uid}-by`}
            type="date"
            min={isoDay(plan.today)}
            value={needs.deliverBy}
            onChange={(e) => set({ deliverBy: e.target.value })}
            aria-describedby={`${uid}-by-hint`}
            className="field mt-1.5 h-[50px]"
          />
        </Field>
        <Field id={`${uid}-sizes`} label={tx["b-sizes"]}>
          <input id={`${uid}-sizes`} value={needs.sizes} onChange={(e) => set({ sizes: e.target.value })} maxLength={500} placeholder={tx["b-sizes-ph"]} className="field mt-1.5 h-[50px]" />
        </Field>
        <div className="md:col-span-2">
          <Field id={`${uid}-notes`} label={tx["b-notes"]}>
            <textarea
              id={`${uid}-notes`}
              value={needs.notes}
              onChange={(e) => set({ notes: e.target.value })}
              maxLength={2000}
              placeholder={tx["b-notes-ph"]}
              className="field mt-1.5 field-sizing-content max-h-72 min-h-[96px] resize-y"
            />
          </Field>
        </div>
      </Part>

      <Results>
        <p className="text-[15px] font-semibold">
          {fill(tx["b-goes"], {
            styles: plan.picks.length,
            pairs: nPairs(plan.pairs),
            season: `${seasonName(plan.target.season).toLowerCase()} ${plan.target.start.getFullYear()}`,
            budget: fmt.usd(plan.input.budget),
          })}
        </p>
        {errors.form && (
          <p role="alert" className="mt-3 text-[14px] font-medium text-danger">
            {errors.form}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="submit" disabled={pending} className="btn btn-dark h-[50px] max-sm:w-full">
            {pending ? tx["b-sending"] : tx["b-send"]} <Icon name="arrow" />
          </button>
          {ai && (
            <button type="button" onClick={onCheck} className="btn btn-line h-[50px] max-sm:w-full">
              <Icon name="chat" className="size-4" /> {tx["b-check"]}
            </button>
          )}
        </div>
        <p className="mt-3 max-w-[70ch] text-[13px] leading-relaxed text-ink-2">
          {ai ? tx["b-after"] : tx["b-after-no-ai"]}{" "}
          <Link href="/privacy" className="underline hover:text-ink">
            {tx["b-privacy"]}
          </Link>
        </p>
      </Results>
    </form>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-line not-first-of-type:mt-7 not-first-of-type:border-t not-first-of-type:pt-6">
      <legend className="float-left mb-4 w-full font-headline text-[18px] leading-tight font-semibold">{title}</legend>
      <div className="clear-both grid gap-x-6 gap-y-5 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Field({ id, label, hint, error, optional, children }: { id: string; label: string; hint?: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-[14px] font-semibold">
        {label}
        {optional === false && (
          <span aria-hidden="true" className="text-danger">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-[13px] leading-snug font-medium text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-[13px] leading-snug text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
