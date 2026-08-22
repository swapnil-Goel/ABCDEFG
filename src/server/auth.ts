import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSupabase } from "@/lib/supabase/server";
import { env, appMode } from "@/config/env";
import { HOME_CAMPUS } from "@/data/campuses";
import { AUTH_ROUTES } from "@/constants/navigation";
import type { ProfileRow } from "@/types/database";
import type { UserProfile } from "@/types/user";

export const DEMO_COOKIE = "cs_demo_user";

export interface DemoIdentity {
  id: string;
  name: string;
  email: string;
}

export function encodeDemoIdentity(identity: DemoIdentity): string {
  return Buffer.from(JSON.stringify(identity), "utf8").toString("base64url");
}

export function decodeDemoIdentity(value: string): DemoIdentity | null {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      typeof (parsed as DemoIdentity).id === "string" &&
      typeof (parsed as DemoIdentity).email === "string"
    ) {
      const d = parsed as DemoIdentity;
      return { id: d.id, email: d.email, name: d.name || d.email.split("@")[0] || "Student" };
    }
  } catch {
    /* malformed cookie — treat as signed out */
  }
  return null;
}

function mapProfile(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    avatarUrl: row.avatar_url,
    campusId: row.campus_id,
    hostelLabel: row.hostel_label,
    phone: row.phone,
    role: row.role,
    verification: row.verification,
    createdAt: row.created_at,
  };
}

/**
 * The signed-in student, or null.
 *
 * Live mode reads the Supabase session and joins `profiles`. If the profile row
 * is missing (for example the sign-up trigger was never installed) it is created
 * on demand through `ensure_profile()` so a user is never stuck half-registered.
 */
export async function getCurrentUser(): Promise<UserProfile | null> {
  if (appMode === "demo") {
    const store = await cookies();
    const raw = store.get(DEMO_COOKIE)?.value;
    if (!raw) return null;
    const identity = decodeDemoIdentity(raw);
    if (!identity) return null;
    return {
      id: identity.id,
      fullName: identity.name,
      email: identity.email,
      avatarUrl: null,
      campusId: HOME_CAMPUS.id,
      hostelLabel: null,
      phone: null,
      role: "student",
      verification: "verified",
      createdAt: new Date().toISOString(),
    };
  }

  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profile) return mapProfile(profile as ProfileRow);

  // No profile yet — self-heal, then read it back once.
  await supabase.rpc("ensure_profile");
  const { data: healed } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return healed ? mapProfile(healed as ProfileRow) : null;
}

/** Same as getCurrentUser, but sends anonymous visitors to /login. */
export async function requireUser(returnTo?: string): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    const target = returnTo ? `?next=${encodeURIComponent(returnTo)}` : "";
    redirect(`${AUTH_ROUTES.login}${target}`);
  }
  return user;
}

export function allowedDomainsSentence(): string {
  const domains = env.allowedEmailDomains.map((d) => `@${d}`);
  if (domains.length === 1) return domains[0]!;
  return `${domains.slice(0, -1).join(", ")} or ${domains.at(-1)}`;
}
