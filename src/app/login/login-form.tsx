"use client";

import { useActionState, useState } from "react";
import { KeyRound, Mail, Sparkles } from "lucide-react";
import { requestOtpAction, startDemoSessionAction, verifyOtpAction } from "@/actions/auth";
import { initialAuthState } from "@/actions/form-state";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";

interface LoginFormProps {
  next: string;
  demoMode: boolean;
  domainsLabel: string;
  initialError?: string;
}

export function LoginForm({ next, demoMode, domainsLabel, initialError }: LoginFormProps) {
  const [sendState, sendAction] = useActionState(requestOtpAction, initialAuthState);
  const [verifyState, verifyAction] = useActionState(verifyOtpAction, {
    ...initialAuthState,
    step: "code" as const,
  });
  const [editingEmail, setEditingEmail] = useState(false);

  const onCodeStep = sendState.step === "code" && !editingEmail;
  const email = sendState.email;

  return (
    <div className="space-y-4">
      {initialError ? <Alert tone="danger">{initialError}</Alert> : null}

      {!onCodeStep ? (
        <form action={sendAction} className="space-y-4">
          <Field
            label="Institute email"
            htmlFor="email"
            hint={`Only ${domainsLabel} addresses can create an account.`}
            error={sendState.error}
            required
          >
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-4 top-1/2 size-[1.05rem] -translate-y-1/2 text-ink-faint"
                aria-hidden
              />
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                defaultValue={email}
                placeholder={`yourname${domainsLabel.split(" ")[0] ?? "@gim.ac.in"}`}
                className="pl-11"
              />
            </div>
          </Field>

          <SubmitButton block size="lg" pendingLabel="Sending code…">
            Email me a sign-in code
          </SubmitButton>
        </form>
      ) : (
        <form action={verifyAction} className="space-y-4">
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="next" value={next} />

          {sendState.notice ? <Alert tone="success">{sendState.notice}</Alert> : null}

          <Field
            label="Six-digit code"
            htmlFor="token"
            hint="Check your inbox, and the spam folder if it is not there."
            error={verifyState.error}
            required
          >
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-4 top-1/2 size-[1.05rem] -translate-y-1/2 text-ink-faint"
                aria-hidden
              />
              <Input
                id="token"
                name="token"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="\d{6}"
                maxLength={6}
                required
                autoFocus
                placeholder="123456"
                className="pl-11 font-mono text-lg tracking-[0.4em]"
              />
            </div>
          </Field>

          <SubmitButton block size="lg" pendingLabel="Verifying…">
            Verify and continue
          </SubmitButton>

          <button
            type="button"
            onClick={() => setEditingEmail(true)}
            className="w-full text-center text-sm font-semibold text-ink-muted hover:text-brand-600"
          >
            Use a different email
          </button>
        </form>
      )}

      {demoMode ? (
        <>
          <div className="flex items-center gap-3 py-1">
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-faint">or</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <form action={startDemoSessionAction} className="space-y-3">
            <input type="hidden" name="next" value={next} />
            <input type="hidden" name="email" value={email || "demo.student@gim.ac.in"} />
            <SubmitButton block size="lg" variant="secondary" pendingLabel="Signing in…">
              <Sparkles aria-hidden />
              Continue as a demo student
            </SubmitButton>
            <p className="text-center text-xs text-ink-faint">
              No email needed. Everything works — listings, requests, approvals — but the data
              resets, because no database is attached yet.
            </p>
          </form>
        </>
      ) : null}
    </div>
  );
}
