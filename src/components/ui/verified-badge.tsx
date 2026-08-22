import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function VerifiedBadge({
  className,
  withLabel = false,
}: {
  className?: string;
  withLabel?: boolean;
}) {
  return (
    <span
      title="Verified student"
      className={cn("inline-flex items-center gap-1 text-brand-600", className)}
    >
      <BadgeCheck className="size-4" aria-hidden />
      <span className={withLabel ? "text-xs font-semibold" : "sr-only"}>Verified student</span>
    </span>
  );
}
