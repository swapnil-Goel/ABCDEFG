import { ChevronDown } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { FAQS } from "@/data/marketing";

export function Faq() {
  return (
    <section className="border-y border-line bg-surface py-16">
      <div className="container-page max-w-3xl">
        <SectionHeading eyebrow="FAQ" title="The questions everyone asks" align="center" />

        <div className="mt-10 space-y-3">
          {FAQS.map((item) => (
            <details
              key={item.question}
              className="group card overflow-hidden [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-4 p-5 text-left text-[0.98rem] font-bold text-ink">
                {item.question}
                <ChevronDown
                  className="size-5 shrink-0 text-ink-faint transition-transform duration-300 group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="px-5 pb-5 text-[0.93rem] leading-relaxed text-ink-muted">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
