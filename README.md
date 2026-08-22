# CampusSwap

An intra-campus rental marketplace. Students rent cameras, cycles, furniture, books and
appliances from other students **inside the same campus** — pickup is a five-minute walk, not a
courier.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS and Supabase.

---

## The one thing to understand first

**The app runs in two modes, and it decides which one automatically.**

| | Demo mode | Live mode |
|---|---|---|
| Trigger | No Supabase keys set | `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` set |
| Sign-in | One-click "demo student" button | Six-digit code emailed to an `@gim.ac.in` address |
| Data | 15 seed listings, in memory | Postgres, with row-level security |
| Persistence | Resets on redeploy / cold start | Permanent |
| Banner | Amber "Demo mode" strip at the top | None |

This means **you can push to GitHub and deploy to Vercel right now, with zero configuration, and
get a working site.** Add the Supabase keys whenever you are ready and the same deployment becomes
a real product. Nothing crashes in between — that was the bug in the previous version, where a
missing key threw inside `createClient()` and the login button did nothing.

---

## Quick start (local)

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. You are in demo mode — click **Sign in → Continue as a demo
student** and everything works: list an item, request a booking, approve it, mark it returned.

To run against a real database locally, copy `.env.example` to `.env.local` and fill it in
(see below), then restart the dev server. `NEXT_PUBLIC_*` values are inlined at build time, so a
running server will not pick up changes.

---

## Deploying to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "CampusSwap"
git branch -M main
git remote add origin https://github.com/<you>/campusswap.git
git push -u origin main
```

### 2. Import on Vercel

<https://vercel.com/new> → import the repo → **Deploy**. Framework preset is detected as Next.js;
no build settings need changing. The first deploy succeeds with no environment variables and gives
you a working demo-mode site.

### 3. Add Supabase (turns on real accounts and real data)

**a. Create the project** — <https://supabase.com/dashboard> → New project. Pick a region close to
your users (Mumbai / Singapore for India). Save the database password somewhere.

**b. Apply the schema** — Project → **SQL Editor** → New query → paste the whole of
[`supabase/schema.sql`](supabase/schema.sql) → **Run**. This creates every table, the row-level
security policies that enforce the campus boundary, the storage bucket for listing photos, the
`profiles` auto-creation trigger, and the GIM campus row. It is safe to run more than once.

**c. Confirm email sign-in is on** — Authentication → **Sign In / Providers** → Email. Turn on
**Enable email provider**; leave *Confirm email* on. No SMTP setup is needed to start — Supabase's
built-in sender is rate-limited (a few emails an hour) but fine for testing. For real use, add your
own SMTP under Project Settings → Authentication → SMTP Settings, or students will hit the limit.

**d. Set the redirect URLs** — Authentication → **URL Configuration**:

- Site URL: `https://<your-app>.vercel.app`
- Redirect URLs: add `https://<your-app>.vercel.app/auth/callback` and
  `http://localhost:3000/auth/callback`

**e. Copy the keys** — Project Settings → **API**: the *Project URL* and the *anon public* key.

**f. Add them to Vercel** — Project → Settings → **Environment Variables**, for all environments:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon public key |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-app>.vercel.app` |
| `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS` | `gim.ac.in` |
| `NEXT_PUBLIC_CAMPUS_NAME` | `Goa Institute of Management` |

**g. Redeploy** — Deployments → ⋯ → Redeploy. The amber banner disappears. Sign in with a real
`@gim.ac.in` address and you will get a six-digit code by email.

**h. (Optional) Seed some inventory** — sign in once so your profile exists, then run
[`supabase/seed.sql`](supabase/seed.sql) in the SQL editor after changing the email at the top to
your own. It creates the 15 demo listings under your account so the site is not empty on day one.

> **If your institute domain is not `gim.ac.in`**, change it in *both* places: the
> `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS` variable **and** the `allowed_email_domains` array on the
> campus row in `supabase/schema.sql`. They must agree — the app checks one and the database
> checks the other.

---

## Environment variables

Everything is optional. See [`.env.example`](.env.example).

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `VERCEL_URL`, else localhost | Canonical URL for metadata and sitemap |
| `NEXT_PUBLIC_SUPABASE_URL` | — | Turns on live mode |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | — | Turns on live mode |
| `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS` | `gim.ac.in` | Comma-separated, no `@` |
| `NEXT_PUBLIC_CAMPUS_NAME` | Goa Institute of Management | Display name |

A placeholder value like `<project-ref>` is treated as unset — the URL has to actually parse before
live mode switches on.

---

## What it does

**Public** — landing page, browse with search / category / price / sort filters, listing detail
pages with SEO metadata, how-it-works, safety, sitemap and robots.

**Signed in** — list an item (with photo upload to Supabase Storage), request a booking for a date
range, owner approves or declines, both sides track state through picked-up and returned, edit your
profile, remove your listings.

**Enforced server-side** — the campus boundary, ownership on every write, no self-booking, no
overlapping bookings on the same item, and a state machine that only permits legal status
transitions. The UI never decides any of it; row-level security means a hand-crafted API call
cannot cross a campus either.

---

## Project structure

```
src/
├─ app/                    Routes (App Router)
│  ├─ page.tsx             Landing
│  ├─ browse/              Search + filters
│  ├─ listing/[slug]/      Detail + booking form
│  ├─ list-item/           Create a listing
│  ├─ bookings/            Requests in and out
│  ├─ account/             Profile + your listings
│  ├─ login/               Email OTP sign-in
│  └─ auth/callback/       Magic-link fallback
├─ actions/                Server actions (all mutations)
├─ server/                 Server-only data access; branches demo ↔ Supabase
├─ components/             ui/ · layout/ · listings/ · bookings/ · marketing/
├─ lib/supabase/           Browser, server and middleware clients
├─ config/env.ts           Validated environment, mode detection
├─ data/                   Seed campuses, listings, marketing copy
└─ middleware.ts           Session refresh + protected-route guard
supabase/
├─ schema.sql              Tables, RLS, triggers, storage — run this first
└─ seed.sql                Optional demo inventory
```

Every read goes through `src/server/*`, every write through `src/actions/*`. Both check
`appMode` once and take either the Supabase path or the in-memory path — no component knows which
mode it is in.

---

## Scripts

```bash
npm run dev        # dev server
npm run build      # production build (must pass before you deploy)
npm start          # serve the production build
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
```

---

## Known limits

- **Payments are out of scope.** Renters pay owners directly at pickup; the app records the amount
  and the deposit but never handles money.
- **Reviews are displayed, not yet collected.** Ratings on seed listings are static; the
  `bookings` table has everything a review flow needs when you build it.
- **One live campus at a time.** The schema is multi-campus and the RLS is written for it, but only
  one campus row is marked `is_live`. Adding a second is a row plus an environment variable.
- **Demo-mode writes are per-server-instance.** That is the point of demo mode; connect Supabase
  for anything you want to keep.
