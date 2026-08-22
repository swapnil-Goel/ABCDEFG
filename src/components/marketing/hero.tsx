import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { HeroSearch } from "./hero-search";
import { ButtonLink } from "@/components/ui/button";
import { HERO_STATS, HERO_VALUE_PROPS } from "@/data/marketing";
import { HOME_CAMPUS } from "@/data/campuses";
import { formatINR } from "@/lib/format";
import type { Listing } from "@/types/listing";

export function Hero({ floating }: { floating: Listing[] }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      {/* Soft brand glow, kept behind everything. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-brand-500/15 blur-3xl"
      />

      <div className="container-page relative grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-elevated px-3.5 py-1.5 text-xs font-semibold text-ink-muted">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            Now live at {HOME_CAMPUS.shortName}
          </span>

          <h1 className="mt-5 text-hero text-ink">
            Rent anything,
            <br />
            <span className="text-brand-600">inside your campus.</span>
          </h1>

          <p className="mt-5 max-w-xl text-[1.05rem] leading-relaxed text-ink-muted">
            A camera for the fest. A cooler for May. A chair that does not wreck your back before
            term-end. Borrow it from someone two blocks away instead of buying it for one week.
          </p>

          <div className="mt-8 max-w-xl">
            <HeroSearch />
          </div>

          <dl className="mt-9 flex flex-wrap gap-x-10 gap-y-4">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-display text-2xl font-extrabold text-ink">
                    {stat.value}
                  </span>
                  <span className="text-xs text-ink-muted">{stat.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative overflow-hidden rounded-4xl border border-line shadow-float">
            <Image
              src="/images/campus/hero-students.webp"
              alt={`Students on the ${HOME_CAMPUS.shortName} campus`}
              width={1400}
              height={852}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Floating price cards — decorative, so they are hidden from a11y tree. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
            {floating[0] ? (
              <FloatingCard listing={floating[0]} className="-left-8 top-10" />
            ) : null}
            {floating[1] ? (
              <FloatingCard
                listing={floating[1]}
                className="-right-6 bottom-24 [animation-delay:1.2s]"
              />
            ) : null}
          </div>
        </div>
      </div>

      <div className="container-page relative grid gap-3 pb-14 sm:grid-cols-2 lg:grid-cols-4">
        {HERO_VALUE_PROPS.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card flex items-start gap-3 p-4">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600">
              <Icon className="size-[1.05rem]" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">{title}</p>
              <p className="text-xs text-ink-muted">{body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="container-page relative pb-16">
        <ButtonLink href="/browse" size="lg" variant="secondary">
          Browse everything on campus
          <ArrowRight aria-hidden />
        </ButtonLink>
      </div>
    </section>
  );
}

function FloatingCard({ listing, className }: { listing: Listing; className?: string }) {
  return (
    <div
      className={`absolute w-52 animate-float rounded-2xl border border-line bg-elevated p-3 shadow-float ${className ?? ""}`}
    >
      <div className="flex items-center gap-3">
        <Image
          src={listing.imageUrl}
          alt=""
          width={48}
          height={48}
          className="size-12 rounded-xl object-cover"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{listing.title}</p>
          <p className="text-xs font-semibold text-brand-600">
            {formatINR(listing.pricePerDay)}/day
          </p>
        </div>
      </div>
    </div>
  );
}
