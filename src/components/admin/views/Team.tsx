"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";
import { PRESENCE } from "../Presence";
import { Card, CardHead } from "../ui";
import { VIEWS, viewOf } from "../data";
import { MemberSheet } from "./team/MemberSheet";
import { NewAdminSheet } from "./team/NewAdminSheet";
import { RoleSheet } from "./team/RoleSheet";
import { ago, Avatar, primary } from "./team/bits";
import { useNow } from "./inquiries/WaitingStrip";
import { ALL_PERMISSIONS, PERMISSIONS, type Role } from "@/lib/admin/roles";
import type { Presence, TeamData } from "@/lib/admin/team";

const EVENT: Record<string, string> = {
  sign_in: "signed in",
  sign_in_failed: "couldn't sign in",
  sign_in_locked: "was locked out after too many tries",
  sign_out: "signed out",
  end_session: "signed out one of their devices",
  end_other_sessions: "signed out their other devices",
  password_changed: "changed their password",
  team_added: "added",
  team_changed: "changed",
  team_password: "set a new password for",
  team_blocked: "blocked",
  team_unblocked: "let back in",
  team_signed_out: "signed out",
  team_removed: "removed",
  role_added: "made the role",
  role_changed: "changed the role",
  role_removed: "removed the role",
};
/** Own sign-ins carry no detail worth showing. */
const PLAIN = /^(sign_|end_|password_)/;

const where = (path: string) => (path.startsWith("/admin/security") ? "Security" : (VIEWS.find((v) => v.id === viewOf(path))?.label ?? "the panel"));

