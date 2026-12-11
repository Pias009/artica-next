"use client";

import clsx from "clsx";
import { useId, useState } from "react";
import { PASSWORD_MIN, PERMISSIONS, SUPER, SUPER_NAME, type Role } from "@/lib/admin/roles";

export const primary =
  "inline-flex min-h-11 flex-none items-center justify-center rounded-full bg-ink px-5 text-[13.5px] font-semibold text-white transition-transform hover:scale-[1.02] active:scale-95 disabled:pointer-events-none disabled:opacity-50";
export const quiet =
  "inline-flex min-h-11 flex-none items-center justify-center rounded-full bg-white px-5 text-[13.5px] font-semibold ring-1 ring-ink/10 transition-colors hover:ring-ink/30 disabled:pointer-events-none disabled:opacity-50";
const box = "w-full rounded-2xl bg-white/80 px-4 py-3 text-base ring-1 ring-ink/10 outline-none placeholder:text-ink/35 focus:ring-2 focus:ring-ink sm:text-[14.5px]";

/** "just now", "12 min ago", "3 h ago", "4 d ago". */
export function ago(at: string, now: number) {
  const min = Math.floor((now - new Date(at).getTime()) / 60_000);
  return min < 1 ? "just now" : min < 60 ? `${min} min ago` : min < 48 * 60 ? `${Math.round(min / 60)} h ago` : `${Math.round(min / 1440)} d ago`;
}

/** Initials, with a green dot while they're active. */
export function Avatar({ name, on, dark }: { name: string; on?: boolean; dark?: boolean }) {
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span aria-hidden="true" className={clsx("relative grid size-10 flex-none place-items-center rounded-full text-[13px] font-semibold", dark ? "bg-white/15 text-white" : "bg-ink/[0.08]")}>
      {initials}
      {on && <span className={clsx("absolute right-0 bottom-0 size-3 rounded-full bg-[#34a56b] ring-2", dark ? "ring-[#3b3d40]" : "ring-white")} />}
    </span>
  );
}

export function TextBox({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: "text" | "email"; placeholder?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[12.5px] font-semibold text-ink/70">
        {label}
      </label>
      <input id={id} type={type} value={value} placeholder={placeholder} autoComplete="off" autoCapitalize={type === "email" ? "none" : undefined} spellCheck={false} onChange={(e) => onChange(e.target.value)} className={box} />
    </div>
  );
}

/** 24 random characters, about 144 bits. */
function strongPassword() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_");
}

/** A new password for someone else: shown as it's typed, since it has to be passed on to them. */
export function PasswordBox({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const short = value.length > 0 && value.length < PASSWORD_MIN;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[12.5px] font-semibold text-ink/70">
        {label}
      </label>
      <div className="flex gap-2">
        <input id={id} value={value} autoComplete="new-password" autoCapitalize="none" spellCheck={false} aria-describedby={`${id}-hint`} aria-invalid={short || undefined} onChange={(e) => onChange(e.target.value)} className={clsx(box, "min-w-0 flex-1 font-mono")} />
        <button type="button" className={quiet} onClick={() => onChange(strongPassword())}>
          Make one
        </button>
      </div>
      <p id={`${id}-hint`} className={clsx("mt-1.5 text-[12px]", short ? "text-danger" : "text-ink/55")}>
        {short ? `${PASSWORD_MIN - value.length} more characters needed.` : `At least ${PASSWORD_MIN} characters.`}
      </p>
    </div>
  );
}

/** Pick one role: each says which sections it opens. */
export function RolePicker({ roles, value, onChange }: { roles: Role[]; value: string; onChange: (id: string) => void }) {
  const name = useId();
  const list = [...roles.map((r) => ({ id: r.id, name: r.name, opens: PERMISSIONS.filter((p) => r.permissions.includes(p.id)).map((p) => p.label).join(", ") })), { id: SUPER, name: SUPER_NAME, opens: "Everything, and can add or remove other admins" }];
  return (
    <fieldset>
      <legend className="mb-1.5 text-[12.5px] font-semibold text-ink/70">Role</legend>
      <div className="grid gap-1.5">
        {list.map((r) => (
          <label key={r.id} className={clsx("flex cursor-pointer items-start gap-3 rounded-2xl px-4 py-3 ring-1 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ink", value === r.id ? "bg-white ring-ink" : "bg-white/60 ring-ink/10 hover:bg-white")}>
            <input type="radio" name={name} checked={value === r.id} onChange={() => onChange(r.id)} className="mt-1 accent-ink" />
            <span>
              <span className="block text-[14px] font-semibold">{r.name}</span>
              <span className="block text-[12.5px] leading-snug text-ink/60">{r.opens}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export const Problem = ({ text }: { text: string | null }) => (
  <p role="alert" className={clsx("rounded-2xl bg-danger/10 px-4 py-2.5 text-[13.5px] font-medium text-danger", !text && "hidden")}>
    {text}
  </p>
);

/** The sign-in details, to copy and hand over: the only time the password is shown. */
export function Handover({ email, password }: { email: string; password: string }) {
  const [copied, setCopied] = useState(false);
  // the sign-in page at the address this panel is open on: teammates may not be able to reach it at /admin
  const signIn = `${window.location.origin}/${window.location.pathname.split("/")[1]}/login`;
  const copy = () =>
    navigator.clipboard
      .writeText(`Sign in: ${signIn}\nEmail: ${email}\nPassword: ${password}`)
      .then(() => setCopied(true))
      .catch(() => {});
  return (
    <div className="grid gap-3">
      <dl className="grid gap-2 rounded-2xl bg-white px-4 py-3 text-[14px]">
        {[
          ["Sign in at", signIn],
          ["Email", email],
          ["Password", password],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-[12px] text-ink/55">{k}</dt>
            <dd className={clsx("break-all font-semibold", k === "Password" && "font-mono")}>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-[12.5px] text-ink/60">Copy this now: the password isn&apos;t shown again. They can change it under Security once they&apos;re in.</p>
      <button type="button" className={quiet} onClick={copy}>
        {copied ? "Copied" : "Copy sign-in details"}
      </button>
    </div>
  );
}
