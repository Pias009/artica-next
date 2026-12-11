"use client";

import { useActionState } from "react";
import { changeMyPasswordAction } from "../../team-actions";
import { PASSWORD_MIN } from "@/lib/admin/roles";

/** An admin's own password: the current one, then the new one twice. */
export function PasswordForm() {
  const [state, action, pending] = useActionState<{ ok?: boolean; error?: string }, FormData>(changeMyPasswordAction, {});
  return (
    <form action={action} className="grid max-w-[420px] gap-3">
      {(
        [
          ["current", "Current password", "current-password"],
          ["next", `New password (at least ${PASSWORD_MIN} characters)`, "new-password"],
          ["again", "New password again", "new-password"],
        ] as const
      ).map(([name, label, complete]) => (
        <label key={name} className="grid gap-1 text-[13px] font-semibold text-ink-2">
          {label}
          <input name={name} type="password" required minLength={name === "current" ? undefined : PASSWORD_MIN} maxLength={200} autoComplete={complete} className="field" />
        </label>
      ))}
      <p role="status" className={state.error ? "text-[13.5px] font-medium text-danger" : "text-[13.5px] font-medium text-[#1f6b45]"}>
        {state.error ?? (state.ok ? "Password changed. Your other devices are signed out." : "")}
      </p>
      <button type="submit" disabled={pending} className="btn btn-dark justify-self-start">
        {pending ? "Changing…" : "Change password"}
      </button>
    </form>
  );
}
