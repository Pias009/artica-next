"use client";

import { useActionState, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { signInAction, type SignInState } from "../actions";

const Glyph = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="login-field__icon" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);

export function SignInForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signInAction, {});
  const password = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);

  // After a wrong try: clear the password, put the cursor there, and shake the card once (globals.css: .login-shake).
  useEffect(() => {
    if (!state.error) return;
    if (password.current) {
      password.current.value = "";
      password.current.focus();
    }
    const card = form.current?.closest(".login-card");
    if (!card) return;
    card.classList.remove("login-shake");
    void (card as HTMLElement).offsetWidth; // restart the animation on a second wrong try
    card.classList.add("login-shake");
  }, [state]);

  const watchCaps = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState?.("CapsLock") ?? false);

  return (
    <form ref={form} action={action} className="mt-7 grid gap-4" aria-busy={pending}>
      <label className="grid gap-1.5">
        <span className="text-[12.5px] font-semibold text-ink-2">Email</span>
        <span className="login-field">
          <Glyph d={<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>} />
          <input name="email" type="email" defaultValue={state.email} key={state.email ?? ""} required autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="you@company.com" className="login-input" />
        </span>
      </label>

      <div className="grid gap-1.5">
        <label htmlFor="admin-password" className="text-[12.5px] font-semibold text-ink-2">
          Password
        </label>
        <span className="login-field">
          <Glyph d={<><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>} />
          <input
            ref={password}
            id="admin-password"
            name="password"
            type={shown ? "text" : "password"}
            required
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            onKeyDown={watchCaps}
            onKeyUp={watchCaps}
            onBlur={() => setCaps(false)}
            aria-describedby={caps ? "caps-note" : undefined}
            className="login-input pr-12"
          />
          {/* show or hide what's typed, to check it before signing in */}
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            aria-controls="admin-password"
            className="absolute inset-y-0 right-1 my-auto grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-ink/[.06] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-[1.8]" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              <path d="M4 4l16 16" className={`login-eye-slash ${shown ? "is-on" : ""}`} />
            </svg>
          </button>
        </span>
        <p id="caps-note" className={`login-note ${caps ? "is-on" : ""}`} aria-live="polite">
          {caps && "Caps Lock is on"}
        </p>
      </div>

      <p role="alert" className={`login-error ${state.error ? "is-on" : ""}`}>
        {state.error && (
          <>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0 fill-none stroke-current stroke-2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5.5M12 16.5h.01" />
            </svg>
            {state.error}
          </>
        )}
      </p>

      <button type="submit" disabled={pending} className="login-submit">
        <span className="login-submit__label">
          {pending ? (
            <>
              <span aria-hidden className="login-spinner" /> Checking…
            </>
          ) : (
            <>
              Sign in
              <svg viewBox="0 0 24 24" aria-hidden="true" className="login-submit__arrow" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </>
          )}
        </span>
      </button>
      <p className="text-center text-[12px] text-muted">Trade desk staff only.</p>
    </form>
  );
}
