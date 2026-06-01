-- ============================================================
-- SoundSpace Sheet Library — Initial Schema
-- ============================================================

-- 1. user_profiles (must exist before maps/ratings reference auth.users)
create table public.user_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  discord_username text,
  role text not null default 'user' check (role in ('user', 'admin')),
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  default_sort text not null default 'newest',
  cards_per_page int not null default 20,
  difficulty_display text not null default 'number' check (difficulty_display in ('number', 'label')),
  compact_mode boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. maps
create table public.maps (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  creator text not null,
  github_raw_url text,
  storage_path text,
  cached_content text,
  cached_at timestamptz,
  suggested_difficulty int not null check (suggested_difficulty between 1 and 10),
  copy_count int not null default 0,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  submitted_by uuid not null references auth.users (id) on delete cascade,
  reviewed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- At least one source must be provided (GitHub URL or uploaded file)
alter table public.maps
  add constraint maps_source_check
  check (github_raw_url is not null or storage_path is not null);

-- 3. ratings
create table public.ratings (
  id uuid primary key default gen_random_uuid(),
  map_id uuid not null references public.maps (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  star_rating int not null check (star_rating between 1 and 5),
  difficulty_rating int not null check (difficulty_rating between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One rating per user per map
alter table public.ratings
  add constraint ratings_user_map_unique unique (map_id, user_id);

-- 4. site_settings (key-value store)
create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ============================================================
-- Indexes
-- ============================================================

-- Maps: filter by status (most queries filter on approved)
create index idx_maps_status on public.maps (status);

-- Maps: sort by created_at (newest)
create index idx_maps_created_at on public.maps (created_at desc);

-- Maps: sort by copy_count (most copied)
create index idx_maps_copy_count on public.maps (copy_count desc);

-- Maps: submitted_by for user's own submissions
create index idx_maps_submitted_by on public.maps (submitted_by);

-- Ratings: look up all ratings for a map
create index idx_ratings_map_id on public.ratings (map_id);

-- Ratings: look up all ratings by a user
create index idx_ratings_user_id on public.ratings (user_id);

-- Full-text search: generated tsvector column + GIN index
alter table public.maps
  add column search_vector tsvector
  generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(artist, '') || ' ' || coalesce(creator, ''))
  ) stored;

create index idx_maps_search on public.maps using gin (search_vector);

-- ============================================================
-- Auto-update updated_at trigger
-- ============================================================

create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_maps_updated_at
  before update on public.maps
  for each row execute function public.handle_updated_at();

create trigger set_ratings_updated_at
  before update on public.ratings
  for each row execute function public.handle_updated_at();

create trigger set_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.handle_updated_at();

create trigger set_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();
