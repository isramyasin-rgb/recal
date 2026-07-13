-- ============================================================
-- Recal database schema
-- Run this once in the Supabase SQL editor (Database → SQL).
-- Safe to re-run: uses IF NOT EXISTS / OR REPLACE where possible.
-- ============================================================

-- ---------- Tables ----------

-- One row per user. Created automatically on signup (trigger below).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text,
  plan text not null default 'free' check (plan in ('free', 'paid')),
  created_at timestamptz not null default now()
);

-- One row per uploaded-and-analyzed record set (an analysis can cover
-- several files uploaded together). Deleting a row is a true, permanent
-- delete — there is intentionally no soft-delete column.
create table if not exists public.records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  file_paths text[] not null,
  file_names text[] not null,
  uploaded_at timestamptz not null default now(),
  analysis_json jsonb,
  analysis_error text
);

-- Symptom log. Append-only by design: the created_at timestamp is set by
-- the database, and there is no UPDATE policy, so entries can never be
-- edited after the fact. That is what makes the log credible.
create table if not exists public.symptom_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  symptom text not null,
  severity smallint not null check (severity between 1 and 10),
  body_location text,
  duration text,
  context text,
  photo_path text,
  created_at timestamptz not null default now()
);

-- Corrections to symptom entries are appended as notes, never edits.
create table if not exists public.symptom_entry_notes (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.symptom_entries (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.visit_summaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  visit_date date not null,
  facility text,
  reported text not null,
  requested text,
  outcome text,
  spoken_to text,
  created_at timestamptz not null default now()
);

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('records_request', 'chart_amendment', 'grievance')),
  content text not null,
  created_at timestamptz not null default now()
);

-- Free-tier metering. Stores timestamps only — never health content.
-- Kept separate from records so deleting a record does not reset usage.
create table if not exists public.analysis_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists symptom_entries_user_created_idx
  on public.symptom_entries (user_id, created_at desc);
create index if not exists records_user_uploaded_idx
  on public.records (user_id, uploaded_at desc);
create index if not exists analysis_events_user_created_idx
  on public.analysis_events (user_id, created_at desc);

-- ---------- Row Level Security ----------
-- Every table: users can only ever touch rows where user_id = auth.uid().

alter table public.profiles enable row level security;
alter table public.records enable row level security;
alter table public.symptom_entries enable row level security;
alter table public.symptom_entry_notes enable row level security;
alter table public.visit_summaries enable row level security;
alter table public.letters enable row level security;
alter table public.analysis_events enable row level security;

drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own" on public.profiles
  for select using (auth.uid() = id);
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "records all own" on public.records;
create policy "records all own" on public.records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Symptom entries: select, insert, delete — deliberately NO update policy.
drop policy if exists "symptom_entries select own" on public.symptom_entries;
create policy "symptom_entries select own" on public.symptom_entries
  for select using (auth.uid() = user_id);
drop policy if exists "symptom_entries insert own" on public.symptom_entries;
create policy "symptom_entries insert own" on public.symptom_entries
  for insert with check (auth.uid() = user_id);
drop policy if exists "symptom_entries delete own" on public.symptom_entries;
create policy "symptom_entries delete own" on public.symptom_entries
  for delete using (auth.uid() = user_id);

-- Notes: select + insert only. Notes are corrections; they are also immutable.
drop policy if exists "symptom_entry_notes select own" on public.symptom_entry_notes;
create policy "symptom_entry_notes select own" on public.symptom_entry_notes
  for select using (auth.uid() = user_id);
drop policy if exists "symptom_entry_notes insert own" on public.symptom_entry_notes;
create policy "symptom_entry_notes insert own" on public.symptom_entry_notes
  for insert with check (auth.uid() = user_id);

drop policy if exists "visit_summaries all own" on public.visit_summaries;
create policy "visit_summaries all own" on public.visit_summaries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "letters all own" on public.letters;
create policy "letters all own" on public.letters
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "analysis_events select own" on public.analysis_events;
create policy "analysis_events select own" on public.analysis_events
  for select using (auth.uid() = user_id);
drop policy if exists "analysis_events insert own" on public.analysis_events;
create policy "analysis_events insert own" on public.analysis_events
  for insert with check (auth.uid() = user_id);

-- ---------- Timestamp enforcement ----------
-- The symptom log's value is that its timestamps are set by the server.
-- This trigger overwrites any client-supplied created_at, so entries and
-- notes are always stamped by the database clock.

create or replace function public.force_created_at()
returns trigger
language plpgsql
as $$
begin
  new.created_at := now();
  return new;
end;
$$;

drop trigger if exists force_created_at_symptom_entries on public.symptom_entries;
create trigger force_created_at_symptom_entries
  before insert on public.symptom_entries
  for each row execute function public.force_created_at();

drop trigger if exists force_created_at_symptom_entry_notes on public.symptom_entry_notes;
create trigger force_created_at_symptom_entry_notes
  before insert on public.symptom_entry_notes
  for each row execute function public.force_created_at();

-- ---------- Profile auto-creation on signup ----------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, first_name)
  values (new.id, new.raw_user_meta_data ->> 'first_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Storage ----------
-- Two private buckets. Files live under a folder named by the user's id,
-- and policies only allow access to your own folder.

insert into storage.buckets (id, name, public)
values ('records', 'records', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('symptom-photos', 'symptom-photos', false)
on conflict (id) do nothing;

drop policy if exists "records bucket own folder" on storage.objects;
create policy "records bucket own folder" on storage.objects
  for all
  using (
    bucket_id in ('records', 'symptom-photos')
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id in ('records', 'symptom-photos')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
