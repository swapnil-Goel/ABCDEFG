import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { CAMPUS_STATS } from "@/data/marketing";

export function CtaBanner() {
  return (
    <section className="container-page py-16">
      <div className="relative overflow-hidden rounded-4xl bg-brand-600 px-7 py-14 text-center sm:px-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 -top-24 size-80 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 -right-16 size-80 rounded-full bg-white/10 blur-2xl"
        />

        <div className="relative">
          <h2 className="mx-auto max-w-2xl font-display text-section text-white">
            You already own something someone on your floor needs this week.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[0.98rem] leading-relaxed text-white/80">
            Listing takes under a minute. Set your price, name the pickup point, and approve the
            requests you like.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/list-item" size="lg" className="bg-white text-brand-700 shadow-none hover:bg-white/90">
              List your first item
              <ArrowRight aria-hidden />
            </ButtonLink>
            <ButtonLink
              href="/browse"
              size="lg"
              variant="secondary"
              className="border-white/30 bg-white/10 text-white hover:border-white/60 hover:text-white"
            >
              Browse first
            </ButtonLink>
          </div>

          <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-6 border-t border-white/20 pt-8 sm:grid-cols-4">
            {CAMPUS_STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-display text-2xl font-extrabold text-white">
                    {stat.value}
                  </span>
                  <span className="mt-1 block text-xs text-white/70">{stat.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
