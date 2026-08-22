"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getServerSupabase } from "@/lib/supabase/server";
import { appMode } from "@/config/env";
import { requireUser } from "@/server/auth";
import { demoStore } from "@/server/demo-store";
import { getListingById } from "@/server/listings";
import { slugify } from "@/lib/utils";
import { CATEGORY_IDS, type CategoryId } from "@/constants/categories";
import { CATEGORY_IMAGE, LISTING_IMAGE_BUCKET } from "@/constants/category-images";
import type { Listing } from "@/types/listing";
import type { FormState } from "./form-state";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const listingSchema = z.object({
  title: z.string().trim().min(3, "Give the item a clear name.").max(80, "Keep the title under 80 characters."),
  description: z
    .string()
    .trim()
    .min(20, "Describe the item in at least 20 characters — condition, what's included, any rules.")
    .max(1200, "Keep the description under 1200 characters."),
  categoryId: z.enum(CATEGORY_IDS),
  locationLabel: z
    .string()
    .trim()
    .min(3, "Where on campus is pickup? e.g. Mandovi Block, Room 312.")
    .max(80),
  pricePerDay: z
    .number({ invalid_type_error: "Enter a price per day." })
    .int("Use whole rupees.")
    .min(0, "Price cannot be negative.")
    .max(100_000, "That price looks like a typo."),
  deposit: z
    .number()
    .int("Use whole rupees.")
    .min(0, "Deposit cannot be negative.")
    .max(500_000, "That deposit looks like a typo.")
    .nullable(),
});

function toNumber(value: FormDataEntryValue | null): number {
  const n = Number(String(value ?? "").trim());
  return Number.isFinite(n) ? n : Number.NaN;
}

function flatten(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** Appends -2, -3 … until the slug is free inside this campus. */
async function uniqueSlug(campusId: string, base: string): Promise<string> {
  const supabase = await getServerSupabase();
  if (!supabase) {
    const taken = new Set(demoStore.listings().map((l) => l.slug));
    if (!taken.has(base)) return base;
    let n = 2;
    while (taken.has(`${base}-${n}`)) n += 1;
    return `${base}-${n}`;
  }

  const { data } = await supabase
    .from("listings")
    .select("slug")
    .eq("campus_id", campusId)
    .like("slug", `${base}%`);

  const taken = new Set(((data ?? []) as { slug: string }[]).map((r) => r.slug));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

async function uploadImage(userId: string, file: File): Promise<string | null> {
  const supabase = await getServerSupabase();
  if (!supabase) return null;

  const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${userId}/${crypto.randomUUID()}.${ext || "jpg"}`;

  const { error } = await supabase.storage
    .from(LISTING_IMAGE_BUCKET)
    .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });

  if (error) {
    console.error("[listings] image upload failed:", error.message);
    return null;
  }

  const { data } = supabase.storage.from(LISTING_IMAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl || null;
}

export async function createListingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser("/list-item");

  const depositRaw = String(formData.get("deposit") ?? "").trim();

  const parsed = listingSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    locationLabel: formData.get("locationLabel"),
    pricePerDay: toNumber(formData.get("pricePerDay")),
    deposit: depositRaw === "" ? null : toNumber(formData.get("deposit")),
  });

  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: flatten(parsed.error) };
  }

  const input = parsed.data;
  const categoryId = input.categoryId as CategoryId;

  // Optional photo.
  let imageUrl = CATEGORY_IMAGE[categoryId];
  let notice: string | undefined;
  const file = formData.get("image");

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_IMAGE_BYTES) {
      return {
        ok: false,
        error: "That photo is over 4 MB. Compress it or pick a smaller one.",
        fieldErrors: { image: "Maximum size is 4 MB." },
      };
    }
    if (appMode === "demo") {
      notice = "Photo uploads need a connected database — a category illustration was used instead.";
    } else {
      const uploaded = await uploadImage(user.id, file);
      if (uploaded) {
        imageUrl = uploaded;
      } else {
        notice =
          "The photo could not be uploaded (check that the listing-images storage bucket exists), so a category illustration was used.";
      }
    }
  }

  const slug = await uniqueSlug(user.campusId, slugify(input.title));

  if (appMode === "demo") {
    const listing: Listing = {
      id: `lst_demo_${crypto.randomUUID().slice(0, 8)}`,
      slug,
      title: input.title,
      description: input.description,
      categoryId,
      campusId: user.campusId,
      locationLabel: input.locationLabel,
      pricePerDay: input.pricePerDay,
      deposit: input.deposit,
      imageUrl,
      availability: "available",
      availableFrom: null,
      rating: 0,
      reviewCount: 0,
      owner: {
        id: user.id,
        name: user.fullName,
        avatarUrl: user.avatarUrl,
        isVerified: true,
        rating: 0,
        totalRentals: 0,
      },
      isFeatured: false,
      createdAt: new Date().toISOString(),
    };
    demoStore.addListing(listing);
  } else {
    const supabase = await getServerSupabase();
    if (!supabase) return { ok: false, error: "Database unavailable." };

    const { error } = await supabase.from("listings").insert({
      campus_id: user.campusId,
      owner_id: user.id,
      slug,
      title: input.title,
      description: input.description,
      category_id: categoryId,
      location_label: input.locationLabel,
      price_per_day: input.pricePerDay,
      deposit: input.deposit,
      image_url: imageUrl,
      availability: "available",
    });

    if (error) {
      console.error("[listings] insert failed:", error.message);
      return {
        ok: false,
        error:
          "Could not save the listing. If this keeps happening, confirm the database schema has been applied.",
      };
    }
  }

  revalidatePath("/browse");
  revalidatePath("/account");
  revalidatePath("/");
  redirect(`/listing/${slug}?created=1${notice ? `&notice=${encodeURIComponent(notice)}` : ""}`);
}

export async function deleteListingAction(formData: FormData): Promise<void> {
  const user = await requireUser("/account");
  const id = String(formData.get("listingId") ?? "");
  if (!id) return;

  if (appMode === "demo") {
    demoStore.removeListing(id, user.id);
  } else {
    const listing = await getListingById(id);
    if (!listing || listing.owner.id !== user.id) return;
    const supabase = await getServerSupabase();
    await supabase?.from("listings").delete().eq("id", id).eq("owner_id", user.id);
  }

  revalidatePath("/browse");
  revalidatePath("/account");
  redirect("/account?removed=1");
}
