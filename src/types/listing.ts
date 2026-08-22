import type { CategoryId } from "@/constants/categories";
import type { PublicUser } from "./user";

export type ListingAvailability = "available" | "booked" | "unlisted";

export interface Listing {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: CategoryId;
  campusId: string;
  /** Hostel / block / room — the pickup point inside campus. */
  locationLabel: string;
  pricePerDay: number;
  /** Refundable deposit in INR. Null when the owner asks for none. */
  deposit: number | null;
  imageUrl: string;
  availability: ListingAvailability;
  /** ISO date the item is next free, when currently booked. */
  availableFrom?: string | null;
  rating: number;
  reviewCount: number;
  owner: PublicUser;
  isFeatured: boolean;
  createdAt: string;
}

export type ListingSort = "recent" | "price-asc" | "price-desc" | "rating";

export interface ListingFilters {
  campusId: string;
  query?: string;
  categoryId?: CategoryId | "all";
  maxPricePerDay?: number;
  sort?: ListingSort;
  ownerId?: string;
  limit?: number;
}
