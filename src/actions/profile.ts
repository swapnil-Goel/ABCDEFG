"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getServerSupabase } from "@/lib/supabase/server";
import { appMode } from "@/config/env";
import { requireUser, DEMO_COOKIE, encodeDemoIdentity } from "@/server/auth";
import type { FormState } from "./form-state";

export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser("/account");

  const fullName = String(formData.get("fullName") ?? "").trim().slice(0, 60);
  const hostelLabel = String(formData.get("hostelLabel") ?? "").trim().slice(0, 80) || null;
  const phoneRaw = String(formData.get("phone") ?? "").trim().slice(0, 20);
  const phone = phoneRaw || null;

  if (fullName.length < 2) {
    return { ok: false, error: "Enter your full name.", fieldErrors: { fullName: "Required." } };
  }
  if (phone && !/^[\d+\-\s()]{6,20}$/.test(phone)) {
    return { ok: false, error: "That phone number does not look right.", fieldErrors: { phone: "Digits only." } };
  }

  if (appMode === "demo") {
    const store = await cookies();
    store.set(DEMO_COOKIE, encodeDemoIdentity({ id: user.id, name: fullName, email: user.email }), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  } else {
    const supabase = await getServerSupabase();
    if (!supabase) return { ok: false, error: "Database unavailable." };

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, hostel_label: hostelLabel, phone })
      .eq("id", user.id);

    if (error) {
      console.error("[profile] update failed:", error.message);
      return { ok: false, error: "Could not save your profile. Please try again." };
    }
  }

  revalidatePath("/account", "layout");
  return { ok: true, notice: "Profile saved." };
}
