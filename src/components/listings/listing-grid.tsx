import { PackageSearch } from "lucide-react";
import { ListingCard } from "./listing-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";
import type { Listing } from "@/types/listing";

export function ListingGrid({
  listings,
  emptyTitle = "Nothing matches those filters",
  emptyDescription = "Try a wider price range, or clear the search and browse everything on campus.",
  emptyAction,
}: {
  listings: Listing[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}) {
  if (listings.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction ?? <ButtonLink href="/browse">Clear filters</ButtonLink>}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {listings.map((listing, index) => (
        <ListingCard key={listing.id} listing={listing} priority={index < 4} />
      ))}
    </div>
  );
}
