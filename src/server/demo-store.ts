import "server-only";

import { LISTINGS } from "@/data/listings";
import type { Listing } from "@/types/listing";
import type { Booking } from "@/types/booking";

/**
 * In-memory store used when no Supabase project is attached.
 *
 * It keeps the app fully clickable — you can list an item and book one — but it
 * lives in the server process, so it resets on redeploy and on a cold serverless
 * instance. Every mutating screen says so. Attaching Supabase replaces it.
 *
 * Held on `globalThis` so Next's dev-time module reloading does not wipe it.
 */
interface DemoState {
  listings: Listing[];
  bookings: Booking[];
}

const globalRef = globalThis as typeof globalThis & { __campusswapDemo?: DemoState };

function state(): DemoState {
  if (!globalRef.__campusswapDemo) {
    globalRef.__campusswapDemo = {
      listings: LISTINGS.map((l) => ({ ...l })),
      bookings: [],
    };
  }
  return globalRef.__campusswapDemo;
}

export const demoStore = {
  listings(): Listing[] {
    return state().listings;
  },
  addListing(listing: Listing): void {
    state().listings.unshift(listing);
  },
  removeListing(id: string, ownerId: string): boolean {
    const s = state();
    const idx = s.listings.findIndex((l) => l.id === id && l.owner.id === ownerId);
    if (idx === -1) return false;
    s.listings.splice(idx, 1);
    return true;
  },
  bookings(): Booking[] {
    return state().bookings;
  },
  addBooking(booking: Booking): void {
    state().bookings.unshift(booking);
  },
  updateBooking(id: string, patch: Partial<Booking>): Booking | null {
    const s = state();
    const idx = s.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    const next = { ...s.bookings[idx]!, ...patch };
    s.bookings[idx] = next;
    return next;
  },
};
