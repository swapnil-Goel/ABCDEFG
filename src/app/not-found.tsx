import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-5 text-section text-ink">That page is not on campus</h1>
      <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-ink-muted">
        The listing may have been taken down, or the link is wrong. Everything currently available is
        one click away.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/browse">Browse campus</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          Go home
        </ButtonLink>
      </div>
    </div>
  );
}
