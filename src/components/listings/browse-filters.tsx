"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { CATEGORIES } from "@/constants/categories";
import { cn } from "@/lib/utils";

const SORTS = [
  { value: "recent", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Best rated" },
] as const;

const PRICE_CAPS = [100, 200, 400, 800] as const;

export function BrowseFilters({ counts }: { counts: Record<string, number> }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentQuery = searchParams.get("q") ?? "";
  const currentCategory = searchParams.get("category") ?? "all";
  const currentSort = searchParams.get("sort") ?? "recent";
  const currentMax = searchParams.get("max") ?? "";

  const [term, setTerm] = useState(currentQuery);
  const [showFilters, setShowFilters] = useState(false);
  const firstRender = useRef(true);

  const push = useMemo(
    () => (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === "" || value === "all") params.delete(key);
        else params.set(key, value);
      }
      const qs = params.toString();
      startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [pathname, router, searchParams],
  );

  // Debounced search — the URL is the single source of truth.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const id = setTimeout(() => {
      if (term !== currentQuery) push({ q: term || null });
    }, 350);
    return () => clearTimeout(id);
  }, [term, currentQuery, push]);

  useEffect(() => setTerm(currentQuery), [currentQuery]);

  const hasFilters =
    currentCategory !== "all" || currentMax !== "" || currentSort !== "recent" || currentQuery !== "";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-[1.05rem] -translate-y-1/2 text-ink-faint"
            aria-hidden
          />
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search cameras, cycles, chairs…"
            aria-label="Search listings"
            className="field pl-11 pr-10"
          />
          {isPending ? (
            <Loader2
              className="absolute right-4 top-1/2 size-4 -translate-y-1/2 animate-spin text-brand-500"
              aria-hidden
            />
          ) : null}
        </div>

        <div className="flex gap-2">
          <Select
            value={currentSort}
            onChange={(e) => push({ sort: e.target.value })}
            aria-label="Sort listings"
            className="min-w-[11rem] py-2.5"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>

          <Button
            variant="secondary"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className="sm:hidden"
          >
            <SlidersHorizontal aria-hidden />
            Filters
          </Button>
        </div>
      </div>

      <div className={cn("space-y-4", !showFilters && "hidden sm:block")}>
        <div className="flex flex-wrap gap-2">
          <FilterPill
            active={currentCategory === "all"}
            onClick={() => push({ category: null })}
            label="All items"
          />
          {CATEGORIES.map((category) => (
            <FilterPill
              key={category.id}
              active={currentCategory === category.id}
              onClick={() => push({ category: category.id })}
              label={category.label}
              count={counts[category.id]}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
            Under
          </span>
          {PRICE_CAPS.map((cap) => (
            <FilterPill
              key={cap}
              active={currentMax === String(cap)}
              onClick={() => push({ max: currentMax === String(cap) ? null : String(cap) })}
              label={`₹${cap}/day`}
            />
          ))}

          {hasFilters ? (
            <button
              type="button"
              onClick={() => router.replace(pathname, { scroll: false })}
              className="ml-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:text-danger"
            >
              <X className="size-3.5" aria-hidden />
              Clear all
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[0.82rem] font-semibold transition-colors",
        active
          ? "border-brand-600 bg-brand-600 text-white"
          : "border-line bg-elevated text-ink-soft hover:border-brand-400 hover:text-brand-600",
      )}
    >
      {label}
      {typeof count === "number" && count > 0 ? (
        <span className={cn("text-[0.7rem]", active ? "text-white/70" : "text-ink-faint")}>
          {count}
        </span>
      ) : null}
    </button>
  );
}
