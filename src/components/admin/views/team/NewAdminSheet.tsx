"use client";

import { useState, useTransition } from "react";
import { Sheet } from "../../ui";
import { Handover, PasswordBox, primary, Problem, RolePicker, TextBox } from "./bits";
import { createAdminAction } from "@/app/admin/team-actions";
import { PASSWORD_MIN, type Role } from "@/lib/admin/roles";

/** Add an admin: name, email, password and role, then the details to hand over. */
export function NewAdminSheet({ roles, onClose }: { roles: Role[]; onClose: () => void }) {
  const [v, setV] = useState({ name: "", email: "", password: "", role: "" });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof v) => (x: string) => setV((s) => ({ ...s, [k]: x }));
  const ready = v.name.trim() && v.email.includes("@") && v.password.length >= PASSWORD_MIN && v.role;

  const submit = () =>
    start(async () => {
      const r = await createAdminAction(v).catch(() => ({ ok: false as const, error: "Couldn't reach the server. Try again." }));
      setError(r.ok ? null : r.error);
      if (r.ok) setDone(true);
    });

  return (
    <Sheet open onClose={onClose} title={done ? `${v.name.trim()} can sign in now` : "Add admin"}>
      {done ? (
        <div className="grid gap-4 pt-2">
          <Handover email={v.email.trim().toLowerCase()} password={v.password} />
          <button type="button" className={primary} onClick={onClose}>
            Done
          </button>
        </div>
      ) : (
        <form
          className="grid gap-5 pt-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <TextBox label="Name" value={v.name} onChange={set("name")} />
          <TextBox label="Email" type="email" value={v.email} onChange={set("email")} placeholder="name@gmail.com" />
          <PasswordBox label="Password" value={v.password} onChange={set("password")} />
          <RolePicker roles={roles} value={v.role} onChange={set("role")} />
          <Problem text={error} />
          <button type="submit" className={primary} disabled={!ready || pending}>
            {pending ? "Adding…" : "Add admin"}
          </button>
        </form>
      )}
    </Sheet>
  );
}
