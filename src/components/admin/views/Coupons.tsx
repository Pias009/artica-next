"use client";

import { useState, useTransition } from "react";
import { createCoupon, deleteCoupon } from "@/app/admin/coupon-actions";
import { Card, CardHead, Field, flash } from "../ui";

type Row = { code: string; note: string; uses: number; maxUses: number | null; expires: string | null; expired: boolean };

const EMPTY = { code: "", note: "", expires: "", maxUses: "" };
const button = "rounded-full px-4 py-2 text-[13.5px] font-semibold disabled:opacity-50";

/** Admin → Coupons: make the codes buyers type to open the business planner, and take them back. */
export function Coupons({ list }: { list: Row[] }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const set = (k: keyof typeof EMPTY) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const copy = (code: string) =>
    navigator.clipboard.writeText(code).then(
      () => flash(`${code} copied`),
      () => flash("Couldn't copy. Select the code instead."),
    );

  const create = () =>
    start(async () => {
      const r = await createCoupon(form);
      setError(r.ok ? "" : r.error);
      if (r.ok) {
        setForm(EMPTY);
        flash(`Coupon ${r.code} is ready`);
      }
    });

  const remove = (code: string) => {
    if (!confirm(`Delete ${code}? Anyone who used it loses access to the planner.`)) return;
    start(async () => {
      const r = await deleteCoupon(code);
      flash(r.ok ? `${code} deleted` : r.error);
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:self-start">
        <CardHead title="New coupon" sub="Opens the business planner for buyers with a Won inquiry" />
        <form
          className="mt-4 grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
        >
          <Field label="Code" value={form.code} onChange={set("code")} placeholder="Leave empty to make one" />
          <Field label="Note (who it's for)" value={form.note} onChange={set("note")} />
          <Field label="Number of uses" value={form.maxUses} onChange={set("maxUses")} placeholder="No limit" />
          <label className="grid gap-1.5 text-[12.5px] font-semibold text-ink/70">
            Last day (optional)
            <input type="date" value={form.expires} onChange={(e) => set("expires")(e.target.value)} className="rounded-2xl bg-white/80 px-4 py-3 text-[14.5px] ring-1 ring-ink/10 outline-none focus:ring-2 focus:ring-ink" />
          </label>
          {error && (
            <p role="alert" className="text-[13px] font-semibold text-danger">
              {error}
            </p>
          )}
          <button type="submit" disabled={busy} className={`${button} bg-ink text-white`}>
            Create coupon
          </button>
        </form>
      </Card>

      <Card className="lg:col-span-2">
        <CardHead title="Coupons" sub="Deleting one closes the planner for everyone who used it" />
        <ul className="mt-3 divide-y divide-ink/10">
          {list.map((c) => (
            <li key={c.code} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[15px] font-semibold">{c.code}</p>
                <p className="text-[12.5px] text-ink/55">
                  {[
                    c.note,
                    c.maxUses ? `${c.uses} of ${c.maxUses} used` : `${c.uses} used`,
                    c.expires ? `${c.expired ? "Expired" : "Until"} ${c.expires}` : "No end date",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <button type="button" onClick={() => copy(c.code)} className={`${button} ring-1 ring-ink/15`}>
                Copy
              </button>
              <button type="button" disabled={busy} onClick={() => remove(c.code)} className={`${button} text-danger ring-1 ring-ink/15`}>
                Delete
              </button>
            </li>
          ))}
          {!list.length && <li className="py-6 text-[13.5px] text-ink/55">No coupons yet. Make one and send the code to your buyer.</li>}
        </ul>
      </Card>
    </div>
  );
}
