"use client";

import { useActionState, useState } from "react";
import { ImagePlus } from "lucide-react";
import { createListingAction } from "@/actions/listings";
import { initialFormState } from "@/actions/form-state";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { CATEGORIES } from "@/constants/categories";
import { formatINR } from "@/lib/format";

export function ListingForm({ demoMode }: { demoMode: boolean }) {
  const [state, formAction] = useActionState(createListingAction, initialFormState);
  const [price, setPrice] = useState("");
  const [fileName, setFileName] = useState("");

  const priceNumber = Number(price);
  const weekly = Number.isFinite(priceNumber) && priceNumber > 0 ? priceNumber * 7 : 0;

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <div className="card space-y-5 p-6 sm:p-7">
        {state.error ? <Alert tone="danger">{state.error}</Alert> : null}

        <Field
          label="What are you listing?"
          htmlFor="title"
          error={state.fieldErrors?.title}
          hint="Use the name people would search for — brand and model help."
          required
        >
          <Input id="title" name="title" maxLength={80} required placeholder="Canon EOS R10" />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" htmlFor="categoryId" error={state.fieldErrors?.categoryId} required>
            <Select id="categoryId" name="categoryId" required defaultValue="electronics">
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Pickup point"
            htmlFor="locationLabel"
            error={state.fieldErrors?.locationLabel}
            hint="Block and room, so people know the walk."
            required
          >
            <Input
              id="locationLabel"
              name="locationLabel"
              maxLength={80}
              required
              placeholder="Mandovi Block, Room 312"
            />
          </Field>
        </div>

        <Field
          label="Description"
          htmlFor="description"
          error={state.fieldErrors?.description}
          hint="Condition, what is included, and any rules — the more specific, the fewer messages you get."
          required
        >
          <Textarea
            id="description"
            name="description"
            rows={6}
            maxLength={1200}
            required
            placeholder="Mirrorless body with the 18–45mm kit lens, two batteries and a 64GB card. Please return it charged."
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Price per day (₹)"
            htmlFor="pricePerDay"
            error={state.fieldErrors?.pricePerDay}
            hint={weekly > 0 ? `A week works out to ${formatINR(weekly)}.` : "Whole rupees."}
            required
          >
            <Input
              id="pricePerDay"
              name="pricePerDay"
              type="number"
              inputMode="numeric"
              min={0}
              max={100000}
              step={1}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="450"
            />
          </Field>

          <Field
            label="Refundable deposit (₹)"
            htmlFor="deposit"
            error={state.fieldErrors?.deposit}
            hint="Leave blank if you do not want one."
          >
            <Input
              id="deposit"
              name="deposit"
              type="number"
              inputMode="numeric"
              min={0}
              max={500000}
              step={1}
              placeholder="6000"
            />
          </Field>
        </div>

        <Field
          label="Photo"
          htmlFor="image"
          error={state.fieldErrors?.image}
          hint={
            demoMode
              ? "Uploads need a connected database — a category illustration will be used for now."
              : "JPG, PNG or WebP, up to 4 MB. Optional: we fall back to a category illustration."
          }
        >
          <label
            htmlFor="image"
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line bg-surface px-4 py-4 text-sm text-ink-muted transition-colors hover:border-brand-400 hover:text-brand-600"
          >
            <ImagePlus className="size-5 shrink-0" aria-hidden />
            <span className="truncate">{fileName || "Choose a photo of the actual item"}</span>
          </label>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
          />
        </Field>
      </div>

      <aside className="card space-y-4 p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-lg font-bold text-ink">Before you post</h2>
        <ul className="space-y-3 text-sm leading-relaxed text-ink-muted">
          <li>
            <strong className="font-semibold text-ink">Price it honestly.</strong> Check what similar
            items on campus charge — a fair price gets booked, a hopeful one sits there.
          </li>
          <li>
            <strong className="font-semibold text-ink">Say what is included.</strong> Chargers,
            cases, spare batteries. Missing accessories are the most common dispute.
          </li>
          <li>
            <strong className="font-semibold text-ink">Set a deposit you would accept.</strong> It is
            held between you and the renter, not by us.
          </li>
          <li>
            <strong className="font-semibold text-ink">Only your campus sees this.</strong> Listings
            never appear to students at another institute.
          </li>
        </ul>

        <SubmitButton block size="lg" pendingLabel="Publishing…">
          Publish listing
        </SubmitButton>
        <p className="text-center text-xs text-ink-faint">
          You can remove it any time from your account.
        </p>
      </aside>
    </form>
  );
}