/** Admin → Team, for super admins: who's active now, everyone's account, what each role opens, and what's happened. */
export function Team({ data }: { data: TeamData }) {
  const [live, setLive] = useState<Presence[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [member, setMember] = useState<string | null>(null);
  const [role, setRole] = useState<Role | "new" | null>(null);
  const now = useNow();

  useEffect(() => {
    const on = (e: Event) => setLive((e as CustomEvent<Presence[]>).detail);
    window.addEventListener(PRESENCE, on);
    return () => window.removeEventListener(PRESENCE, on);
  }, []);

  const active = live ?? data.active;
  const open = data.members.find((m) => m.id === member);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card tone="dark" className="lg:row-span-2 lg:self-start">
        <CardHead dark title="Active now" sub="Using the panel in the last 2 minutes" />
        <p className="mt-3 text-[64px] leading-none font-light tracking-[-0.04em] tabular-nums" aria-live="polite">
          {active.length}
        </p>
        <ul className="mt-5 grid gap-3">
          {active.map((a) => (
            <li key={a.id} className="flex items-center gap-3">
              <Avatar name={a.name} on dark />
              <span className="min-w-0">
                <span className="block truncate text-[14.5px] font-semibold">
                  {a.name}
                  {a.id === data.me && <span className="font-normal text-white/60"> (you)</span>}
                </span>
                <span className="block truncate text-[12.5px] text-white/65">In {where(a.path)}</span>
              </span>
            </li>
          ))}
          {!active.length && <li className="text-[13.5px] text-white/65">Nobody at the moment.</li>}
        </ul>
      </Card>

      <Card i={1} className="lg:col-span-2">
        <CardHead
          title="People"
          sub={`${data.members.length} ${data.members.length === 1 ? "account" : "accounts"}. Each signs in with their own email and password.`}
          right={
            <button type="button" className={primary} onClick={() => setAdding(true)}>
              Add admin
            </button>
          }
        />
        <ul className="mt-4 grid gap-1.5">
          {data.members.map((m) => {
            const on = active.find((a) => a.id === m.id);
            const me = m.id === data.me;
            return (
              <li key={m.id} className={clsx("flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-white/60 px-3 py-2.5 sm:flex-nowrap", m.disabled && "opacity-60")}>
                <Avatar name={m.name} on={!!on} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-semibold">
                    {m.name}
                    {me && <span className="font-normal text-ink/55"> (you)</span>}
                  </span>
                  <span className="block truncate text-[12.5px] text-ink/60">{m.email}</span>
                </span>
                <span className="order-last flex basis-full items-center gap-3 pl-14 sm:order-none sm:basis-auto sm:pl-0">
                  <span className={clsx("rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap", m.role === "super" ? "bg-ink text-white" : "bg-ink/[0.07]")}>{m.roleName}</span>
                  <span suppressHydrationWarning className={clsx("text-[12.5px] sm:w-40", on ? "font-semibold text-[#1f6b45]" : m.disabled ? "font-semibold text-danger" : "text-ink/60")}>
                    {m.disabled
                      ? "Blocked"
                      : on
                        ? `Active, in ${where(on.path)}`
                        : m.devices.length
                          ? `Signed in, seen ${ago(m.devices[0].seenAt, now)}`
                          : m.lastLoginAt
                            ? `Last here ${ago(m.lastLoginAt, now)}`
                            : "Never signed in"}
                  </span>
                </span>
                {me || m.owner ? (
                  <span className="w-20 text-right text-[12px] text-ink/45 max-sm:hidden">{me ? "" : "Set on server"}</span>
                ) : (
                  <button type="button" onClick={() => setMember(m.id)} aria-label={`Manage ${m.name}`} className="min-h-11 w-20 rounded-full text-[13px] font-semibold hover:bg-ink/[0.06]">
                    Manage
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card i={2} className="lg:col-span-2">
        <CardHead
          title="Roles"
          sub="A role opens only the sections ticked for it"
          right={
            <button type="button" className={primary} onClick={() => setRole("new")}>
              New role
            </button>
          }
        />
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          <RoleCard name="Super admin" people={data.members.filter((m) => m.role === "super").length} text="Every section, and this Team page" />
          {data.roles.map((r) => (
            <RoleCard
              key={r.id}
              name={r.name}
              people={data.members.filter((m) => m.role === r.id).length}
              text={r.permissions.length === ALL_PERMISSIONS.length ? "Every section" : PERMISSIONS.filter((p) => r.permissions.includes(p.id)).map((p) => p.label).join(", ")}
              onEdit={r.builtIn ? undefined : () => setRole(r)}
            />
          ))}
        </ul>
      </Card>

      <Card i={3} className="lg:col-span-3">
        <CardHead title="Activity" sub="Sign-ins and changes to the team" />
        <ol className="mt-4 grid text-[13.5px]">
          {data.log.map((e) => (
            <li key={e.id} className="flex flex-wrap justify-between gap-x-4 border-t border-ink/[0.07] py-2.5 first:border-0">
              <span className="min-w-0 break-words">
                <b className="font-semibold">{e.who || "Someone"}</b>{" "}
                <span className={clsx(/failed|locked|blocked|removed/.test(e.action) && "text-danger")}>{EVENT[e.action] ?? e.action.replaceAll("_", " ")}</span>
                {e.detail && !PLAIN.test(e.action) && ` ${e.detail}`}
              </span>
              <time suppressHydrationWarning dateTime={e.at} className="text-[12.5px] text-ink/50">
                {ago(e.at, now)}
              </time>
            </li>
          ))}
          {!data.log.length && <li className="text-ink/55">Nothing yet.</li>}
        </ol>
      </Card>

      {adding && <NewAdminSheet roles={data.roles} onClose={() => setAdding(false)} />}
      {open && <MemberSheet key={open.id} member={open} roles={data.roles} onClose={() => setMember(null)} />}
      {role && <RoleSheet role={role === "new" ? null : role} onClose={() => setRole(null)} />}
    </div>
  );
}

function RoleCard({ name, people, text, onEdit }: { name: string; people: number; text: string; onEdit?: () => void }) {
  return (
    <li className="flex items-start justify-between gap-3 rounded-2xl bg-white/60 px-4 py-3">
      <span className="min-w-0">
        <span className="text-[14.5px] font-semibold">{name}</span> <span className="text-[12.5px] text-ink/55">{people === 1 ? "1 person" : people ? `${people} people` : "nobody yet"}</span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-ink/60">{text}</span>
      </span>
      {onEdit && (
        <button type="button" onClick={onEdit} aria-label={`Edit the ${name} role`} className="-my-1 min-h-11 flex-none rounded-full px-3 text-[13px] font-semibold hover:bg-ink/[0.06]">
          Edit
        </button>
      )}
    </li>
  );
}
