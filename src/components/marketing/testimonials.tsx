import { Quote } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { Avatar } from "@/components/ui/avatar";
import { TESTIMONIALS } from "@/data/marketing";

export function Testimonials() {
  return (
    <section className="container-page py-16">
      <SectionHeading
        eyebrow="From campus"
        title="What students actually say"
        align="center"
      />

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <figure key={t.name} className="card flex flex-col p-6">
            <Quote className="size-6 text-brand-500/40" aria-hidden />
            <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-ink-soft">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
              <Avatar name={t.name} src={t.avatarUrl} size={36} />
              <div>
                <p className="text-sm font-bold text-ink">{t.name}</p>
                <p className="text-xs text-ink-muted">{t.detail}</p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
