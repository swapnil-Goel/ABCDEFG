import * as React from "react";
import { cn } from "@/lib/utils";

export function PageShell({
  eyebrow,
  title,
  description,
  children,
  className,
  width = "wide",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
  width?: "wide" | "narrow";
}) {
  return (
    <div className={cn("container-page py-10 sm:py-14", className)}>
      <header className={cn(width === "narrow" && "max-w-2xl")}>
        {eyebrow ? (
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-section text-ink">{title}</h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-[1rem] leading-relaxed text-ink-muted">{description}</p>
        ) : null}
      </header>
      {children ? <div className="mt-8">{children}</div> : null}
    </div>
  );
}
