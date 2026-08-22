"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, ShieldCheck } from "lucide-react";
import { requestBookingAction } from "@/actions/bookings";
import { initialFormState } from "@/actions/form-state";
import { Field, Input, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { addDaysISO, daysBetween, formatINR, todayISO } from "@/lib/format";

interface BookingFormProps {
  listingId: string;
  listingSlug: string;
  pricePerDay: number;
  deposit: number | null;
  isSignedIn: boolean;
  isOwner: boolean;
  blockedRanges: { start: string; end: string }[];
}

export function BookingForm({
  listingId,
  listingSlug,
  pricePerDay,
  deposit,
  isSignedIn,
  isOwner,
  blockedRanges,
}: BookingFormProps) {
  const [state, formAction] = useActionState(requestBookingAction, initialFormState);

  const today = todayISO();
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(addDaysISO(today, 2));

  const days = useMemo(
    () => (startDate && endDate && endDate >= startDate ? daysBetween(startDate, endDate) : 0),
    [startDate, endDate],
  );
  const subtotal = days * pricePerDay;

  if (isOwner) {
    return (
      <div className="card p-6">
        <p className="text-sm font-semibold text-ink">This is your listing.</p>
        <p className="mt-1.5 text-sm text-ink-muted">
          Requests from other students show up under My bookings.
        </p>
        <ButtonLink href="/bookings" variant="secondary" className="mt-4" block>
          View requests
        </ButtonLink>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="card p-6">
        <p className="font-display text-lg font-bold text-ink">{formatINR(pricePerDay)}<span className="text-sm font-semibold text-ink-faint">/day</span></p>
        <p className="mt-2 text-sm text-ink-muted">
          Sign in with your institute email to request these dates.
        </p>
        <ButtonLink
          href={`/login?next=${encodeURIComponent(`/listing/${listingSlug}`)}`}
          className="mt-4"
          block
        >
          Sign in to book
        </ButtonLink>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-faint">
          <ShieldCheck className="size-3.5" aria-hidden />
          Verified students only
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="card p-6">
      <input type="hidden" name="listingId" value={listingId} />

      <div className="flex items-baseline justify-between">
        <p className="font-display text-[1.4rem] font-extrabold text-ink">
          {formatINR(pricePerDay)}
          <span className="ml-1 text-sm font-semibold text-ink-faint">/day</span>
        </p>
        {deposit ? (
          <p className="text-xs text-ink-muted">+ {formatINR(deposit)} deposit</p>
        ) : (
          <p className="text-xs font-semibold text-success">No deposit</p>
        )}
      </div>

      {state.error ? (
        <Alert tone="danger" className="mt-4">
          {state.error}
        </Alert>
      ) : null}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Field label="Pickup" htmlFor="startDate">
          <Input
            id="startDate"
            name="startDate"
            type="date"
            required
            min={today}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              if (endDate < e.target.value) setEndDate(e.target.value);
            }}
          />
        </Field>
        <Field label="Return" htmlFor="endDate">
          <Input
            id="endDate"
            name="endDate"
            type="date"
            required
            min={startDate || today}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Field>
      </div>

      <Field
        label="Message to the owner"
        htmlFor="message"
        hint="Optional — what you need it for, when you can collect."
        className="mt-4"
      >
        <Textarea
          id="message"
          name="message"
          rows={3}
          maxLength={500}
          className="min-h-[5rem]"
          placeholder="Hi! I need this for the marketing fest on Saturday."
        />
      </Field>

      {days > 0 ? (
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between text-ink-muted">
            <dt>
              {formatINR(pricePerDay)} × {days} {days === 1 ? "day" : "days"}
            </dt>
            <dd>{formatINR(subtotal)}</dd>
          </div>
          {deposit ? (
            <div className="flex justify-between text-ink-muted">
              <dt>Refundable deposit</dt>
              <dd>{formatINR(deposit)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-line pt-2 font-display font-bold text-ink">
            <dt>Due at pickup</dt>
            <dd>{formatINR(subtotal + (deposit ?? 0))}</dd>
          </div>
        </dl>
      ) : null}

      <SubmitButton block className="mt-5" pendingLabel="Sending request…">
        Request these dates
      </SubmitButton>

      <p className="mt-3 text-center text-xs text-ink-faint">
        Nothing is charged now — you pay the owner at pickup.
      </p>

      {blockedRanges.length > 0 ? (
        <div className="mt-4 border-t border-line pt-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
            <CalendarDays className="size-3.5" aria-hidden />
            Already booked
          </p>
          <ul className="mt-2 space-y-1 text-xs text-ink-muted">
            {blockedRanges.slice(0, 4).map((r) => (
              <li key={`${r.start}-${r.end}`}>
                {r.start} → {r.end}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-4 text-center text-xs text-ink-faint">
        By requesting you agree to the{" "}
        <Link href="/safety" className="underline underline-offset-2 hover:text-brand-600">
          community rules
        </Link>
        .
      </p>
    </form>
  );
}
