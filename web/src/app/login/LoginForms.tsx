"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signInAction, signUpAction, type SignUpState } from "./actions";

export function LoginForms({
  initialMode,
  next,
}: {
  initialMode: "signin" | "signup";
  next: string;
}) {
  const [mode, setMode] = useState(initialMode);
  const [signUpState, signUpFormAction, signUpPending] = useActionState<SignUpState, FormData>(
    signUpAction,
    { error: null }
  );
  const [signInState, signInFormAction, signInPending] = useActionState(signInAction, {
    error: null,
  });

  const inputClass =
    "w-full rounded-lg border border-ember-900/15 bg-paper px-4 py-2.5 text-ink placeholder:text-ink/30 focus:border-accent focus:outline-none";

  if (mode === "signup" && signUpState.pendingConfirmation) {
    return (
      <div className="mx-auto w-full max-w-sm text-center">
        <h2 className="font-display text-xl text-ink">Check your email</h2>
        <p className="mt-2 text-sm text-ink/60">
          We sent a confirmation link. Click it, then come back and log in.
        </p>
        <button
          type="button"
          onClick={() => setMode("signin")}
          className="mt-6 rounded-full bg-ember-900 px-6 py-2.5 text-sm font-medium text-paper"
        >
          Go to login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="mb-6 flex rounded-full border border-ember-900/10 bg-paper-deep p-1 text-sm font-medium">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`flex-1 rounded-full py-2 transition ${
            mode === "signin" ? "bg-ember-900 text-paper" : "text-ink/60"
          }`}
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 rounded-full py-2 transition ${
            mode === "signup" ? "bg-ember-900 text-paper" : "text-ink/60"
          }`}
        >
          Sign up
        </button>
      </div>

      {mode === "signin" ? (
        <form action={signInFormAction} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Email</label>
            <input type="email" name="email" required className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Password</label>
            <input type="password" name="password" required className={inputClass} />
          </div>
          {signInState.error && (
            <p className="text-sm text-red-700">{signInState.error}</p>
          )}
          <button
            type="submit"
            disabled={signInPending}
            className="w-full rounded-full bg-accent px-6 py-2.5 font-medium text-paper transition hover:bg-accent-strong disabled:opacity-50"
          >
            {signInPending ? "Logging in..." : "Log in"}
          </button>
        </form>
      ) : (
        <form action={signUpFormAction} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Name</label>
            <input type="text" name="displayName" required className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Email</label>
            <input type="email" name="email" required className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Password</label>
            <input type="password" name="password" required minLength={8} className={inputClass} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">Date of birth</label>
            <input type="date" name="dateOfBirth" required className={inputClass} />
            <p className="mt-1 text-xs text-ink/40">You must be 18 or older.</p>
          </div>
          <label className="flex items-start gap-2 text-sm text-ink/70">
            <input type="checkbox" name="consent" required className="mt-1" />
            <span>
              I agree to be talked to by an AI, not a person, and to the data
              handling described in the privacy notice.
            </span>
          </label>
          {signUpState.error && (
            <p className="text-sm text-red-700">{signUpState.error}</p>
          )}
          <button
            type="submit"
            disabled={signUpPending}
            className="w-full rounded-full bg-accent px-6 py-2.5 font-medium text-paper transition hover:bg-accent-strong disabled:opacity-50"
          >
            {signUpPending ? "Creating account..." : "Create account"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-xs text-ink/40">
        <Link href="/" className="underline">
          Back home
        </Link>
      </p>
    </div>
  );
}
