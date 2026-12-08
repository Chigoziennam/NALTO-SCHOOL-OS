-- YOWA · Supabase schema
--
-- Every table the shop and the dashboard touch, in one file, so moving to a new
-- Supabase project is one paste instead of an archaeology dig. Safe to run twice:
-- everything here is IF NOT EXISTS.
--
-- Three tables, and which key reaches each:
--   yowa_orders   written by the shop at checkout, patched when a payment clears
--   deliveries    one row per order the dashboard has marked delivered
--   waitlist      sign-ups from the join form
--
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query → Run).

-- ─────────────────────────────────────────────────────────────────────────────
-- yowa_orders
--
-- reference is the primary key because the shop PATCHes rows by
-- ?reference=eq.<ref> when Paystack confirms a payment. Without uniqueness that
-- update could touch more than one row.
--
-- Money is whole naira, not kobo: the shop converts before it writes, and the
-- dashboard reads these as naira. integer, not numeric — there are no fractions.
create table if not exists public.yowa_orders (
  reference     text primary key,
  status        text        not null default 'pending',
  amount        integer,
  subtotal      integer,
  delivery_fee  integer,
  fulfil        text,
  name          text,
  email         text,
  phone         text,
  address       text,
  state         text,
  lga           text,
  items         text,
  paid_at       timestamptz,
  created_at    timestamptz not null default now()
);

-- The dashboard lists newest first and reconciles against Paystack by reference.
create index if not exists yowa_orders_created_at_idx on public.yowa_orders (created_at desc);
create index if not exists yowa_orders_status_idx     on public.yowa_orders (status);

-- ─────────────────────────────────────────────────────────────────────────────
-- deliveries
--
-- Paystack metadata is frozen once a payment starts, so "delivered" cannot live
-- there. One row per delivered order; unmarking deletes the row.
--
-- reference must be unique: the dashboard upserts with
-- Prefer: resolution=merge-duplicates, which needs a constraint to merge on.
create table if not exists public.deliveries (
  reference     text primary key,
  delivered_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- waitlist
--
-- email is unique on purpose: the sign-up endpoint treats Postgres' duplicate
-- error (409) as success, so signing up twice is quietly fine rather than an
-- error in someone's face.
create table if not exists public.waitlist (
  id          bigserial primary key,
  name        text        not null,
  email       text        not null unique,
  size        text,
  instagram   text,
  created_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
--
-- RLS on, and on by default for anything added later. These tables hold buyers'
-- names, phone numbers and home addresses. The publishable key is printed in the
-- page source, so anyone who opens the shop has it; RLS is the only thing between
-- that key and the customer list. The secret key bypasses RLS and is the only
-- thing that may read or write orders — it lives in Vercel, never in the page.
alter table public.yowa_orders enable row level security;
alter table public.deliveries  enable row level security;
alter table public.waitlist    enable row level security;

-- No policy for yowa_orders or deliveries, deliberately. With RLS enabled and no
-- policy, the anon role can do nothing at all, which is the intent: every read
-- and write to these goes through a server function holding the secret key.

-- waitlist is the one exception. The sign-up form posts from the browser's side
-- of the house with the publishable key, so anon needs to insert — and only
-- insert. No select policy, so nobody can read the list back out with a key
-- lifted from the page.
drop policy if exists waitlist_anon_insert on public.waitlist;
create policy waitlist_anon_insert
  on public.waitlist for insert
  to anon
  with check (
    char_length(name)  between 1 and 80
    and char_length(email) between 3 and 160
    and email like '%@%.%'
  );

-- ─────────────────────────────────────────────────────────────────────────────
-- Grants
--
-- RLS decides which ROWS a role may touch. It says nothing about whether the
-- role may touch the table at all — that is a grant, and without one every
-- request comes back 42501 insufficient_privilege no matter how the policies
-- read. Creating these tables through the Management API runs as postgres, which
-- does not hand the PostgREST roles anything, so the grants have to be explicit.
grant usage on schema public to anon, authenticated, service_role;

-- service_role is the secret key: Vercel-side only, bypasses RLS, and is what
-- every server function uses to read and write.
grant all privileges on table public.yowa_orders to service_role;
grant all privileges on table public.deliveries  to service_role;
grant all privileges on table public.waitlist    to service_role;

-- anon is the publishable key, the one printed in the page. It may add a
-- sign-up and nothing else: no select on any of the three, no reach into
-- yowa_orders or deliveries at all. The insert policy above still has to pass.
grant insert on table public.waitlist to anon;

-- waitlist.id is a bigserial, so inserting also needs the sequence. Easy to
-- miss, and missing it fails every sign-up with a privilege error on the id.
grant usage, select on sequence public.waitlist_id_seq to anon, service_role;

-- PostgREST caches the schema; Supabase usually reloads it on DDL, but say so
-- explicitly or the first request after this can still 404 on a fresh table.
notify pgrst, 'reload schema';
