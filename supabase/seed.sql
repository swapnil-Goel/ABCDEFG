-- ===========================================================================
-- CampusSwap — optional demo inventory.
--
-- Run this AFTER:
--   1. supabase/schema.sql has been applied, and
--   2. you have signed in to the app at least once (so your profile row exists).
--
-- It creates the 15 seed listings and puts them under YOUR account, so a fresh
-- project has something to look at. Delete them from My account when you are
-- done, or skip this file entirely and list real items instead.
--
-- Change the email below to the account you signed in with.
-- ===========================================================================

do $$
declare
  v_owner   uuid;
  v_campus  uuid;
  v_email   text := 'change-me@gim.ac.in';   -- <<< YOUR institute email
begin
  select id, campus_id into v_owner, v_campus
    from public.profiles
   where lower(email) = lower(v_email);

  if v_owner is null then
    raise exception
      'No profile found for %. Sign in to the app once first, then re-run this file with your own email.',
      v_email;
  end if;

  insert into public.listings (
    campus_id, owner_id, slug, title, description, category_id, location_label,
    price_per_day, deposit, image_url, availability, available_from,
    is_featured, rating, review_count
  )
  select v_campus, v_owner, s.slug, s.title, s.description, s.category_id, s.location_label,
         s.price_per_day, s.deposit, s.image_url, s.availability, s.available_from,
         s.is_featured, s.rating, s.review_count
    from (values
  ('macbook-air-m2', 'MacBook Air M2', '13-inch, 8GB RAM, 256GB SSD. Handles case prep, Excel models and light editing without breaking a sweat. Comes with the 35W charger and a sleeve.', 'electronics', 'Mandovi Block, Room 312', 400, 5000, '/images/listings/macbook-air-m2.webp', 'available', null::date, true, 4.9, 32),
  ('canon-eos-r10', 'Canon EOS R10', 'Mirrorless body with the 18–45mm kit lens, two batteries and a 64GB card. The camera most of the fest coverage on campus gets shot on.', 'electronics', 'Zuari Block, Room 203', 450, 6000, '/images/listings/canon-eos-r10.webp', 'available', null::date, true, 4.8, 41),
  ('yamaha-f310-guitar', 'Yamaha F310 Acoustic Guitar', 'Well-maintained, fresh strings, padded gig bag and a capo included.', 'music', 'Chapora Block, Room 105', 120, 1500, '/images/listings/yamaha-f310.webp', 'available', null::date, true, 4.7, 18),
  ('benq-24-monitor', 'BenQ 24" IPS Monitor', '1080p, HDMI + DisplayPort. Turns a laptop into an actual desk setup for term-end.', 'electronics', 'Mandovi Block, Room 118', 90, 2000, '/images/listings/benq-monitor.svg', 'available', null::date, true, 4.6, 12),
  ('ergonomic-study-chair', 'Ergonomic Study Chair', 'Mesh back, adjustable height and lumbar support. Ground floor pickup — bring a friend, it is not light.', 'furniture', 'Sal Block, Room 011', 60, 1000, '/images/listings/study-chair.svg', 'booked', '2026-09-02'::date, true, 4.5, 9),
  ('hero-sprint-cycle', 'Hero Sprint Cycle', '21-gear cycle with helmet and lock. Serviced last month — good for the Sanquelim road.', 'sports', 'Hostel Cycle Stand, Gate 2', 70, 1200, '/images/listings/hero-cycle.svg', 'available', null::date, true, 4.8, 26),
  ('epson-portable-projector', 'Epson Portable Projector', '1080p, 3000 lumens, HDMI + USB-C. Club sessions, movie nights and the occasional last-minute presentation rehearsal.', 'electronics', 'Terekhol Block, Room 402', 350, 4000, '/images/listings/epson-projector.svg', 'available', null::date, true, 4.9, 22),
  ('casio-fx-991ex', 'Casio FX-991EX Calculator', 'Exam-approved scientific calculator. Two spare cells included.', 'electronics', 'Zuari Block, Room 220', 20, null::integer, '/images/listings/casio-calculator.svg', 'available', null::date, false, 4.7, 55),
  ('quechua-2p-tent', 'Quechua 2-Person Tent', 'Waterproof, five-minute pitch. Pegs, footprint and carry bag included.', 'camping', 'Chapora Block, Room 308', 150, 1500, '/images/listings/quechua-tent.svg', 'available', null::date, true, 4.6, 14),
  ('sg-cricket-kit', 'SG Full Cricket Kit', 'Bat, pads, gloves, helmet and kit bag. Sized for 5''8"–6''0".', 'sports', 'Sports Complex, Store Room', 180, 2500, '/images/listings/cricket-kit.svg', 'available', null::date, false, 4.8, 31),
  ('cat-prep-book-set', 'CAT Prep Book Set (6 books)', 'Full quant, verbal and DILR set plus previous years. Clean, lightly annotated in pencil.', 'books', 'Library Wing, Locker 44', 40, 800, '/images/listings/gate-books.svg', 'available', null::date, false, 4.9, 17),
  ('sigma-50mm-lens', 'Sigma 50mm f/1.4 Lens', 'Canon EF mount with adapter. Razor-sharp portraits. UV filter and hood included.', 'electronics', 'Zuari Block, Room 203', 250, 5000, '/images/listings/sigma-lens.svg', 'booked', '2026-08-30'::date, false, 4.9, 13),
  ('ps5-console', 'PlayStation 5 Console', 'Disc edition with two controllers and three games. Weekend rentals only.', 'electronics', 'Mandovi Block, Room 415', 500, 8000, '/images/listings/ps5.svg', 'available', null::date, true, 4.8, 29),
  ('bajaj-air-cooler', 'Bajaj Air Cooler 24L', 'Three-speed cooler that makes the pre-monsoon weeks survivable. Delivered to your floor.', 'appliances', 'Sal Block, Room 117', 85, 1500, '/images/listings/air-cooler.svg', 'available', null::date, false, 4.5, 20),
  ('roland-fp30x-keyboard', 'Roland FP-30X Keyboard', '88 weighted keys, stand and sustain pedal. The music room favourite.', 'music', 'Student Centre, Music Room', 300, 4000, '/images/listings/roland-keyboard.svg', 'available', null::date, false, 5, 8)
    ) as s (slug, title, description, category_id, location_label, price_per_day,
            deposit, image_url, availability, available_from, is_featured, rating, review_count)
  on conflict (campus_id, slug) do nothing;

  raise notice 'Demo listings seeded for %', v_email;
end $$;
