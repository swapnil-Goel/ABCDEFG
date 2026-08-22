import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { getServerSupabase } from "@/lib/supabase/server";
import { isAllowedEmail } from "@/config/env";
import { AUTH_ROUTES } from "@/constants/navigation";

/**
 * Handles the magic-link / email-confirmation callback.
 *
 * The primary sign-in path is the six-digit code entered on /login, which never
 * reaches this route. This exists so links in Supabase's default email templates
 * also work, and so a stale link fails with a readable message instead of a 404.
 */
function back(origin: string, reason?: string, next?: string) {
  const url = new URL(AUTH_ROUTES.login, origin);
  if (reason) url.searchParams.set("error", reason);
  if (next) url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;

  const nextRaw = url.searchParams.get("next") ?? AUTH_ROUTES.afterLogin;
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : AUTH_ROUTES.afterLogin;

  if (url.searchParams.get("error_description") || url.searchParams.get("error")) {
    return back(origin, "exchange_failed", next);
  }

  const supabase = await getServerSupabase();
  if (!supabase) return back(origin, "exchange_failed", next);

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return back(origin, "exchange_failed", next);
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) return back(origin, "expired", next);
  } else {
    return back(origin, undefined, next);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const email = (
    user?.email ??
    (user?.user_metadata?.email as string | undefined) ??
    ""
  ).toLowerCase();

  if (!email) {
    await supabase.auth.signOut();
    return back(origin, "no_email", next);
  }
  if (!isAllowedEmail(email)) {
    await supabase.auth.signOut();
    return back(origin, "domain_not_allowed", next);
  }

  // Guarantees a profiles row exists before the first protected page renders.
  await supabase.rpc("ensure_profile");

  return NextResponse.redirect(new URL(next, origin));
}
