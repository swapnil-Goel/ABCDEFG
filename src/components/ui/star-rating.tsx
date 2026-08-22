import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  value,
  count,
  className,
  showValue = true,
}: {
  value: number;
  count?: number;
  className?: string;
  showValue?: boolean;
}) {
  if (!value) {
    return <span className={cn("text-xs text-ink-faint", className)}>No reviews yet</span>;
  }
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-semibold text-ink-soft", className)}>
      <Star className="size-3.5 fill-star text-star" aria-hidden />
      {showValue ? value.toFixed(1) : null}
      {typeof count === "number" && count > 0 ? (
        <span className="font-normal text-ink-faint">({count})</span>
      ) : null}
    </span>
  );
}
