import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { env } from "@/config/env";

/**
 * Refreshes the Supabase auth cookie on every request and reports whether a
 * session exists. Must run in middleware — Server Components cannot write
 * cookies, so this is the only place the refreshed token can be persisted.
 */
export async function updateSession(request: NextRequest): Promise<{
  response: NextResponse;
  isAuthenticated: boolean;
}> {
  let response = NextResponse.next({ request });

  if (!env.supabaseConfigured) {
    return { response, isAuthenticated: false };
  }

  const supabase = createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // getUser() revalidates the token against Supabase — getSession() does not.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, isAuthenticated: Boolean(user) };
}
