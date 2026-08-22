"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

/** Runs before paint in layout.tsx so the first frame is already themed. */
export const themeInitScript = `
(function(){
  try {
    var stored = localStorage.getItem('cs-theme');
    var dark = stored ? stored === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
`;

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("cs-theme", next);
    } catch {
      /* private mode — the toggle still works for this page view */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={mounted ? `Switch to ${theme === "dark" ? "light" : "dark"} mode` : "Toggle theme"}
      className={
        "inline-flex size-10 items-center justify-center rounded-xl border border-line " +
        "text-ink-muted transition-colors hover:border-brand-400 hover:text-brand-600 " +
        (className ?? "")
      }
    >
      {mounted && theme === "dark" ? (
        <Sun className="size-[1.05rem]" aria-hidden />
      ) : (
        <Moon className="size-[1.05rem]" aria-hidden />
      )}
    </button>
  );
}
