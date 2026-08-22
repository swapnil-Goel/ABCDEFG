import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { FOOTER_NAV } from "@/constants/navigation";
import { siteConfig } from "@/config/site";
import { HOME_CAMPUS } from "@/data/campuses";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            The rental marketplace that stops at your campus gate. Every listing, every renter and
            every review belongs to one campus — nothing crosses the boundary.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-line bg-elevated px-3 py-1.5 text-xs font-semibold text-ink-muted">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            Live at {HOME_CAMPUS.shortName}
          </p>
        </div>

        {FOOTER_NAV.map((group) => (
          <div key={group.title}>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">
              {group.title}
            </h3>
            <ul className="mt-4 space-y-2.5">
              {group.items.map((item) => (
                <li key={item.href + item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-muted transition-colors hover:text-brand-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. Built by students, for students.
          </p>
          <p>Made for {HOME_CAMPUS.name}.</p>
        </div>
      </div>
    </footer>
  );
}
