import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 font-display text-ink", className)}
      aria-label="CampusSwap home"
    >
      <span className="relative inline-flex size-9 items-center justify-center rounded-[0.7rem] bg-brand-600 text-white shadow-brand">
        <svg viewBox="0 0 24 24" className="size-[1.15rem]" fill="none" aria-hidden>
          <path
            d="M4 9h11a4 4 0 0 1 0 8H9"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 6 4 9l3 3"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17 14l3 3-3 3"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact ? (
        <span className="text-[1.15rem] font-extrabold tracking-tight">
          Campus<span className="text-brand-600">Swap</span>
        </span>
      ) : null}
    </Link>
  );
}
