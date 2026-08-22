import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CalendarCheck, MapPin, ShieldCheck, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { StarRating } from "@/components/ui/star-rating";
import { VerifiedBadge } from "@/components/ui/verified-badge";
import { BookingForm } from "@/components/listings/booking-form";
import { ListingCard } from "@/components/listings/listing-card";
import { getListingBySlug, getListings } from "@/server/listings";
import { getBlockedRanges } from "@/server/bookings";
import { getCurrentUser } from "@/server/auth";
import { getHomeCampus } from "@/server/campus";
import { getCategory } from "@/constants/categories";
import { formatDate, formatINR } from "@/lib/format";

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const campus = await getHomeCampus();
  const listing = await getListingBySlug(campus.id, slug);
  if (!listing) return { title: "Listing not found" };

  return {
    title: listing.title,
    description: listing.description.slice(0, 155),
    openGraph: {
      title: listing.title,
      description: listing.description.slice(0, 155),
      images: [{ url: listing.imageUrl }],
    },
  };
}

export default async function ListingPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const query = await searchParams;

  const campus = await getHomeCampus();
  const listing = await getListingBySlug(campus.id, slug);
  if (!listing) notFound();

  const [user, blockedRanges, related] = await Promise.all([
    getCurrentUser(),
    getBlockedRanges(listing.id),
    getListings({ campusId: campus.id, categoryId: listing.categoryId, limit: 5 }),
  ]);

  const category = getCategory(listing.categoryId);
  const isOwner = user?.id === listing.owner.id;
  const justCreated = query.created === "1";
  const notice = typeof query.notice === "string" ? query.notice : undefined;
  const similar = related.filter((l) => l.id !== listing.id).slice(0, 4);

  return (
    <div className="container-page py-8 sm:py-10">
      <Link
        href="/browse"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted transition-colors hover:text-brand-600"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to browse
      </Link>

      {justCreated ? (
        <Alert tone="success" title="Your listing is live." className="mt-5">
          Students on your campus can find and request it now.
        </Alert>
      ) : null}
      {notice ? (
        <Alert tone="warning" className="mt-3">
          {notice}
        </Alert>
      ) : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-line bg-surface">
            <Image
              src={listing.imageUrl}
              alt={listing.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover"
            />
            {listing.availability === "booked" ? (
              <div className="absolute left-4 top-4">
                <Badge tone="warning">
                  Booked{listing.availableFrom ? ` until ${formatDate(listing.availableFrom)}` : ""}
                </Badge>
              </div>
            ) : null}
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              {category ? <Badge tone="brand">{category.label}</Badge> : null}
              <StarRating value={listing.rating} count={listing.reviewCount} />
              <span className="text-xs text-ink-faint">
                Listed {formatDate(listing.createdAt)}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {listing.title}
            </h1>

            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-ink-muted">
              <MapPin className="size-4" aria-hidden />
              {listing.locationLabel} · {campus.shortName}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Facts
                icon={Wallet}
                label="Price per day"
                value={formatINR(listing.pricePerDay)}
              />
              <Facts
                icon={ShieldCheck}
                label="Deposit"
                value={listing.deposit ? formatINR(listing.deposit) : "None"}
              />
              <Facts
                icon={CalendarCheck}
                label="Status"
                value={listing.availability === "available" ? "Available" : "Currently booked"}
              />
            </div>

            <h2 className="mt-9 text-lg font-bold text-ink">About this item</h2>
            <p className="mt-3 whitespace-pre-line text-[0.98rem] leading-relaxed text-ink-soft">
              {listing.description}
            </p>

            <h2 className="mt-9 text-lg font-bold text-ink">Listed by</h2>
            <div className="card mt-3 flex items-center gap-4 p-5">
              <Avatar name={listing.owner.name} src={listing.owner.avatarUrl} size={52} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-bold text-ink">
                  {listing.owner.name}
                  {listing.owner.isVerified ? <VerifiedBadge /> : null}
                </p>
                <p className="mt-0.5 text-sm text-ink-muted">
                  {listing.owner.totalRentals > 0
                    ? `${listing.owner.totalRentals} completed rentals`
                    : "New to CampusSwap"}
                  {listing.owner.rating > 0 ? ` · ${listing.owner.rating.toFixed(1)}★` : ""}
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BookingForm
            listingId={listing.id}
            listingSlug={listing.slug}
            pricePerDay={listing.pricePerDay}
            deposit={listing.deposit}
            isSignedIn={Boolean(user)}
            isOwner={Boolean(isOwner)}
            blockedRanges={blockedRanges}
          />
        </aside>
      </div>

      {similar.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-xl font-bold text-ink">More in {category?.label ?? "this category"}</h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Facts({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
}) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600">
        <Icon className="size-[1.05rem]" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-[0.7rem] uppercase tracking-wide text-ink-faint">{label}</p>
        <p className="truncate text-sm font-bold text-ink">{value}</p>
      </div>
    </div>
  );
}
