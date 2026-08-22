import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { PageShell } from "@/components/shared/page-shell";
import { Alert } from "@/components/ui/alert";
import { SAFETY_PILLARS } from "@/data/marketing";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Safety & trust",
  description: "How CampusSwap keeps the marketplace inside your campus and accountable.",
};

const RULES = [
  "Meet at the pickup point on the listing, not off campus.",
  "Check the item together before money changes hands — photograph it if it is expensive.",
  "Agree the deposit before pickup. It stays between the two of you.",
  "Return on the agreed date. If you need longer, message the owner instead of assuming.",
  "Never share your one-time sign-in code with anyone, including someone claiming to be support.",
];

export default function SafetyPage() {
  return (
    <PageShell
      eyebrow="Safety & trust"
      title="Why this stays inside the gate"
      description="A campus marketplace works because everyone in it can be found tomorrow morning. These are the rules that keep it that way."
      width="narrow"
    >
      <div className="grid gap-5 md:grid-cols-2">
        {SAFETY_PILLARS.map((pillar) => (
          <div key={pillar.title} className="card p-6">
            <h2 className="font-display text-[1.05rem] font-bold text-ink">{pillar.title}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{pillar.description}</p>
          </div>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-ink">Ground rules for every rental</h2>
        <ul className="mt-4 space-y-3">
          {RULES.map((rule) => (
            <li key={rule} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink-soft">
              <span
                className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500"
                aria-hidden
              />
              {rule}
            </li>
          ))}
        </ul>
      </section>

      <Alert tone="warning" title="Something went wrong with a rental?" className="mt-10">
        <p>
          Raise it from the booking first so both sides see the same record, then email{" "}
          <a
            className="font-semibold underline underline-offset-2"
            href={`mailto:${siteConfig.contactEmail}`}
          >
            {siteConfig.contactEmail}
          </a>
          . Repeated no-shows, damage or non-return cost a student their access to the marketplace.
        </p>
      </Alert>

      <p className="mt-8 flex items-start gap-2 text-xs leading-relaxed text-ink-faint">
        <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        CampusSwap connects students; it is not a party to the rental agreement and does not hold
        deposits or process payments. Settle the money directly and keep a record.
      </p>
    </PageShell>
  );
}
