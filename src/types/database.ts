/**
 * Hand-maintained mirror of `supabase/schema.sql`.
 *
 * Regenerate any time with:
 *   npx supabase gen types typescript --project-id <ref> > src/types/database.ts
 */
export type Json = string | number | boolean | null | { [k: string]: Json } | Json[];

export type CampusRow = {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  city: string;
  state: string;
  allowed_email_domains: string[];
  is_live: boolean;
  students_count: number;
  avg_response_minutes: number;
  created_at: string;
};

export type ProfileRow = {
  id: string;
  campus_id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  hostel_label: string | null;
  phone: string | null;
  role: "student" | "campus_admin" | "platform_admin";
  verification: "unverified" | "pending" | "verified";
  rating: number;
  total_rentals: number;
  created_at: string;
};

export type ListingRow = {
  id: string;
  campus_id: string;
  owner_id: string;
  slug: string;
  title: string;
  description: string;
  category_id: string;
  location_label: string;
  price_per_day: number;
  deposit: number | null;
  image_url: string;
  availability: "available" | "booked" | "unlisted";
  available_from: string | null;
  is_featured: boolean;
  rating: number;
  review_count: number;
  created_at: string;
};

export type BookingRow = {
  id: string;
  listing_id: string;
  renter_id: string;
  owner_id: string;
  campus_id: string;
  start_date: string;
  end_date: string;
  days: number;
  total_amount: number;
  status: "requested" | "approved" | "active" | "returned" | "declined" | "cancelled";
  message: string | null;
  created_at: string;
};

export type WishlistRow = {
  user_id: string;
  listing_id: string;
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      campuses: {
        Row: CampusRow;
        Insert: Partial<CampusRow> & Pick<CampusRow, "slug" | "name" | "short_name" | "city" | "state">;
        Update: Partial<CampusRow>;
        Relationships: [];
      };
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & Pick<ProfileRow, "id" | "campus_id" | "full_name" | "email">;
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      listings: {
        Row: ListingRow;
        Insert: Partial<ListingRow> &
          Pick<
            ListingRow,
            | "campus_id"
            | "owner_id"
            | "slug"
            | "title"
            | "description"
            | "category_id"
            | "location_label"
            | "price_per_day"
            | "image_url"
          >;
        Update: Partial<ListingRow>;
        Relationships: [];
      };
      bookings: {
        Row: BookingRow;
        Insert: Partial<BookingRow> &
          Pick<
            BookingRow,
            | "listing_id"
            | "renter_id"
            | "owner_id"
            | "campus_id"
            | "start_date"
            | "end_date"
            | "days"
            | "total_amount"
          >;
        Update: Partial<BookingRow>;
        Relationships: [];
      };
      wishlists: {
        Row: WishlistRow;
        Insert: Pick<WishlistRow, "user_id" | "listing_id">;
        Update: Partial<WishlistRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_campus_id: { Args: Record<string, never>; Returns: string };
      /** Creates the caller's profile row if it does not exist yet. */
      ensure_profile: { Args: Record<string, never>; Returns: ProfileRow | null };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
