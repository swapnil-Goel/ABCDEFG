import { TRUST_SIGNALS } from "@/constants/trust";

export function TrustStrip() {
  return (
    <section className="container-page py-6">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {TRUST_SIGNALS.map(({ title, caption, icon: Icon }) => (
          <li key={title} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600">
              <Icon className="size-[1.05rem]" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[0.82rem] font-bold text-ink">{title}</p>
              <p className="truncate text-[0.72rem] text-ink-muted">{caption}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
