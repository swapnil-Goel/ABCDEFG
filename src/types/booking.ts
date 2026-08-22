import type { Listing } from "./listing";

export const BOOKING_STATUSES = [
  "requested",
  "approved",
  "active",
  "returned",
  "declined",
  "cancelled",
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export interface Booking {
  id: string;
  listingId: string;
  renterId: string;
  ownerId: string;
  campusId: string;
  /** ISO yyyy-mm-dd */
  startDate: string;
  endDate: string;
  days: number;
  totalAmount: number;
  status: BookingStatus;
  message: string | null;
  createdAt: string;
  /** Joined for display. */
  listing?: Pick<Listing, "id" | "slug" | "title" | "imageUrl" | "locationLabel" | "pricePerDay">;
  renterName?: string;
  ownerName?: string;
}

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  requested: "Requested",
  approved: "Approved",
  active: "Picked up",
  returned: "Returned",
  declined: "Declined",
  cancelled: "Cancelled",
};

/** Tailwind classes per status — kept beside the labels so they never drift. */
export const BOOKING_STATUS_TONE: Record<BookingStatus, string> = {
  requested: "bg-warning/10 text-warning border-warning/25",
  approved: "bg-brand-500/10 text-brand-700 border-brand-500/25",
  active: "bg-success/10 text-success border-success/25",
  returned: "bg-ink-muted/10 text-ink-muted border-ink-muted/25",
  declined: "bg-danger/10 text-danger border-danger/25",
  cancelled: "bg-danger/10 text-danger border-danger/25",
};
