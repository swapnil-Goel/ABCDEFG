import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { ListingGrid } from "@/components/listings/listing-grid";
import { ButtonLink } from "@/components/ui/button";
import type { Listing } from "@/types/listing";

export function FeaturedListings({ listings }: { listings: Listing[] }) {
  return (
    <section className="container-page py-16">
      <SectionHeading
        eyebrow="Available now"
        title="Free to book this week"
        description="Everything here is on your campus and ready to collect."
        action={
          <Link
            href="/browse"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            See all listings <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        }
      />

      <div className="mt-8">
        <ListingGrid
          listings={listings}
          emptyTitle="No listings yet"
          emptyDescription="Be the first student on campus to list something."
          emptyAction={<ButtonLink href="/list-item">List an item</ButtonLink>}
        />
      </div>
    </section>
  );
}
