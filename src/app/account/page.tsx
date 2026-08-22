import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PackagePlus, Trash2 } from "lucide-react";
import { PageShell } from "@/components/shared/page-shell";
import { ProfileForm } from "./profile-form";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { requireUser } from "@/server/auth";
import { getListingsByOwner } from "@/server/listings";
import { getUserBookings } from "@/server/bookings";
import { deleteListingAction } from "@/actions/listings";
import { signOutAction } from "@/actions/auth";
import { formatINR } from "@/lib/format";
import { HOME_CAMPUS } from "@/data/campuses";

export const metadata: Metadata = {
  title: "My account",
  description: "Your profile, your listings and your campus.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AccountPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await requireUser("/account");

  const [listings, bookings] = await Promise.all([
    getListingsByOwner(user.campusId, user.id),
    getUserBookings(user.id),
  ]);

  const completed = [...bookings.asOwner, ...bookings.asRenter].filter(
    (b) => b.status === "returned",
  ).length;

  return (
    <PageShell eyebrow="Account" title="My account">
      {params.removed === "1" ? (
        <Alert tone="success" className="mb-6">
          Listing removed.
        </Alert>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="space-y-8">
          <ProfileForm user={user} />

          <section>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-ink">Your listings</h2>
              <ButtonLink href="/list-item" size="sm" variant="secondary">
                <PackagePlus aria-hidden />
                Add another
              </ButtonLink>
            </div>

            <div className="mt-4 space-y-3">
              {listings.length > 0 ? (
                listings.map((listing) => (
                  <div key={listing.id} className="card flex items-center gap-4 p-3.5">
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-surface">
                      <Image
                        src={listing.imageUrl}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/listing/${listing.slug}`}
                        className="line-clamp-1 font-semibold text-ink hover:text-brand-600"
                      >
                        {listing.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {formatINR(listing.pricePerDay)}/day · {listing.locationLabel}
                      </p>
                    </div>

                    <Badge tone={listing.availability === "available" ? "success" : "warning"}>
                      {listing.availability === "available" ? "Available" : "Booked"}
                    </Badge>

                    <form action={deleteListingAction}>
                      <input type="hidden" name="listingId" value={listing.id} />
                      <SubmitButton size="icon" variant="danger" pendingLabel="">
                        <Trash2 aria-hidden />
                        <span className="sr-only">Remove {listing.title}</span>
                      </SubmitButton>
                    </form>
                  </div>
                ))
              ) : (
                <EmptyState
                  icon={PackagePlus}
                  title="You have not listed anything yet"
                  description="Anything you own that sits idle most of the week is worth listing."
                  action={<ButtonLink href="/list-item">List an item</ButtonLink>}
                />
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <Avatar name={user.fullName} src={user.avatarUrl} size={56} />
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold text-ink">{user.fullName}</p>
                <p className="truncate text-sm text-ink-muted">{user.email}</p>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5 text-center">
              <Stat label="Listings" value={listings.length} />
              <Stat label="Bookings" value={bookings.asRenter.length + bookings.asOwner.length} />
              <Stat label="Completed" value={completed} />
            </dl>
          </div>

          <div className="card p-6">
            <h2 className="text-sm font-bold text-ink">Campus</h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              {HOME_CAMPUS.name}, {HOME_CAMPUS.city}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-ink-faint">
              Your account is bound to this campus by your email domain. Listings and bookings never
              cross to another institute.
            </p>
          </div>

          <form action={signOutAction}>
            <SubmitButton block variant="secondary" pendingLabel="Signing out…">
              Sign out
            </SubmitButton>
          </form>
        </aside>
      </div>
    </PageShell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-[0.7rem] uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="mt-1 font-display text-xl font-extrabold text-ink">{value}</dd>
    </div>
  );
}
