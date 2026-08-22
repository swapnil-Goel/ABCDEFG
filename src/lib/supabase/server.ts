import "server-only";

import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";
import { env } from "@/config/env";

export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Server Supabase client bound to the request's cookies.
 *
 * Returns `null` in demo mode. Cookie writes are wrapped because Server
 * Components are not allowed to set cookies — middleware refreshes the session
 * instead, which is the documented pattern.
 */
export async function getServerSupabase(): Promise<TypedSupabaseClient | null> {
  if (!env.supabaseConfigured) return null;

  const cookieStore = await cookies();

  return createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component — middleware handles the refresh.
        }
      },
    },
  });
}
