import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { VerifiedBadge } from "@/components/ui/verified-badge";
import { Avatar } from "@/components/ui/avatar";
import { formatINR } from "@/lib/format";
import { getCategory } from "@/constants/categories";
import type { Listing } from "@/types/listing";

export function ListingCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  const category = getCategory(listing.categoryId);
  const isBooked = listing.availability === "booked";

  return (
    <article className="group card overflow-hidden transition-all duration-300 ease-premium hover:-translate-y-1 hover:shadow-lift">
      <Link href={`/listing/${listing.slug}`} className="block focus-visible:outline-none">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface">
          <Image
            src={listing.imageUrl}
            alt={listing.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 ease-premium group-hover:scale-[1.04]"
          />
          <div className="absolute left-3 top-3 flex gap-1.5">
            {category ? <Badge tone="solid">{category.label}</Badge> : null}
          </div>
          {isBooked ? (
            <div className="absolute right-3 top-3">
              <Badge tone="warning">Booked</Badge>
            </div>
          ) : null}
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="line-clamp-1 font-display text-[1.02rem] font-bold text-ink">
              {listing.title}
            </h3>
            <StarRating value={listing.rating} count={listing.reviewCount} className="mt-0.5 shrink-0" />
          </div>

          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-muted">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="line-clamp-1">{listing.locationLabel}</span>
          </p>

          <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-3.5">
            <div>
              <p className="font-display text-[1.15rem] font-extrabold leading-none text-ink">
                {formatINR(listing.pricePerDay)}
                <span className="ml-1 text-xs font-semibold text-ink-faint">/day</span>
              </p>
              {listing.deposit ? (
                <p className="mt-1 text-[0.7rem] text-ink-faint">
                  {formatINR(listing.deposit)} refundable deposit
                </p>
              ) : (
                <p className="mt-1 text-[0.7rem] text-success">No deposit</p>
              )}
            </div>

            <span className="flex items-center gap-1.5">
              <Avatar name={listing.owner.name} src={listing.owner.avatarUrl} size={24} />
              {listing.owner.isVerified ? <VerifiedBadge /> : null}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
