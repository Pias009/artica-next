"use client";

import clsx from "clsx";
import { useState, useTransition } from "react";
import { flash, Sheet } from "../../ui";
import { primary, Problem, quiet, TextBox } from "./bits";
import { deleteRoleAction, saveRoleAction, type TeamResult } from "@/app/admin/team-actions";
import { PERMISSIONS, type Permission, type Role } from "@/lib/admin/roles";

/** Make or change a role: its name and the sections it opens. */
export function RoleSheet({ role, onClose }: { role: Role | null; onClose: () => void }) {
  const [name, setName] = useState(role?.name ?? "");
  const [on, setOn] = useState<Permission[]>(role?.permissions ?? []);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (action: () => Promise<TeamResult>, said: string) =>
    start(async () => {
      const r = await action().catch(() => ({ ok: false as const, error: "Couldn't reach the server. Try again." }));
      if (!r.ok) return setError(r.error);
      onClose();
      flash(said);
    });

  return (
    <Sheet open onClose={onClose} title={role ? `The ${role.name} role` : "New role"}>
      <form
        className="grid gap-5 pt-2"
        onSubmit={(e) => {
          e.preventDefault();
          run(() => saveRoleAction({ id: role?.id, name, permissions: on }), "Role saved");
        }}
      >
        <TextBox label="Name" value={name} onChange={setName} placeholder="e.g. Warehouse" />
        <fieldset>
          <legend className="mb-1.5 text-[12.5px] font-semibold text-ink/70">Sections they can open and change</legend>
          <div className="grid gap-1.5">
            {PERMISSIONS.map((p) => {
              const checked = on.includes(p.id);
              return (
                <label key={p.id} className={clsx("flex cursor-pointer items-start gap-3 rounded-2xl px-4 py-2.5 ring-1 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ink", checked ? "bg-white ring-ink" : "bg-white/60 ring-ink/10 hover:bg-white")}>
                  <input type="checkbox" checked={checked} onChange={() => setOn((l) => (checked ? l.filter((x) => x !== p.id) : [...l, p.id]))} className="mt-1 size-4 flex-none accent-ink" />
                  <span>
                    <span className="block text-[14px] font-semibold">{p.label}</span>
                    <span className="block text-[12.5px] leading-snug text-ink/60">{p.hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
        <Problem text={error} />
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={`${primary} flex-1`} disabled={pending || name.trim().length < 2 || !on.length}>
            {pending ? "Saving…" : "Save role"}
          </button>
          {role && (
            <button type="button" className={`${quiet} text-danger`} disabled={pending} onClick={() => run(() => deleteRoleAction(role.id), "Role removed")}>
              Remove role
            </button>
          )}
        </div>
      </form>
    </Sheet>
  );
}
