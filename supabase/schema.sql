-- ============================================================
-- Atelier OOTD — Supabase Schema & Storage Setup
-- Run this once in your Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Wardrobe Items
create table if not exists public.wardrobe_items (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null check (category in ('top', 'bottom', 'layer', 'shoes', 'accessory')),
  silhouette text,
  color text not null,
  warmth text not null default 'mid' check (warmth in ('light', 'mid', 'heavy')),
  formality smallint not null default 2 check (formality between 1 and 3),
  rain_safe boolean not null default false,
  image_url text,
  storage_path text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Saved Looks
create table if not exists public.saved_looks (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  occasion text not null default 'everyday',
  weather_label text,
  note text,
  item_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 3. Wear Log (prevents back-to-back repeats)
create table if not exists public.wear_logs (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  occasion text not null default 'everyday',
  item_ids jsonb not null default '[]'::jsonb,
  worn_at timestamptz not null default now()
);

-- 4. Enable Row Level Security (private per signed-in user)
alter table public.wardrobe_items enable row level security;
alter table public.saved_looks enable row level security;
alter table public.wear_logs enable row level security;

create policy "Users manage own wardrobe items"
  on public.wardrobe_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own saved looks"
  on public.saved_looks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own wear logs"
  on public.wear_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Storage Bucket for Wardrobe Photos
insert into storage.buckets (id, name, public)
values ('wardrobe-photos', 'wardrobe-photos', true)
on conflict (id) do nothing;

create policy "Users upload own wardrobe photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'wardrobe-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own wardrobe photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'wardrobe-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Public read for wardrobe photos"
  on storage.objects for select
  to public
  using (bucket_id = 'wardrobe-photos');
