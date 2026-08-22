export type UserRole = "student" | "campus_admin" | "platform_admin";
export type VerificationStatus = "unverified" | "pending" | "verified";

/** The app-level user. Assembled from Supabase Auth + the `profiles` row. */
export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  campusId: string;
  hostelLabel: string | null;
  phone: string | null;
  role: UserRole;
  verification: VerificationStatus;
  createdAt: string;
}

/** A lightweight owner card shown on listings. */
export interface PublicUser {
  id: string;
  name: string;
  avatarUrl: string | null;
  isVerified: boolean;
  rating: number;
  totalRentals: number;
}
