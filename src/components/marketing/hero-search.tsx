"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";

const SUGGESTIONS = ["Camera", "Cycle", "Projector", "Study chair", "Calculator"];

export function HeroSearch() {
  const router = useRouter();
  const [term, setTerm] = useState("");

  function go(value: string) {
    const q = value.trim();
    router.push(q ? `/browse?q=${encodeURIComponent(q)}` : "/browse");
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(term);
        }}
        className="flex flex-col gap-2 rounded-2xl border border-line bg-elevated p-2 shadow-lift sm:flex-row"
        role="search"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-[1.05rem] -translate-y-1/2 text-ink-faint"
            aria-hidden
          />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="What do you need this week?"
            aria-label="Search for an item to rent"
            className="h-12 w-full rounded-xl bg-transparent pl-11 pr-3 text-[0.95rem] text-ink placeholder:text-ink-faint focus:outline-none"
          />
        </div>
        <Button type="submit" size="lg" className="sm:w-auto">
          Search campus
        </Button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink-faint">Popular:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => go(s)}
            className="rounded-full border border-line bg-elevated px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-brand-400 hover:text-brand-600"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
