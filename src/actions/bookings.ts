"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getServerSupabase } from "@/lib/supabase/server";
import { appMode } from "@/config/env";
import { requireUser } from "@/server/auth";
import { demoStore } from "@/server/demo-store";
import { getListingById } from "@/server/listings";
import { getBookingById, getBlockedRanges, overlaps } from "@/server/bookings";
import { daysBetween, todayISO } from "@/lib/format";
import type { Booking, BookingStatus } from "@/types/booking";
import type { FormState } from "./form-state";

const MAX_RENTAL_DAYS = 30;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function requestBookingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const listingId = String(formData.get("listingId") ?? "");
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  const message = String(formData.get("message") ?? "").trim().slice(0, 500) || null;

  const listing = await getListingById(listingId);
  if (!listing) return { ok: false, error: "That listing no longer exists." };

  const user = await requireUser(`/listing/${listing.slug}`);

  if (!ISO_DATE.test(startDate) || !ISO_DATE.test(endDate)) {
    return { ok: false, error: "Pick both a start and an end date." };
  }
  if (endDate < startDate) {
    return { ok: false, error: "The return date cannot be before the pickup date." };
  }
  if (startDate < todayISO()) {
    return { ok: false, error: "Pickup cannot be in the past." };
  }

  const days = daysBetween(startDate, endDate);
  if (days > MAX_RENTAL_DAYS) {
    return { ok: false, error: `Bookings are capped at ${MAX_RENTAL_DAYS} days. Ask the owner for a longer loan.` };
  }
  if (listing.campusId !== user.campusId) {
    return { ok: false, error: "That item belongs to a different campus." };
  }
  if (listing.owner.id === user.id) {
    return { ok: false, error: "This is your own listing." };
  }
  if (listing.availability === "unlisted") {
    return { ok: false, error: "This listing is no longer available." };
  }

  const blocked = await getBlockedRanges(listing.id);
  if (blocked.some((r) => overlaps({ start: startDate, end: endDate }, r))) {
    return { ok: false, error: "Those dates overlap an existing booking. Try a different window." };
  }

  const totalAmount = days * listing.pricePerDay;

  if (appMode === "demo") {
    const booking: Booking = {
      id: `bkg_demo_${crypto.randomUUID().slice(0, 8)}`,
      listingId: listing.id,
      renterId: user.id,
      ownerId: listing.owner.id,
      campusId: listing.campusId,
      startDate,
      endDate,
      days,
      totalAmount,
      status: "requested",
      message,
      createdAt: new Date().toISOString(),
      listing: {
        id: listing.id,
        slug: listing.slug,
        title: listing.title,
        imageUrl: listing.imageUrl,
        locationLabel: listing.locationLabel,
        pricePerDay: listing.pricePerDay,
      },
      renterName: user.fullName,
      ownerName: listing.owner.name,
    };
    demoStore.addBooking(booking);
  } else {
    const supabase = await getServerSupabase();
    if (!supabase) return { ok: false, error: "Database unavailable." };

    const { error } = await supabase.from("bookings").insert({
      listing_id: listing.id,
      renter_id: user.id,
      owner_id: listing.owner.id,
      campus_id: listing.campusId,
      start_date: startDate,
      end_date: endDate,
      days,
      total_amount: totalAmount,
      status: "requested",
      message,
    });

    if (error) {
      console.error("[bookings] insert failed:", error.message);
      return { ok: false, error: "Could not send the request. Please try again." };
    }
  }

  revalidatePath("/bookings");
  revalidatePath(`/listing/${listing.slug}`);
  redirect("/bookings?requested=1");
}

/** Owner and renter can each move a booking to a subset of statuses. */
function canTransition(
  role: "owner" | "renter",
  from: BookingStatus,
  to: BookingStatus,
): boolean {
  if (role === "owner") {
    if (from === "requested") return to === "approved" || to === "declined";
    if (from === "approved") return to === "active" || to === "cancelled";
    if (from === "active") return to === "returned";
    return false;
  }
  // Renter may withdraw before pickup.
  return (from === "requested" || from === "approved") && to === "cancelled";
}

export async function setBookingStatusAction(formData: FormData): Promise<void> {
  const user = await requireUser("/bookings");
  const bookingId = String(formData.get("bookingId") ?? "");
  const nextStatus = String(formData.get("status") ?? "") as BookingStatus;

  const booking = await getBookingById(bookingId);
  if (!booking) redirect("/bookings?error=missing");

  const role = booking.ownerId === user.id ? "owner" : booking.renterId === user.id ? "renter" : null;
  if (!role) redirect("/bookings?error=forbidden");

  if (!canTransition(role, booking.status, nextStatus)) {
    redirect("/bookings?error=transition");
  }

  if (appMode === "demo") {
    demoStore.updateBooking(bookingId, { status: nextStatus });
  } else {
    const supabase = await getServerSupabase();
    const { error } = await supabase!
      .from("bookings")
      .update({ status: nextStatus })
      .eq("id", bookingId);
    if (error) {
      console.error("[bookings] status update failed:", error.message);
      redirect("/bookings?error=update");
    }
  }

  revalidatePath("/bookings");
  redirect(`/bookings?updated=${nextStatus}`);
}
