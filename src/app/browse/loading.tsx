import { ListingGridSkeleton, Skeleton } from "@/components/ui/skeleton";

/**
 * Scoped to /browse on purpose. A root-level loading.tsx would wrap every route
 * in a Suspense boundary, which starts streaming the shell before the page
 * resolves — and a `notFound()` thrown after that can only return 200.
 */
export default function BrowseLoading() {
  return (
    <div className="container-page py-10 sm:py-12">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="mt-3 h-4 w-96 max-w-full" />
      <Skeleton className="mt-7 h-12 w-full" />
      <div className="mt-8">
        <ListingGridSkeleton />
      </div>
    </div>
  );
}
