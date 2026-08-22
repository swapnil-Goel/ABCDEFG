import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getListings } from "@/server/listings";
import { getHomeCampus } from "@/server/campus";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/browse", "/how-it-works", "/safety", "/login"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  let listingRoutes: MetadataRoute.Sitemap = [];
  try {
    const campus = await getHomeCampus();
    const listings = await getListings({ campusId: campus.id, limit: 200 });
    listingRoutes = listings.map((listing) => ({
      url: `${siteConfig.url}/listing/${listing.slug}`,
      lastModified: new Date(listing.createdAt),
      changeFrequency: "daily" as const,
      priority: 0.6,
    }));
  } catch {
    // A sitemap must never break the build if the database is unreachable.
  }

  return [...staticRoutes, ...listingRoutes];
}
