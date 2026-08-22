import { env } from "./env";

export const siteConfig = {
  name: "CampusSwap",
  tagline: "Rent anything, inside your campus.",
  description:
    "CampusSwap is an intra-campus rental marketplace. Rent cameras, cycles, furniture, books and appliances from verified students inside your own campus — pickup is a five-minute walk, not a courier.",
  url: env.siteUrl,
  ogImage: "/images/og-cover.svg",
  keywords: [
    "campus rental marketplace",
    "student rentals India",
    "rent inside campus",
    "hostel rentals",
    "GIM Goa",
    "peer to peer rental",
  ],
  contactEmail: "hello@campusswap.in",
} as const;

export type SiteConfig = typeof siteConfig;
