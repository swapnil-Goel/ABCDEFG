import type { Metadata } from "next";
import { CalendarClock, Inbox } from "lucide-react";
import { PageShell } from "@/components/shared/page-shell";
import { BookingCard } from "@/components/bookings/booking-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { requireUser } from "@/server/auth";
import { getUserBookings } from "@/server/bookings";
import { BOOKING_STATUS_LABEL, type BookingStatus } from "@/types/booking";

export const metadata: Metadata = {
  title: "My bookings",
  description: "Requests you have sent and requests on your listings.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const ERROR_COPY: Record<string, string> = {
  missing: "That booking no longer exists.",
  forbidden: "That booking is not yours.",
  transition: "That change is not allowed from the booking's current state.",
  update: "Could not update the booking. Please try again.",
};

export default async function BookingsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await requireUser("/bookings");
  const { asRenter, asOwner } = await getUserBookings(user.id);

  const errorKey = typeof params.error === "string" ? params.error : "";
  const updated = typeof params.updated === "string" ? (params.updated as BookingStatus) : "";
  const requested = params.requested === "1";

  const pendingCount = asOwner.filter((b) => b.status === "requested").length;

  return (
    <PageShell
      eyebrow="Your rentals"
      title="My bookings"
      description="Everything you have asked to borrow, and everything other students have asked to borrow from you."
    >
      <div className="space-y-4">
        {errorKey ? <Alert tone="danger">{ERROR_COPY[errorKey] ?? "Something went wrong."}</Alert> : null}
        {requested ? (
          <Alert tone="success" title="Request sent.">
            The owner gets it straight away. You will see the status change here once they respond.
          </Alert>
        ) : null}
        {updated && BOOKING_STATUS_LABEL[updated] ? (
          <Alert tone="success">Booking marked as {BOOKING_STATUS_LABEL[updated].toLowerCase()}.</Alert>
        ) : null}
      </div>

      <section className="mt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-ink">Requests on your listings</h2>
          {pendingCount > 0 ? (
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
              {pendingCount}
            </span>
          ) : null}
        </div>

        <div className="mt-4 space-y-4">
          {asOwner.length > 0 ? (
            asOwner.map((booking) => (
              <BookingCard key={booking.id} booking={booking} role="owner" />
            ))
          ) : (
            <EmptyState
              icon={Inbox}
              title="No requests yet"
              description="Once you list something, requests from students on your campus land here."
              action={<ButtonLink href="/list-item">List an item</ButtonLink>}
            />
          )}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-ink">Items you are renting</h2>

        <div className="mt-4 space-y-4">
          {asRenter.length > 0 ? (
            asRenter.map((booking) => (
              <BookingCard key={booking.id} booking={booking} role="renter" />
            ))
          ) : (
            <EmptyState
              icon={CalendarClock}
              title="You have not booked anything yet"
              description="Find something on campus and request the dates you need."
              action={<ButtonLink href="/browse">Browse campus</ButtonLink>}
            />
          )}
        </div>
      </section>
    </PageShell>
  );
}
