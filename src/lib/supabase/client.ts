"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { env } from "@/config/env";

export type TypedSupabaseClient = SupabaseClient<Database>;

let cached: TypedSupabaseClient | null = null;

/**
 * Browser Supabase client.
 *
 * Returns `null` when the project is not configured instead of throwing, so the
 * UI can render a "demo mode" state rather than a blank page. Every caller must
 * handle the null.
 */
export function getBrowserSupabase(): TypedSupabaseClient | null {
  if (!env.supabaseConfigured) return null;
  if (!cached) {
    cached = createBrowserClient<Database>(env.supabaseUrl, env.supabaseAnonKey);
  }
  return cached;
}
