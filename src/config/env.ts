/**
 * Runtime configuration.
 *
 * Every value is read through a *static* `process.env.NEXT_PUBLIC_*` reference so
 * Next.js can inline it into the client bundle at build time. Nothing here throws:
 * a missing Supabase key downgrades the app to demo mode instead of crashing the
 * build or the browser.
 */

const raw = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  allowedDomains: process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS,
  campusName: process.env.NEXT_PUBLIC_CAMPUS_NAME,
};

function clean(value: string | undefined): string {
  const v = (value ?? "").trim();
  if (!v || v.startsWith("<") || v === "undefined" || v === "null") return "";
  return v;
}

const supabaseUrl = clean(raw.supabaseUrl);
const supabaseAnonKey = clean(raw.supabaseAnonKey);

/** A URL is only usable if it actually parses — placeholders must not slip through. */
function isUsableUrl(value: string): boolean {
  if (!value) return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function resolveSiteUrl(): string {
  const explicit = clean(raw.siteUrl);
  if (isUsableUrl(explicit)) return explicit.replace(/\/$/, "");
  // Vercel injects this for every deployment (server-side only).
  const vercel = clean(process.env.VERCEL_URL);
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

const allowedEmailDomains = (clean(raw.allowedDomains) || "gim.ac.in")
  .split(",")
  .map((d) => d.trim().toLowerCase().replace(/^@/, ""))
  .filter(Boolean);

export const env = {
  siteUrl: resolveSiteUrl(),
  supabaseUrl,
  supabaseAnonKey,
  /** True only when both Supabase values are present AND the URL parses. */
  supabaseConfigured: isUsableUrl(supabaseUrl) && supabaseAnonKey.length > 20,
  /** Email domains allowed to create an account. */
  allowedEmailDomains,
  campusName: clean(raw.campusName) || "Goa Institute of Management",
} as const;

/** `demo` = no database attached; the app runs on seed data and resets. */
export type AppMode = "live" | "demo";

export const appMode: AppMode = env.supabaseConfigured ? "live" : "demo";

export function isAllowedEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split("@")[1];
  if (!domain) return false;
  return env.allowedEmailDomains.includes(domain);
}

export const allowedDomainsLabel = env.allowedEmailDomains
  .map((d) => `@${d}`)
  .join(" or ");
