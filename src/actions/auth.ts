"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getServerSupabase } from "@/lib/supabase/server";
import { appMode, isAllowedEmail } from "@/config/env";
import { DEMO_COOKIE, encodeDemoIdentity, allowedDomainsSentence } from "@/server/auth";
import { AUTH_ROUTES } from "@/constants/navigation";
import type { AuthState } from "./form-state";

function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  // Only same-origin absolute paths — never an open redirect.
  return next.startsWith("/") && !next.startsWith("//") ? next : AUTH_ROUTES.afterLogin;
}

function readEmail(formData: FormData): string {
  return String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
}

/** Step 1 — send the six-digit code to the institute inbox. */
export async function requestOtpAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = readEmail(formData);

  if (!email || !email.includes("@")) {
    return { step: "email", email, error: "Enter your institute email address." };
  }
  if (!isAllowedEmail(email)) {
    return {
      step: "email",
      email,
      error: `CampusSwap is open to ${allowedDomainsSentence()} addresses only.`,
    };
  }

  if (appMode === "demo") {
    return {
      step: "email",
      email,
      error:
        "This deployment has no database attached yet, so no email can be sent. Use the demo sign-in below, or add your Supabase keys to switch on real accounts.",
    };
  }

  const supabase = await getServerSupabase();
  if (!supabase) {
    return { step: "email", email, error: "Authentication is not configured on this deployment." };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true },
  });

  if (error) {
    return { step: "email", email, error: error.message };
  }

  return {
    step: "code",
    email,
    notice: `We sent a six-digit code to ${email}. It expires in 10 minutes.`,
  };
}

/** Step 2 — exchange the code for a session. */
export async function verifyOtpAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = readEmail(formData);
  const token = String(formData.get("token") ?? "").replace(/\D/g, "");
  const next = safeNext(formData.get("next"));

  if (token.length !== 6) {
    return { step: "code", email, error: "Enter the six-digit code from your email." };
  }

  const supabase = await getServerSupabase();
  if (!supabase) {
    return { step: "code", email, error: "Authentication is not configured on this deployment." };
  }

  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });

  if (error) {
    return {
      step: "code",
      email,
      error:
        error.message.toLowerCase().includes("expired") || error.message.includes("invalid")
          ? "That code is wrong or has expired. Request a new one."
          : error.message,
    };
  }

  // Make sure the profile row exists before the first protected page renders.
  await supabase.rpc("ensure_profile");

  revalidatePath("/", "layout");
  redirect(next);
}

/** Demo-mode sign-in — no email, no database, clearly labelled in the UI. */
export async function startDemoSessionAction(formData: FormData): Promise<void> {
  const rawEmail = readEmail(formData);
  const email = rawEmail || "demo.student@gim.ac.in";
  const namePart = email.split("@")[0] ?? "demo student";
  const name = namePart
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 40);

  const store = await cookies();
  store.set(
    DEMO_COOKIE,
    encodeDemoIdentity({ id: `demo_${Buffer.from(email).toString("hex").slice(0, 12)}`, name, email }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    },
  );

  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  if (appMode === "demo") {
    const store = await cookies();
    store.delete(DEMO_COOKIE);
  } else {
    const supabase = await getServerSupabase();
    await supabase?.auth.signOut();
  }
  revalidatePath("/", "layout");
  redirect(AUTH_ROUTES.afterLogout);
}
