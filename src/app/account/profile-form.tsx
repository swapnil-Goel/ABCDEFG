"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/actions/profile";
import { initialFormState } from "@/actions/form-state";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import type { UserProfile } from "@/types/user";

export function ProfileForm({ user }: { user: UserProfile }) {
  const [state, formAction] = useActionState(updateProfileAction, initialFormState);

  return (
    <form action={formAction} className="card space-y-5 p-6">
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      {state.ok && state.notice ? <Alert tone="success">{state.notice}</Alert> : null}

      <Field label="Full name" htmlFor="fullName" error={state.fieldErrors?.fullName} required>
        <Input id="fullName" name="fullName" defaultValue={user.fullName} maxLength={60} required />
      </Field>

      <Field
        label="Institute email"
        htmlFor="email"
        hint="Bound to your campus — this cannot be changed."
      >
        <Input id="email" value={user.email} readOnly disabled />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Block / room"
          htmlFor="hostelLabel"
          hint="Shown to people you rent to, not on public listings."
        >
          <Input
            id="hostelLabel"
            name="hostelLabel"
            defaultValue={user.hostelLabel ?? ""}
            maxLength={80}
            placeholder="Mandovi Block, Room 312"
          />
        </Field>

        <Field
          label="Phone"
          htmlFor="phone"
          error={state.fieldErrors?.phone}
          hint="Optional. Makes pickup coordination faster."
        >
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={user.phone ?? ""}
            maxLength={20}
            placeholder="+91 90000 00000"
          />
        </Field>
      </div>

      <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
    </form>
  );
}
