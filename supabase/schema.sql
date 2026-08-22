-- ===========================================================================
-- CampusSwap — full database schema.
--
-- Apply once, in the Supabase dashboard:
--   Project → SQL Editor → New query → paste this whole file → Run.
--
-- It is idempotent: running it twice is safe.
-- The campus boundary is enforced HERE, in row-level security, not in the UI.
-- ===========================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.campuses (
  id                    uuid primary key default gen_random_uuid(),
  slug                  text unique not null,
  name                  text not null,
  short_name            text not null,
  city                  text not null,
  state                 text not null,
  allowed_email_domains text[] not null default '{}',
  is_live               boolean not null default false,
  students_count        integer not null default 0,
  avg_response_minutes  integer not null default 0,
  created_at            timestamptz not null default now()
);

create table if not exists public.profiles (
  id            uuid primary key references auth.users on delete cascade,
  campus_id     uuid not null references public.campuses on delete restrict,
  full_name     text not null,
  email         text not null,
  avatar_url    text,
  hostel_label  text,
  phone         text,
  role          text not null default 'student'
                  check (role in ('student','campus_admin','platform_admin')),
  verification  text not null default 'verified'
                  check (verification in ('unverified','pending','verified')),
  rating        numeric(2,1) not null default 0,
  total_rentals integer not null default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.listings (
  id             uuid primary key default gen_random_uuid(),
  campus_id      uuid not null references public.campuses on delete cascade,
  owner_id       uuid not null references public.profiles on delete cascade,
  slug           text not null,
  title          text not null,
  description    text not null,
  category_id    text not null,
  location_label text not null,
  price_per_day  integer not null check (price_per_day >= 0),
  deposit        integer check (deposit >= 0),
  image_url      text not null,
  availability   text not null default 'available'
                   check (availability in ('available','booked','unlisted')),
  available_from date,
  is_featured    boolean not null default false,
  rating         numeric(2,1) not null default 0,
  review_count   integer not null default 0,
  created_at     timestamptz not null default now(),
  unique (campus_id, slug)
);

create table if not exists public.bookings (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references public.listings on delete cascade,
  renter_id    uuid not null references public.profiles on delete cascade,
  owner_id     uuid not null references public.profiles on delete cascade,
  campus_id    uuid not null references public.campuses on delete cascade,
  start_date   date not null,
  end_date     date not null,
  days         integer not null check (days > 0),
  total_amount integer not null check (total_amount >= 0),
  status       text not null default 'requested'
                 check (status in ('requested','approved','active','returned','declined','cancelled')),
  message      text,
  created_at   timestamptz not null default now(),
  check (end_date >= start_date),
  check (renter_id <> owner_id)
);

create table if not exists public.wishlists (
  user_id    uuid not null references public.profiles on delete cascade,
  listing_id uuid not null references public.listings on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

create index if not exists listings_campus_category_idx
  on public.listings (campus_id, category_id, created_at desc);
create index if not exists listings_owner_idx on public.listings (owner_id);
create index if not exists bookings_renter_idx on public.bookings (renter_id, created_at desc);
create index if not exists bookings_owner_idx  on public.bookings (owner_id, created_at desc);
create index if not exists bookings_listing_idx on public.bookings (listing_id, status);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

-- The campus of the signed-in student. SECURITY DEFINER so RLS on profiles
-- cannot recurse into itself while evaluating other policies.
create or replace function public.current_campus_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select campus_id from public.profiles where id = auth.uid()
$$;

-- Creates the profile row for the signed-in user if it does not exist yet.
-- Called by the app right after sign-in, so a user is never half-registered
-- even if the auth trigger below was not installed.
create or replace function public.ensure_profile()
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user     record;
  v_campus   uuid;
  v_existing public.profiles;
begin
  select * into v_existing from public.profiles where id = auth.uid();
  if found then
    return v_existing;
  end if;

  select id, email, raw_user_meta_data
    into v_user
    from auth.users
   where id = auth.uid();

  if not found or v_user.email is null then
    return null;
  end if;

  select id into v_campus
    from public.campuses
   where lower(split_part(v_user.email, '@', 2)) = any (allowed_email_domains)
   limit 1;

  if v_campus is null then
    raise exception 'No campus is registered for the domain %',
      split_part(v_user.email, '@', 2);
  end if;

  insert into public.profiles (id, campus_id, full_name, email, avatar_url, verification)
  values (
    v_user.id,
    v_campus,
    coalesce(
      nullif(v_user.raw_user_meta_data ->> 'full_name', ''),
      initcap(replace(split_part(v_user.email, '@', 1), '.', ' '))
    ),
    v_user.email,
    v_user.raw_user_meta_data ->> 'avatar_url',
    'verified'
  )
  on conflict (id) do nothing
  returning * into v_existing;

  return v_existing;
end;
$$;

grant execute on function public.ensure_profile() to authenticated;

-- Same thing, automatically, the moment a user is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_campus uuid;
begin
  if new.email is null then
    return new;
  end if;

  select id into v_campus
    from public.campuses
   where lower(split_part(new.email, '@', 2)) = any (allowed_email_domains)
   limit 1;

  if v_campus is null then
    return new; -- unknown domain: the app shows a waitlist state
  end if;

  insert into public.profiles (id, campus_id, full_name, email, avatar_url, verification)
  values (
    new.id,
    v_campus,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      initcap(replace(split_part(new.email, '@', 1), '.', ' '))
    ),
    new.email,
    new.raw_user_meta_data ->> 'avatar_url',
    'verified'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security — the campus boundary
-- ---------------------------------------------------------------------------

alter table public.campuses  enable row level security;
alter table public.profiles  enable row level security;
alter table public.listings  enable row level security;
alter table public.bookings  enable row level security;
alter table public.wishlists enable row level security;

-- Campuses are public: the signed-out marketing pages list them.
drop policy if exists "campuses are readable by everyone" on public.campuses;
create policy "campuses are readable by everyone"
  on public.campuses for select
  using (true);

-- Profiles: you can read anyone on your campus, but write only your own row.
drop policy if exists "profiles readable within your campus" on public.profiles;
create policy "profiles readable within your campus"
  on public.profiles for select
  to authenticated
  using (campus_id = public.current_campus_id());

drop policy if exists "insert your own profile" on public.profiles;
create policy "insert your own profile"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "update your own profile" on public.profiles;
create policy "update your own profile"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Listings: visible to your campus; only the owner may write.
drop policy if exists "listings visible within your campus" on public.listings;
create policy "listings visible within your campus"
  on public.listings for select
  to authenticated
  using (campus_id = public.current_campus_id());

-- Signed-out visitors can see listings of live campuses (the marketing pages).
drop policy if exists "public can read listings of live campuses" on public.listings;
create policy "public can read listings of live campuses"
  on public.listings for select
  to anon
  using (
    availability <> 'unlisted'
    and exists (
      select 1 from public.campuses c
       where c.id = listings.campus_id and c.is_live
    )
  );

drop policy if exists "owners insert their own listings" on public.listings;
create policy "owners insert their own listings"
  on public.listings for insert
  to authenticated
  with check (owner_id = auth.uid() and campus_id = public.current_campus_id());

drop policy if exists "owners update their own listings" on public.listings;
create policy "owners update their own listings"
  on public.listings for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and campus_id = public.current_campus_id());

drop policy if exists "owners delete their own listings" on public.listings;
create policy "owners delete their own listings"
  on public.listings for delete
  to authenticated
  using (owner_id = auth.uid());

-- Bookings: only the two parties involved can see or change one.
drop policy if exists "bookings visible to the parties" on public.bookings;
create policy "bookings visible to the parties"
  on public.bookings for select
  to authenticated
  using (renter_id = auth.uid() or owner_id = auth.uid());

drop policy if exists "renters create their own bookings" on public.bookings;
create policy "renters create their own bookings"
  on public.bookings for insert
  to authenticated
  with check (
    renter_id = auth.uid()
    and campus_id = public.current_campus_id()
    and exists (
      select 1 from public.listings l
       where l.id = listing_id
         and l.campus_id = public.current_campus_id()
         and l.owner_id = bookings.owner_id
         and l.owner_id <> auth.uid()
    )
  );

drop policy if exists "parties update their bookings" on public.bookings;
create policy "parties update their bookings"
  on public.bookings for update
  to authenticated
  using (renter_id = auth.uid() or owner_id = auth.uid())
  with check (renter_id = auth.uid() or owner_id = auth.uid());

-- Wishlists are private to the student.
drop policy if exists "wishlist is private" on public.wishlists;
create policy "wishlist is private"
  on public.wishlists for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Storage — listing photos
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do update set public = true;

drop policy if exists "listing images are publicly readable" on storage.objects;
create policy "listing images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'listing-images');

-- Uploads land in a folder named after the uploader's user id.
drop policy if exists "students upload their own listing images" on storage.objects;
create policy "students upload their own listing images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'listing-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "students delete their own listing images" on storage.objects;
create policy "students delete their own listing images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'listing-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- Campus rows
--
-- IMPORTANT: allowed_email_domains is what binds a signing-in student to a
-- campus. If your institute uses a different domain, change it here AND in
-- NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS.
-- ---------------------------------------------------------------------------

insert into public.campuses
  (slug, name, short_name, city, state, allowed_email_domains, is_live, students_count, avg_response_minutes)
values
  ('gim-goa', 'Goa Institute of Management', 'GIM Goa', 'Sanquelim', 'Goa',
   array['gim.ac.in'], true, 1240, 9)
on conflict (slug) do update
  set allowed_email_domains = excluded.allowed_email_domains,
      is_live = excluded.is_live;

insert into public.campuses
  (slug, name, short_name, city, state, allowed_email_domains, is_live)
values
  ('iim-bangalore', 'IIM Bangalore', 'IIM Bangalore', 'Bengaluru', 'Karnataka', array['iimb.ac.in'], false),
  ('iit-delhi', 'IIT Delhi', 'IIT Delhi', 'New Delhi', 'Delhi', array['iitd.ac.in'], false),
  ('bits-pilani', 'BITS Pilani', 'BITS Pilani', 'Pilani', 'Rajasthan', array['pilani.bits-pilani.ac.in'], false),
  ('manipal', 'Manipal Academy of Higher Education', 'Manipal', 'Manipal', 'Karnataka', array['learner.manipal.edu'], false)
on conflict (slug) do nothing;
