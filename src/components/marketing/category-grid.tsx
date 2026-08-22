import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { CATEGORIES } from "@/constants/categories";

export function CategoryGrid({ counts }: { counts: Record<string, number> }) {
  return (
    <section className="container-page py-16">
      <SectionHeading
        eyebrow="Browse by category"
        title="Everything a term throws at you"
        description="Seven categories, all of it within walking distance of your block."
        action={
          <Link
            href="/browse"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
          >
            View all <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        }
      />

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {CATEGORIES.map(({ id, label, blurb, icon: Icon, tint }) => (
          <Link
            key={id}
            href={`/browse?category=${id}`}
            className="card group flex flex-col gap-3 p-4 transition-all duration-300 ease-premium hover:-translate-y-1 hover:border-brand-400 hover:shadow-lift"
          >
            <span className={`inline-flex size-11 items-center justify-center rounded-xl ${tint}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">{label}</p>
              <p className="mt-0.5 text-xs text-ink-muted">{blurb}</p>
            </div>
            <p className="mt-auto pt-1 text-xs font-semibold text-brand-600">
              {counts[id] ?? 0} {counts[id] === 1 ? "item" : "items"}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
