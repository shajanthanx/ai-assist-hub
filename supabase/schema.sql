-- AI Asset Hub — Supabase schema + Row-Level Security
-- Run this once in the Supabase dashboard → SQL Editor.
-- Safe to re-run: guarded with IF NOT EXISTS / DROP POLICY IF EXISTS.

create extension if not exists pgcrypto;

-- ---------- tables ----------
create table if not exists public.collections (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name       text not null,
  color      text,
  created_at timestamptz not null default now()
);

create table if not exists public.assets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade default auth.uid(),
  type          text not null check (type in
                  ('prompt','agent','template','rule','knowledge','configuration','snippet')),
  title         text not null default 'Untitled',
  content       text not null default '',
  tags          text[] not null default '{}',
  collection_id uuid references public.collections (id) on delete set null,
  folder        text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.asset_versions (
  id         uuid primary key default gen_random_uuid(),
  asset_id   uuid not null references public.assets (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  content    text not null,
  title      text not null,
  created_at timestamptz not null default now()
);

-- ---------- indexes ----------
create index if not exists assets_user_updated_idx on public.assets (user_id, updated_at desc);
create index if not exists assets_type_idx         on public.assets (user_id, type);
create index if not exists assets_collection_idx   on public.assets (collection_id);
create index if not exists versions_asset_idx      on public.asset_versions (asset_id, created_at desc);
create index if not exists collections_user_idx    on public.collections (user_id, created_at);

-- ---------- row-level security ----------
alter table public.collections    enable row level security;
alter table public.assets         enable row level security;
alter table public.asset_versions enable row level security;

drop policy if exists collections_all on public.collections;
create policy collections_all on public.collections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists assets_all on public.assets;
create policy assets_all on public.assets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists versions_select on public.asset_versions;
create policy versions_select on public.asset_versions
  for select using (auth.uid() = user_id);

drop policy if exists versions_insert on public.asset_versions;
create policy versions_insert on public.asset_versions
  for insert with check (
    auth.uid() = user_id
    and exists (select 1 from public.assets a where a.id = asset_id and a.user_id = auth.uid())
  );

drop policy if exists versions_delete on public.asset_versions;
create policy versions_delete on public.asset_versions
  for delete using (auth.uid() = user_id);
