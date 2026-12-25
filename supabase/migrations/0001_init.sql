-- Shabbos in the Poconos — core schema
-- All money columns are whole cents (integer), never floats.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Admin users (organizers). Auth itself is Supabase Auth; this table maps an
-- auth.users id to a display name / role so every change can be attributed.
-- ---------------------------------------------------------------------------
create table admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'organizer' check (role in ('organizer', 'owner')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Room types: editable in admin. New types appear on the public site only
-- when is_active = true.
-- ---------------------------------------------------------------------------
create table room_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  room_price_cents integer not null check (room_price_cents >= 0),
  max_guests integer not null default 8,
  max_adults integer not null default 6,
  min_adults integer not null default 1,
  max_cribs integer not null default 2,
  max_cots integer not null default 2,
  photos jsonb not null default '[]'::jsonb,
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Meal / add-on prices and other admin-editable settings (single-row table).
-- ---------------------------------------------------------------------------
create table pricing_settings (
  id boolean primary key default true check (id = true),
  adult_meal_cents integer not null default 25000,
  child_meal_cents integer not null default 17500,
  under2_cents integer not null default 0,
  crib_cents integer not null default 2500,
  cot_cents integer not null default 2500,
  tax_mode text not null default 'none' check (tax_mode in ('none', 'percent', 'flat')),
  tax_value numeric not null default 0,
  tax_label text not null default 'Taxes & Fees',
  payment_mode text not null default 'full' check (payment_mode in ('full', 'deposit')),
  deposit_amount_cents integer not null default 20000,
  bookings_open boolean not null default true,
  close_on_shabbos boolean not null default false,
  real_rooms_confirmed boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into pricing_settings (id) values (true);

-- ---------------------------------------------------------------------------
-- Individual physical rooms (inventory). Availability is derived from this
-- table's status, not from a separate counter.
-- ---------------------------------------------------------------------------
create type room_status as enum ('available', 'on_hold', 'booked', 'blocked');

create table rooms (
  id uuid primary key default gen_random_uuid(),
  room_type_id uuid not null references room_types(id),
  room_number text,
  status room_status not null default 'available',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index rooms_status_idx on rooms(status);
create index rooms_room_type_idx on rooms(room_type_id);

-- ---------------------------------------------------------------------------
-- Temporary holds while someone is checking out. Expired holds are released
-- by a scheduled job (and lazily whenever availability is checked).
-- ---------------------------------------------------------------------------
create table room_holds (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id),
  session_token text not null,
  stripe_checkout_session_id text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index room_holds_room_idx on room_holds(room_id);
create index room_holds_expires_idx on room_holds(expires_at);
create unique index room_holds_stripe_session_idx on room_holds(stripe_checkout_session_id)
  where stripe_checkout_session_id is not null;

-- ---------------------------------------------------------------------------
-- Bookings: one row per overall booking (a family may have several rooms).
-- ---------------------------------------------------------------------------
create type booking_status as enum (
  'pending_payment', 'paid', 'partially_paid', 'cancelled', 'flagged'
);
create type booking_source as enum ('website', 'manual');

create table bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  status booking_status not null default 'pending_payment',
  source booking_source not null default 'website',

  lead_first_name text not null,
  lead_last_name text not null,
  lead_email text,
  lead_phone text not null,
  lead_address text,

  allergies_notes text,
  seating_requests text,
  accessibility_notes text,
  guest_notes text,
  private_notes text,

  agreed_to_terms_at timestamptz,

  subtotal_cents integer not null default 0,
  tax_cents integer not null default 0,
  discount_cents integer not null default 0,
  discount_reason text,
  total_cents integer not null default 0,

  tax_mode text,
  tax_value numeric,
  tax_label text,

  stripe_checkout_session_id text,
  stripe_customer_id text,

  flagged_reason text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references admin_users(id)
);

create index bookings_status_idx on bookings(status);
create index bookings_reference_idx on bookings(reference);
create index bookings_stripe_session_idx on bookings(stripe_checkout_session_id);

-- ---------------------------------------------------------------------------
-- One row per room booked within a booking. Prices are snapshotted at the
-- time of booking so later price changes never alter historical bookings.
-- ---------------------------------------------------------------------------
create table booking_rooms (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  room_id uuid references rooms(id),
  room_type_id uuid not null references room_types(id),

  room_type_name_snapshot text not null,
  room_price_cents_snapshot integer not null,
  adult_meal_cents_snapshot integer not null,
  child_meal_cents_snapshot integer not null,
  under2_cents_snapshot integer not null,
  crib_cents_snapshot integer not null,
  cot_cents_snapshot integer not null,

  adults integer not null default 0,
  children integer not null default 0,
  under2 integer not null default 0,
  cribs integer not null default 0,
  cots integer not null default 0,

  subtotal_cents integer not null default 0,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index booking_rooms_booking_idx on booking_rooms(booking_id);
create index booking_rooms_room_idx on booking_rooms(room_id);

-- ---------------------------------------------------------------------------
-- Individual guests, one row per person, linked to the room they stay in.
-- ---------------------------------------------------------------------------
create type guest_age_category as enum ('adult', 'child', 'under2');

create table guests (
  id uuid primary key default gen_random_uuid(),
  booking_room_id uuid not null references booking_rooms(id) on delete cascade,
  first_name text,
  last_name text,
  age_category guest_age_category not null,
  age integer,
  created_at timestamptz not null default now()
);

create index guests_booking_room_idx on guests(booking_room_id);

-- ---------------------------------------------------------------------------
-- Payments: several allowed per booking (deposit + balance, or manual
-- installments). Stripe refunds are also recorded here.
-- ---------------------------------------------------------------------------
create table payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  amount_cents integer not null,
  method text not null check (method in ('card', 'cash', 'check', 'zelle', 'other')),
  status text not null default 'paid' check (status in ('paid', 'refunded', 'partially_refunded')),
  stripe_payment_intent_id text,
  stripe_refund_id text,
  note text,
  recorded_by uuid references admin_users(id),
  created_at timestamptz not null default now()
);

create index payments_booking_idx on payments(booking_id);

-- ---------------------------------------------------------------------------
-- Audit log: who changed what, when. Append-only.
-- ---------------------------------------------------------------------------
create table audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid references admin_users(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Waitlist, shown when bookings are closed or sold out.
-- ---------------------------------------------------------------------------
create table waitlist (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  party_size integer,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Stripe webhook idempotency: each event id is recorded once, so a retried
-- delivery is a safe no-op.
-- ---------------------------------------------------------------------------
create table stripe_webhook_events (
  id text primary key, -- Stripe event id, e.g. evt_...
  type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Payments that arrived after a hold was released, or otherwise could not be
-- reconciled automatically — surfaced in the admin dashboard.
-- ---------------------------------------------------------------------------
create table payment_flags (
  id uuid primary key default gen_random_uuid(),
  stripe_checkout_session_id text,
  reason text not null,
  raw_event jsonb,
  resolved boolean not null default false,
  resolved_by uuid references admin_users(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger room_types_updated_at before update on room_types
  for each row execute function set_updated_at();
create trigger rooms_updated_at before update on rooms
  for each row execute function set_updated_at();
create trigger bookings_updated_at before update on bookings
  for each row execute function set_updated_at();
create trigger booking_rooms_updated_at before update on booking_rooms
  for each row execute function set_updated_at();
create trigger pricing_settings_updated_at before update on pricing_settings
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
--
-- Public (anon) access is read-only, and only for data that is safe to show
-- on the public site: active room types and pricing settings. No guest data,
-- bookings, payments, or admin tables are readable by anon. All writes from
-- the website go through server-side API routes using the service role key,
-- which bypasses RLS and enforces its own authorization.
-- ---------------------------------------------------------------------------
alter table admin_users enable row level security;
alter table room_types enable row level security;
alter table pricing_settings enable row level security;
alter table rooms enable row level security;
alter table room_holds enable row level security;
alter table bookings enable row level security;
alter table booking_rooms enable row level security;
alter table guests enable row level security;
alter table payments enable row level security;
alter table audit_log enable row level security;
alter table waitlist enable row level security;
alter table stripe_webhook_events enable row level security;
alter table payment_flags enable row level security;

create policy "public can read active room types"
  on room_types for select
  to anon
  using (is_active = true);

create policy "public can read pricing settings"
  on pricing_settings for select
  to anon
  using (true);

create policy "admins can read own profile"
  on admin_users for select
  to authenticated
  using (id = auth.uid());

-- Every other table has no anon/authenticated policy, so PostgREST denies
-- all access to it from the browser; only the service-role key (used by
-- server-side API routes and the admin panel's server actions) can reach it.
