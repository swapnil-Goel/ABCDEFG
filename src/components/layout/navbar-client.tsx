"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, Menu, Plus, User as UserIcon, X } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "./theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { PRIMARY_NAV } from "@/constants/navigation";
import { signOutAction } from "@/actions/auth";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/user";

interface NavbarClientProps {
  user: Pick<UserProfile, "id" | "fullName" | "email" | "avatarUrl"> | null;
  campusLabel: string;
}

export function NavbarClient({ user, campusLabel }: NavbarClientProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything on navigation.
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function onDocClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const visibleNav = PRIMARY_NAV.filter((item) => !item.protected || user);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-shadow duration-300",
        scrolled ? "glass shadow-card" : "border-b border-transparent bg-canvas",
      )}
    >
      <nav className="container-page flex h-[4.25rem] items-center gap-4" aria-label="Main">
        <Logo />

        <span className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-ink-muted lg:inline-flex">
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
          {campusLabel}
        </span>

        <ul className="ml-auto hidden items-center gap-1 md:flex">
          {visibleNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-[0.9rem] font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-brand-500/10 text-brand-700"
                    : "text-ink-soft hover:bg-brand-500/[0.07] hover:text-brand-600",
                )}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2 md:ml-2">
          <ThemeToggle className="hidden sm:inline-flex" />

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-xl border border-line py-1.5 pl-1.5 pr-2.5 transition-colors hover:border-brand-400"
              >
                <Avatar name={user.fullName} src={user.avatarUrl} size={28} />
                <span className="hidden max-w-[7rem] truncate text-sm font-semibold text-ink sm:block">
                  {user.fullName.split(" ")[0]}
                </span>
                <ChevronDown className="size-4 text-ink-faint" aria-hidden />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+0.6rem)] w-60 overflow-hidden rounded-2xl border border-line bg-elevated shadow-lift"
                >
                  <div className="border-b border-line px-4 py-3">
                    <p className="truncate text-sm font-bold text-ink">{user.fullName}</p>
                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                  </div>
                  <Link
                    href="/account"
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-soft hover:bg-brand-500/10 hover:text-brand-700"
                  >
                    <UserIcon className="size-4" aria-hidden /> My account
                  </Link>
                  <Link
                    href="/list-item"
                    role="menuitem"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-soft hover:bg-brand-500/10 hover:text-brand-700"
                  >
                    <Plus className="size-4" aria-hidden /> List an item
                  </Link>
                  <form action={signOutAction} className="border-t border-line">
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-danger hover:bg-danger/10"
                    >
                      <LogOut className="size-4" aria-hidden /> Sign out
                    </button>
                  </form>
                </div>
              ) : null}
            </div>
          ) : (
            <ButtonLink href="/login" size="sm" className="hidden sm:inline-flex">
              Sign in
            </ButtonLink>
          )}

          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-line text-ink-soft md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <div id="mobile-nav" className="border-t border-line bg-canvas md:hidden">
          <ul className="container-page flex flex-col py-2">
            {visibleNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "block rounded-lg px-3 py-3 text-[0.95rem] font-medium",
                    isActive(item.href) ? "bg-brand-500/10 text-brand-700" : "text-ink-soft",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 flex items-center gap-2 px-3 pb-3">
              <ThemeToggle />
              {!user ? (
                <ButtonLink href="/login" size="sm" block>
                  Sign in
                </ButtonLink>
              ) : null}
            </li>
          </ul>
        </div>
      ) : null}
    </header>
  );
}
