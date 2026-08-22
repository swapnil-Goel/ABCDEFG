import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/shared/page-shell";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Faq } from "@/components/marketing/faq";
import { ButtonLink } from "@/components/ui/button";
import { HOME_CAMPUS } from "@/data/campuses";

export const metadata: Metadata = {
  title: "How it works",
  description: "Verify your campus, find what you need, request the dates, return and review.",
};

export default function HowItWorksPage() {
  return (
    <>
      <PageShell
        eyebrow="How it works"
        title="Borrow from the people two blocks away"
        description={`CampusSwap only works inside one campus at a time. Right now that campus is ${HOME_CAMPUS.name} — everything you see belongs to a student who is a short walk from you.`}
      >
        <HowItWorks compact />

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold text-ink">If you are borrowing</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-muted">
              <li>Search or filter by category, then open anything that looks right.</li>
              <li>Pick your dates. The total and any deposit are shown before you send anything.</li>
              <li>
                The owner approves or declines. Approved requests show the pickup point in My
                bookings.
              </li>
              <li>Pay the owner directly at pickup — CampusSwap does not touch the money.</li>
            </ul>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-bold text-ink">If you are lending</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-muted">
              <li>List the item with a photo, a price per day and a pickup point.</li>
              <li>Requests arrive under My bookings with the dates and a message.</li>
              <li>Approve the ones you want. Decline the rest — no explanation needed.</li>
              <li>Mark it picked up and returned so both reputations update.</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/browse" size="lg">
            Browse campus
            <ArrowRight aria-hidden />
          </ButtonLink>
          <ButtonLink href="/list-item" size="lg" variant="secondary">
            List an item
          </ButtonLink>
        </div>
      </PageShell>

      <Faq />
    </>
  );
}
