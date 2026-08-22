import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { PROTECTED_ROUTE_PREFIXES, AUTH_ROUTES } from "@/constants/navigation";
import { env } from "@/config/env";

const DEMO_COOKIE = "cs_demo_user";

/**
 * Two jobs:
 *  1. Refresh the Supabase auth cookie so server components see a live session.
 *  2. Bounce anonymous visitors off protected routes before they render.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  let response: NextResponse;
  let isAuthenticated: boolean;

  if (env.supabaseConfigured) {
    const result = await updateSession(request);
    response = result.response;
    isAuthenticated = result.isAuthenticated;
  } else {
    response = NextResponse.next({ request });
    isAuthenticated = Boolean(request.cookies.get(DEMO_COOKIE)?.value);
  }

  const isProtected = PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = AUTH_ROUTES.login;
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    /**
     * Everything except static assets and files with an extension.
     * Keeping images out of middleware matters for cold-start latency.
     */
    "/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|txt|xml|webmanifest)$).*)",
  ],
};
