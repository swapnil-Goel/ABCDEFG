import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "./login-form";
import { Logo } from "@/components/shared/logo";
import { getCurrentUser, allowedDomainsSentence } from "@/server/auth";
import { appMode } from "@/config/env";
import { HOME_CAMPUS } from "@/data/campuses";
import { AUTH_ROUTES } from "@/constants/navigation";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to CampusSwap with your institute email.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const ERROR_COPY: Record<string, string> = {
  domain_not_allowed: `That account is not on an approved campus domain. CampusSwap is open to ${allowedDomainsSentence()} addresses only.`,
  no_email: "The sign-in provider did not return an email address for that account.",
  exchange_failed: "We could not complete that sign-in link. Request a fresh code below.",
  expired: "That link has expired. Request a new code below.",
};

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;

  const user = await getCurrentUser();
  const nextRaw = typeof params.next === "string" ? params.next : "";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : AUTH_ROUTES.afterLogin;

  if (user) redirect(next);

  const errorKey = typeof params.error === "string" ? params.error : "";
  const initialError = errorKey ? (ERROR_COPY[errorKey] ?? "Sign-in failed. Please try again.") : undefined;

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-14">
      <div className="w-full max-w-md">
        <div className="card p-7 sm:p-9">
          <div className="flex justify-center">
            <Logo />
          </div>

          <h1 className="mt-7 text-center font-display text-2xl font-extrabold text-ink">
            Sign in to CampusSwap
          </h1>
          <p className="mt-2 text-center text-sm leading-relaxed text-ink-muted">
            {HOME_CAMPUS.name} students only. We send a one-time code to your institute inbox —
            no password to remember or leak.
          </p>

          <div className="mt-7">
            <LoginForm
              next={next}
              demoMode={appMode === "demo"}
              domainsLabel={allowedDomainsSentence()}
              initialError={initialError}
            />
          </div>
        </div>

        <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-ink-faint">
          <ShieldCheck className="size-3.5" aria-hidden />
          Your email is used to verify enrolment and nothing else.
        </p>
      </div>
    </div>
  );
}
