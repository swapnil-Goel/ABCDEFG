import { Suspense } from "react";
import type { Metadata } from "next";
import { BrowseFilters } from "@/components/listings/browse-filters";
import { ListingGrid } from "@/components/listings/listing-grid";
import { ListingGridSkeleton } from "@/components/ui/skeleton";
import { ButtonLink } from "@/components/ui/button";
import { getCategoryCounts, getListings } from "@/server/listings";
import { getHomeCampus } from "@/server/campus";
import { isCategoryId } from "@/constants/categories";
import type { ListingSort } from "@/types/listing";

export const metadata: Metadata = {
  title: "Browse",
  description: "Every item available to rent on your campus right now.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const SORTS: ListingSort[] = ["recent", "price-asc", "price-desc", "rating"];

export default async function BrowsePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  const query = one(params.q)?.slice(0, 80);
  const categoryParam = one(params.category);
  const category = categoryParam && isCategoryId(categoryParam) ? categoryParam : "all";
  const sortParam = one(params.sort) as ListingSort | undefined;
  const sort = sortParam && SORTS.includes(sortParam) ? sortParam : "recent";
  const maxRaw = Number(one(params.max));
  const maxPricePerDay = Number.isFinite(maxRaw) && maxRaw > 0 ? maxRaw : undefined;

  const campus = await getHomeCampus();
  const campusId = campus.id;

  const [listings, counts] = await Promise.all([
    getListings({ campusId, query, categoryId: category, sort, maxPricePerDay }),
    getCategoryCounts(campusId),
  ]);

  return (
    <div className="container-page py-10 sm:py-12">
      <header className="mb-7">
        <h1 className="text-section text-ink">Browse {campus.shortName}</h1>
        <p className="mt-2 text-[0.98rem] text-ink-muted">
          {listings.length} {listings.length === 1 ? "item" : "items"} available on your campus.
          Nothing here belongs to another institute.
        </p>
      </header>

      <Suspense fallback={<div className="h-24" />}>
        <BrowseFilters counts={counts} />
      </Suspense>

      <div className="mt-8">
        <Suspense fallback={<ListingGridSkeleton />}>
          <ListingGrid
            listings={listings}
            emptyAction={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink href="/browse" variant="secondary">
                  Clear filters
                </ButtonLink>
                <ButtonLink href="/list-item">List this item yourself</ButtonLink>
              </div>
            }
          />
        </Suspense>
      </div>
    </div>
  );
}
