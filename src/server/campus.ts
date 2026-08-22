import "server-only";

import { cache } from "react";
import { getServerSupabase } from "@/lib/supabase/server";
import { appMode } from "@/config/env";
import { CAMPUSES, HOME_CAMPUS } from "@/data/campuses";
import type { CampusRow } from "@/types/database";
import type { Campus } from "@/types/campus";

function mapCampus(row: CampusRow): Campus {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.short_name,
    city: row.city,
    state: row.state,
    allowedEmailDomains: row.allowed_email_domains,
    isLive: row.is_live,
    stats: {
      students: row.students_count,
      activeListings: 0,
      avgResponseMinutes: row.avg_response_minutes,
    },
  };
}

/**
 * The campus this deployment serves.
 *
 * In demo mode this is the seed constant. Against a real database the id is a
 * UUID, so every campus-scoped query must resolve it here first — passing the
 * seed string "cmp_gim" to Postgres would be an invalid uuid and return nothing.
 *
 * `cache()` makes this a single query per request no matter how many callers.
 */
export const getHomeCampus = cache(async (): Promise<Campus> => {
  if (appMode === "demo") return HOME_CAMPUS;

  const supabase = await getServerSupabase();
  if (!supabase) return HOME_CAMPUS;

  const { data, error } = await supabase
    .from("campuses")
    .select("*")
    .eq("slug", HOME_CAMPUS.slug)
    .maybeSingle();

  if (!error && data) return mapCampus(data as CampusRow);

  // Fall back to whichever campus is marked live.
  const { data: live } = await supabase
    .from("campuses")
    .select("*")
    .eq("is_live", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (live) return mapCampus(live as CampusRow);

  console.error(
    "[campus] No campus row found. Has supabase/schema.sql been run on this project?",
  );
  return HOME_CAMPUS;
});

export const getCampuses = cache(async (): Promise<Campus[]> => {
  if (appMode === "demo") return CAMPUSES;

  const supabase = await getServerSupabase();
  if (!supabase) return CAMPUSES;

  const { data } = await supabase.from("campuses").select("*").order("is_live", { ascending: false });
  const rows = (data ?? []) as CampusRow[];
  return rows.length > 0 ? rows.map(mapCampus) : CAMPUSES;
});
