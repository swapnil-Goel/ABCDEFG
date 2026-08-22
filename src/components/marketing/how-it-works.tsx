import { SectionHeading } from "@/components/ui/section-heading";
import { HOW_IT_WORKS } from "@/data/marketing";

export function HowItWorks({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? "" : "border-y border-line bg-surface py-16"}>
      <div className={compact ? "" : "container-page"}>
        {!compact ? (
          <SectionHeading
            eyebrow="How it works"
            title="Four steps, one campus"
            description="From verifying your email to handing the item back — the whole loop takes less effort than a WhatsApp group thread."
            align="center"
          />
        ) : null}

        <ol className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-4 ${compact ? "" : "mt-10"}`}>
          {HOW_IT_WORKS.map((step) => (
            <li key={step.step} className="card relative p-6">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-600 font-display text-sm font-extrabold text-white">
                {step.step}
              </span>
              <h3 className="mt-4 text-[1.02rem] font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
