-- GuideMe City · Supabase database setup
-- Run this once: Supabase → SQL Editor → New query → paste everything → Run.

-- 1) Each traveller's saved app data (trips, tickets, settings), one row per account
create table if not exists public.user_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_state enable row level security;
drop policy if exists "own state read"   on public.user_state;
drop policy if exists "own state write"  on public.user_state;
drop policy if exists "own state update" on public.user_state;
create policy "own state read"   on public.user_state for select using (auth.uid() = user_id);
create policy "own state write"  on public.user_state for insert with check (auth.uid() = user_id);
create policy "own state update" on public.user_state for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2) Bookings made in the app (demo checkout), for your records and reports
create table if not exists public.bookings (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  ref         text,
  city        text,
  item        text,
  kind        text,
  visit_date  date,
  visit_time  text,
  adults      int default 0,
  children    int default 0,
  amount      numeric,
  currency    text,
  amount_usd  numeric,
  created_at  timestamptz not null default now()
);
alter table public.bookings enable row level security;
drop policy if exists "own bookings read"  on public.bookings;
drop policy if exists "own bookings write" on public.bookings;
create policy "own bookings read"  on public.bookings for select using (auth.uid() = user_id);
create policy "own bookings write" on public.bookings for insert with check (auth.uid() = user_id);

-- 3) Shared data between travellers: friends groups and votes, leaderboard, meet travellers,
--    travel twin, community chat and reports. Signed-in users can read and write; visitors can't.
create table if not exists public.docs (
  collection text not null,
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);
create index if not exists docs_collection_idx on public.docs (collection, updated_at desc);
alter table public.docs enable row level security;
drop policy if exists "members read docs"   on public.docs;
drop policy if exists "members add docs"    on public.docs;
drop policy if exists "members change docs" on public.docs;
drop policy if exists "members remove docs" on public.docs;
create policy "members read docs"   on public.docs for select to authenticated using (true);
create policy "members add docs"    on public.docs for insert to authenticated with check (true);
create policy "members change docs" on public.docs for update to authenticated using (true) with check (true);
create policy "members remove docs" on public.docs for delete to authenticated using (true);

-- Live updates for groups, votes and chat
alter table public.docs replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;
