import Image from "next/image";
import Link from "next/link";
import { CalendarDays, MapPin, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/ui/submit-button";
import { setBookingStatusAction } from "@/actions/bookings";
import { formatDate, formatINR } from "@/lib/format";
import { BOOKING_STATUS_LABEL, BOOKING_STATUS_TONE, type Booking } from "@/types/booking";
import { cn } from "@/lib/utils";

interface Action {
  status: Booking["status"];
  label: string;
  variant: "primary" | "secondary" | "danger";
}

function actionsFor(booking: Booking, role: "owner" | "renter"): Action[] {
  if (role === "owner") {
    switch (booking.status) {
      case "requested":
        return [
          { status: "approved", label: "Approve", variant: "primary" },
          { status: "declined", label: "Decline", variant: "danger" },
        ];
      case "approved":
        return [
          { status: "active", label: "Mark picked up", variant: "primary" },
          { status: "cancelled", label: "Cancel", variant: "danger" },
        ];
      case "active":
        return [{ status: "returned", label: "Mark returned", variant: "primary" }];
      default:
        return [];
    }
  }
  if (booking.status === "requested" || booking.status === "approved") {
    return [{ status: "cancelled", label: "Withdraw request", variant: "secondary" }];
  }
  return [];
}

export function BookingCard({ booking, role }: { booking: Booking; role: "owner" | "renter" }) {
  const actions = actionsFor(booking, role);
  const counterparty = role === "owner" ? booking.renterName : booking.ownerName;

  return (
    <article className="card overflow-hidden">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-surface sm:size-28">
          {booking.listing ? (
            <Image
              src={booking.listing.imageUrl}
              alt=""
              fill
              sizes="112px"
              className="object-cover"
            />
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              {booking.listing ? (
                <Link
                  href={`/listing/${booking.listing.slug}`}
                  className="font-display text-[1.05rem] font-bold text-ink hover:text-brand-600"
                >
                  {booking.listing.title}
                </Link>
              ) : (
                <p className="font-display text-[1.05rem] font-bold text-ink">Listing removed</p>
              )}
              <p className="mt-1 text-xs text-ink-muted">
                {role === "owner" ? "Requested by" : "Owned by"}{" "}
                <span className="font-semibold text-ink-soft">{counterparty ?? "a student"}</span>
              </p>
            </div>

            <Badge className={cn("border", BOOKING_STATUS_TONE[booking.status])}>
              {BOOKING_STATUS_LABEL[booking.status]}
            </Badge>
          </div>

          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-ink-muted">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" aria-hidden />
              <dt className="sr-only">Dates</dt>
              <dd>
                {formatDate(booking.startDate)} → {formatDate(booking.endDate)} ({booking.days}{" "}
                {booking.days === 1 ? "day" : "days"})
              </dd>
            </div>
            {booking.listing ? (
              <div className="flex items-center gap-1.5">
                <MapPin className="size-3.5" aria-hidden />
                <dt className="sr-only">Pickup</dt>
                <dd>{booking.listing.locationLabel}</dd>
              </div>
            ) : null}
          </dl>

          {booking.message ? (
            <p className="mt-3 flex gap-2 rounded-xl bg-surface p-3 text-xs leading-relaxed text-ink-soft">
              <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-ink-faint" aria-hidden />
              {booking.message}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
            <p className="font-display text-base font-extrabold text-ink">
              {formatINR(booking.totalAmount)}
              <span className="ml-1.5 text-xs font-medium text-ink-faint">total</span>
            </p>

            {actions.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {actions.map((action) => (
                  <form key={action.status} action={setBookingStatusAction}>
                    <input type="hidden" name="bookingId" value={booking.id} />
                    <input type="hidden" name="status" value={action.status} />
                    <SubmitButton size="sm" variant={action.variant} pendingLabel="Saving…">
                      {action.label}
                    </SubmitButton>
                  </form>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
