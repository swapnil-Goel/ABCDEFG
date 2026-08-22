"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-6xl font-extrabold text-brand-600">Oops</p>
      <h1 className="mt-5 text-section text-ink">Something broke on our side</h1>
      <p className="mt-3 max-w-md text-[0.98rem] leading-relaxed text-ink-muted">
        The page could not finish loading. Trying again usually fixes it — if it does not, head back
        to browse.
      </p>
      {error.digest ? (
        <p className="mt-3 font-mono text-xs text-ink-faint">Reference: {error.digest}</p>
      ) : null}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>
          <RotateCw aria-hidden />
          Try again
        </Button>
        <ButtonLink href="/browse" variant="secondary">
          Back to browse
        </ButtonLink>
      </div>
    </div>
  );
}
