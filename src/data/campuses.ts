import type { Campus } from "@/types/campus";
import { env } from "@/config/env";

/**
 * Seed campuses.
 *
 * Exactly one campus is live at a time — the marketplace is intra-campus, so a
 * second live campus is a second, fully separate inventory. The rest sit on the
 * waitlist and are shown as "coming soon" in the campus switcher.
 */
export const CAMPUSES: Campus[] = [
  {
    id: "cmp_gim",
    slug: "gim-goa",
    name: env.campusName,
    shortName: "GIM Goa",
    city: "Sanquelim",
    state: "Goa",
    allowedEmailDomains: env.allowedEmailDomains,
    isLive: true,
    stats: { students: 1240, activeListings: 15, avgResponseMinutes: 9 },
  },
  {
    id: "cmp_iimb",
    slug: "iim-bangalore",
    name: "IIM Bangalore",
    shortName: "IIM Bangalore",
    city: "Bengaluru",
    state: "Karnataka",
    allowedEmailDomains: ["iimb.ac.in"],
    isLive: false,
    stats: { students: 0, activeListings: 0, avgResponseMinutes: 0 },
  },
  {
    id: "cmp_iitd",
    slug: "iit-delhi",
    name: "IIT Delhi",
    shortName: "IIT Delhi",
    city: "New Delhi",
    state: "Delhi",
    allowedEmailDomains: ["iitd.ac.in"],
    isLive: false,
    stats: { students: 0, activeListings: 0, avgResponseMinutes: 0 },
  },
  {
    id: "cmp_bitsp",
    slug: "bits-pilani",
    name: "BITS Pilani",
    shortName: "BITS Pilani",
    city: "Pilani",
    state: "Rajasthan",
    allowedEmailDomains: ["pilani.bits-pilani.ac.in"],
    isLive: false,
    stats: { students: 0, activeListings: 0, avgResponseMinutes: 0 },
  },
  {
    id: "cmp_manipal",
    slug: "manipal",
    name: "Manipal Academy of Higher Education",
    shortName: "Manipal",
    city: "Manipal",
    state: "Karnataka",
    allowedEmailDomains: ["learner.manipal.edu"],
    isLive: false,
    stats: { students: 0, activeListings: 0, avgResponseMinutes: 0 },
  },
];

/** The one campus the app currently serves. */
export const HOME_CAMPUS: Campus = CAMPUSES[0]!;

export function findCampusById(id: string): Campus | undefined {
  return CAMPUSES.find((c) => c.id === id);
}

export function findCampusBySlug(slug: string): Campus | undefined {
  return CAMPUSES.find((c) => c.slug === slug);
}
