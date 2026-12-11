"use client";

import { useState, useTransition } from "react";
import { flash, Sheet } from "../../ui";
import { Handover, PasswordBox, primary, Problem, quiet, RolePicker, TextBox } from "./bits";
import { removeAdminAction, setBlockedAction, setPasswordAction, signOutAdminAction, updateAdminAction, type TeamResult } from "@/app/admin/team-actions";
import { PASSWORD_MIN, type Role } from "@/lib/admin/roles";
import type { Member } from "@/lib/admin/team";

/** One admin: their name and role, a new password, and signing out, blocking or removing them. */
export function MemberSheet({ member: m, roles, onClose }: { member: Member; roles: Role[]; onClose: () => void }) {
  const [name, setName] = useState(m.name);
  const [role, setRole] = useState(m.role);
  const [password, setPassword] = useState("");
  const [handed, setHanded] = useState(false);
  const [sure, setSure] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (action: () => Promise<TeamResult>, then: () => void) =>
    start(async () => {
      const r = await action().catch(() => ({ ok: false as const, error: "Couldn't reach the server. Try again." }));
      setError(r.ok ? null : r.error);
      if (r.ok) then();
    });
  const close = (said: string) => () => {
    onClose();
    flash(said);
  };

  return (
    <Sheet open onClose={onClose} title={m.name}>
      <div className="grid gap-6 pt-1">
        <p className="-mt-2 text-[13.5px] break-all text-ink/60">{m.email}</p>
        <Problem text={error} />

        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => updateAdminAction(m.id, { name, role }), close(`${name.trim()} saved`));
          }}
        >
          <TextBox label="Name" value={name} onChange={setName} />
          <RolePicker roles={roles} value={role} onChange={setRole} />
          <button type="submit" className={primary} disabled={pending || !name.trim() || (name === m.name && role === m.role)}>
            Save
          </button>
        </form>

        <section className="grid gap-3 border-t border-ink/10 pt-5">
          <h3 className="text-[14.5px] font-semibold">New password</h3>
          {handed ? (
            <Handover email={m.email} password={password} />
          ) : (
            <>
              <PasswordBox label="They're signed out everywhere when you set it" value={password} onChange={setPassword} />
              <button type="button" className={quiet} disabled={pending || password.length < PASSWORD_MIN} onClick={() => run(() => setPasswordAction(m.id, password), () => setHanded(true))}>
                Set password
              </button>
            </>
          )}
        </section>

        <section className="grid gap-3 border-t border-ink/10 pt-5">
          <h3 className="text-[14.5px] font-semibold">Signed in on</h3>
          {m.devices.length ? (
            <ul className="grid gap-1 text-[13.5px]">
              {m.devices.map((d, i) => (
                <li key={i}>
                  {d.name} <span className="text-ink/55">{d.place}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13.5px] text-ink/55">Not signed in.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {m.devices.length > 0 && (
              <button type="button" className={quiet} disabled={pending} onClick={() => run(() => signOutAdminAction(m.id), close(`${m.name} is signed out`))}>
                Sign out everywhere
              </button>
            )}
            <button type="button" className={quiet} disabled={pending} onClick={() => run(() => setBlockedAction(m.id, !m.disabled), close(m.disabled ? `${m.name} can sign in again` : `${m.name} is blocked`))}>
              {m.disabled ? "Let back in" : "Block"}
            </button>
            {sure ? (
              <button type="button" className={`${quiet} bg-danger! text-white ring-0!`} disabled={pending} onClick={() => run(() => removeAdminAction(m.id), close(`${m.name} was removed`))}>
                Yes, remove this account
              </button>
            ) : (
              <button type="button" className={`${quiet} text-danger`} onClick={() => setSure(true)}>
                Remove
              </button>
            )}
          </div>
        </section>
      </div>
    </Sheet>
  );
}
