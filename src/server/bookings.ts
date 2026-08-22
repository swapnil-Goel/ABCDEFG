import "server-only";

import { getServerSupabase } from "@/lib/supabase/server";
import { appMode } from "@/config/env";
import { demoStore } from "./demo-store";
import { getListingById } from "./listings";
import type { BookingRow, ListingRow, ProfileRow } from "@/types/database";
import type { Booking } from "@/types/booking";

function mapBooking(
  row: BookingRow,
  listing?: Pick<ListingRow, "id" | "slug" | "title" | "image_url" | "location_label" | "price_per_day">,
  names?: { renter?: string; owner?: string },
): Booking {
  return {
    id: row.id,
    listingId: row.listing_id,
    renterId: row.renter_id,
    ownerId: row.owner_id,
    campusId: row.campus_id,
    startDate: row.start_date,
    endDate: row.end_date,
    days: row.days,
    totalAmount: row.total_amount,
    status: row.status,
    message: row.message,
    createdAt: row.created_at,
    listing: listing
      ? {
          id: listing.id,
          slug: listing.slug,
          title: listing.title,
          imageUrl: listing.image_url,
          locationLabel: listing.location_label,
          pricePerDay: listing.price_per_day,
        }
      : undefined,
    renterName: names?.renter,
    ownerName: names?.owner,
  };
}

async function hydrate(rows: BookingRow[]): Promise<Booking[]> {
  if (rows.length === 0) return [];
  const supabase = await getServerSupabase();
  if (!supabase) return rows.map((r) => mapBooking(r));

  const listingIds = Array.from(new Set(rows.map((r) => r.listing_id)));
  const personIds = Array.from(new Set(rows.flatMap((r) => [r.renter_id, r.owner_id])));

  const [{ data: listings }, { data: people }] = await Promise.all([
    supabase
      .from("listings")
      .select("id, slug, title, image_url, location_label, price_per_day")
      .in("id", listingIds),
    supabase.from("profiles").select("id, full_name").in("id", personIds),
  ]);

  type ListingLite = Pick<
    ListingRow,
    "id" | "slug" | "title" | "image_url" | "location_label" | "price_per_day"
  >;
  const listingById = new Map<string, ListingLite>();
  for (const l of (listings ?? []) as ListingLite[]) listingById.set(l.id, l);

  const nameById = new Map<string, string>();
  for (const p of (people ?? []) as Pick<ProfileRow, "id" | "full_name">[]) {
    nameById.set(p.id, p.full_name);
  }

  return rows.map((r) =>
    mapBooking(r, listingById.get(r.listing_id), {
      renter: nameById.get(r.renter_id),
      owner: nameById.get(r.owner_id),
    }),
  );
}

export interface UserBookings {
  asRenter: Booking[];
  asOwner: Booking[];
}

export async function getUserBookings(userId: string): Promise<UserBookings> {
  if (appMode === "demo") {
    const all = demoStore.bookings();
    return {
      asRenter: all.filter((b) => b.renterId === userId),
      asOwner: all.filter((b) => b.ownerId === userId),
    };
  }

  const supabase = await getServerSupabase();
  if (!supabase) return { asRenter: [], asOwner: [] };

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .or(`renter_id.eq.${userId},owner_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[bookings] query failed:", error.message);
    return { asRenter: [], asOwner: [] };
  }

  const hydrated = await hydrate((data ?? []) as BookingRow[]);
  return {
    asRenter: hydrated.filter((b) => b.renterId === userId),
    asOwner: hydrated.filter((b) => b.ownerId === userId),
  };
}

export async function getBookingById(id: string): Promise<Booking | null> {
  if (appMode === "demo") return demoStore.bookings().find((b) => b.id === id) ?? null;

  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const [booking] = await hydrate([data as BookingRow]);
  return booking ?? null;
}

/** Date ranges already committed on a listing, used to block double-booking. */
export async function getBlockedRanges(
  listingId: string,
): Promise<{ start: string; end: string }[]> {
  const blocking: Booking["status"][] = ["requested", "approved", "active"];

  if (appMode === "demo") {
    return demoStore
      .bookings()
      .filter((b) => b.listingId === listingId && blocking.includes(b.status))
      .map((b) => ({ start: b.startDate, end: b.endDate }));
  }

  const supabase = await getServerSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from("bookings")
    .select("start_date, end_date")
    .eq("listing_id", listingId)
    .in("status", blocking);

  return ((data ?? []) as Pick<BookingRow, "start_date" | "end_date">[]).map((b) => ({
    start: b.start_date,
    end: b.end_date,
  }));
}

export function overlaps(
  a: { start: string; end: string },
  b: { start: string; end: string },
): boolean {
  return a.start <= b.end && b.start <= a.end;
}

/** Convenience for the listing page: is this item free for these dates? */
export async function isRangeAvailable(
  listingId: string,
  start: string,
  end: string,
): Promise<boolean> {
  const listing = await getListingById(listingId);
  if (!listing || listing.availability === "unlisted") return false;
  const ranges = await getBlockedRanges(listingId);
  return !ranges.some((r) => overlaps({ start, end }, r));
}
