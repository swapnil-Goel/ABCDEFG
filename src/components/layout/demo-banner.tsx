import { Database } from "lucide-react";
import { appMode } from "@/config/env";

/**
 * Rendered only when no Supabase project is attached. It is deliberately
 * unmissable — a deploy running on seed data should never look like production.
 */
export function DemoBanner() {
  if (appMode !== "demo") return null;

  return (
    <div className="border-b border-warning/25 bg-warning/10">
      <p className="container-page flex items-center justify-center gap-2 py-2 text-center text-xs font-medium text-warning">
        <Database className="size-3.5 shrink-0" aria-hidden />
        <span>
          Demo mode — no database connected. Sign-in, listings and bookings all work, but data
          resets. Add your Supabase keys to switch on real accounts.
        </span>
      </p>
    </div>
  );
}
