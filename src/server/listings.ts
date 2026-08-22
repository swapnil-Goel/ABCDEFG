import "server-only";

import { getServerSupabase } from "@/lib/supabase/server";
import { appMode } from "@/config/env";
import { demoStore } from "./demo-store";
import { isCategoryId, type CategoryId } from "@/constants/categories";
import type { ListingRow, ProfileRow } from "@/types/database";
import type { Listing, ListingFilters, ListingSort } from "@/types/listing";
import type { PublicUser } from "@/types/user";

const FALLBACK_OWNER: PublicUser = {
  id: "unknown",
  name: "A student",
  avatarUrl: null,
  isVerified: false,
  rating: 0,
  totalRentals: 0,
};

type OwnerFields = Pick<
  ProfileRow,
  "id" | "full_name" | "avatar_url" | "verification" | "rating" | "total_rentals"
>;

function mapOwner(row: OwnerFields | undefined): PublicUser {
  if (!row) return FALLBACK_OWNER;
  return {
    id: row.id,
    name: row.full_name,
    avatarUrl: row.avatar_url,
    isVerified: row.verification === "verified",
    rating: Number(row.rating ?? 0),
    totalRentals: row.total_rentals ?? 0,
  };
}

function mapListing(row: ListingRow, owner: PublicUser): Listing {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    categoryId: (isCategoryId(row.category_id) ? row.category_id : "electronics") as CategoryId,
    campusId: row.campus_id,
    locationLabel: row.location_label,
    pricePerDay: row.price_per_day,
    deposit: row.deposit,
    imageUrl: row.image_url,
    availability: row.availability,
    availableFrom: row.available_from,
    rating: Number(row.rating ?? 0),
    reviewCount: row.review_count ?? 0,
    owner,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
  };
}

/** Attach owners to listing rows with one extra query instead of a typed join. */
async function withOwners(rows: ListingRow[]): Promise<Listing[]> {
  if (rows.length === 0) return [];
  const supabase = await getServerSupabase();
  if (!supabase) return rows.map((r) => mapListing(r, FALLBACK_OWNER));

  const ownerIds = Array.from(new Set(rows.map((r) => r.owner_id)));
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, verification, rating, total_rentals")
    .in("id", ownerIds);

  const byId = new Map<string, OwnerFields>();
  for (const row of (data ?? []) as OwnerFields[]) byId.set(row.id, row);

  return rows.map((r) => mapListing(r, mapOwner(byId.get(r.owner_id))));
}

function sortListings(items: Listing[], sort: ListingSort | undefined): Listing[] {
  const copy = [...items];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.pricePerDay - b.pricePerDay);
    case "price-desc":
      return copy.sort((a, b) => b.pricePerDay - a.pricePerDay);
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating);
    default:
      return copy.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  }
}

function filterInMemory(all: Listing[], filters: ListingFilters): Listing[] {
  const q = filters.query?.trim().toLowerCase();
  let items = all.filter(
    (l) => l.campusId === filters.campusId && l.availability !== "unlisted",
  );

  if (filters.ownerId) items = items.filter((l) => l.owner.id === filters.ownerId);
  if (filters.categoryId && filters.categoryId !== "all") {
    items = items.filter((l) => l.categoryId === filters.categoryId);
  }
  if (q) {
    items = items.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.locationLabel.toLowerCase().includes(q),
    );
  }
  if (typeof filters.maxPricePerDay === "number") {
    items = items.filter((l) => l.pricePerDay <= filters.maxPricePerDay!);
  }
  const sorted = sortListings(items, filters.sort);
  return filters.limit ? sorted.slice(0, filters.limit) : sorted;
}

export async function getListings(filters: ListingFilters): Promise<Listing[]> {
  if (appMode === "demo") return filterInMemory(demoStore.listings(), filters);

  const supabase = await getServerSupabase();
  if (!supabase) return [];

  let query = supabase
    .from("listings")
    .select("*")
    .eq("campus_id", filters.campusId)
    .neq("availability", "unlisted");

  if (filters.ownerId) query = query.eq("owner_id", filters.ownerId);
  if (filters.categoryId && filters.categoryId !== "all") {
    query = query.eq("category_id", filters.categoryId);
  }
  if (typeof filters.maxPricePerDay === "number") {
    query = query.lte("price_per_day", filters.maxPricePerDay);
  }
  if (filters.query?.trim()) {
    const term = filters.query.trim().replace(/[%,()]/g, " ");
    query = query.or(
      `title.ilike.%${term}%,description.ilike.%${term}%,location_label.ilike.%${term}%`,
    );
  }

  switch (filters.sort) {
    case "price-asc":
      query = query.order("price_per_day", { ascending: true });
      break;
    case "price-desc":
      query = query.order("price_per_day", { ascending: false });
      break;
    case "rating":
      query = query.order("rating", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  if (filters.limit) query = query.limit(filters.limit);

  const { data, error } = await query;
  if (error) {
    console.error("[listings] query failed:", error.message);
    return [];
  }
  return withOwners((data ?? []) as ListingRow[]);
}

export async function getFeaturedListings(campusId: string, limit = 8): Promise<Listing[]> {
  if (appMode === "demo") {
    return demoStore
      .listings()
      .filter((l) => l.campusId === campusId && l.isFeatured && l.availability !== "unlisted")
      .slice(0, limit);
  }

  const supabase = await getServerSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("campus_id", campusId)
    .eq("is_featured", true)
    .neq("availability", "unlisted")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  const featured = await withOwners((data ?? []) as ListingRow[]);
  if (featured.length > 0) return featured;
  // A fresh database has no featured flags yet — show the newest instead.
  return getListings({ campusId, limit });
}

export async function getListingBySlug(campusId: string, slug: string): Promise<Listing | null> {
  if (appMode === "demo") {
    return (
      demoStore.listings().find((l) => l.campusId === campusId && l.slug === slug) ?? null
    );
  }

  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("campus_id", campusId)
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  const [listing] = await withOwners([data as ListingRow]);
  return listing ?? null;
}

export async function getListingById(id: string): Promise<Listing | null> {
  if (appMode === "demo") return demoStore.listings().find((l) => l.id === id) ?? null;

  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const [listing] = await withOwners([data as ListingRow]);
  return listing ?? null;
}

export async function getListingsByOwner(campusId: string, ownerId: string): Promise<Listing[]> {
  return getListings({ campusId, ownerId, sort: "recent" });
}

/** Distinct count per category, for the browse sidebar. */
export async function getCategoryCounts(campusId: string): Promise<Record<string, number>> {
  const all = await getListings({ campusId });
  const counts: Record<string, number> = {};
  for (const listing of all) {
    counts[listing.categoryId] = (counts[listing.categoryId] ?? 0) + 1;
  }
  return counts;
}
