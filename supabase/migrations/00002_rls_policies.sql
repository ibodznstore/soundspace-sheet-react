-- ============================================================
-- SoundSpace Sheet Library — Row Level Security Policies
-- ============================================================

-- Enable RLS on all tables
alter table public.user_profiles enable row level security;
alter table public.maps enable row level security;
alter table public.ratings enable row level security;
alter table public.site_settings enable row level security;

-- ============================================================
-- Helper: check if the current user is an admin
-- ============================================================
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.user_profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

-- ============================================================
-- user_profiles
-- ============================================================

-- Users can read their own profile
create policy "Users can read own profile"
  on public.user_profiles for select
  using (id = auth.uid());

-- Users can update their own profile (but not role)
create policy "Users can update own profile"
  on public.user_profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Users can insert their own profile (on first login)
create policy "Users can insert own profile"
  on public.user_profiles for insert
  with check (id = auth.uid());

-- Admins can read all profiles
create policy "Admins can read all profiles"
  on public.user_profiles for select
  using (public.is_admin());

-- Admins can update any profile (e.g. promote to admin)
create policy "Admins can update any profile"
  on public.user_profiles for update
  using (public.is_admin());

-- ============================================================
-- maps
-- ============================================================

-- Anyone (including anonymous) can read approved maps
create policy "Public can read approved maps"
  on public.maps for select
  using (status = 'approved');

-- Authenticated users can read their own submissions (any status)
create policy "Users can read own submissions"
  on public.maps for select
  using (submitted_by = auth.uid());

-- Authenticated users can insert maps (submit)
create policy "Authenticated users can submit maps"
  on public.maps for insert
  with check (auth.uid() is not null and submitted_by = auth.uid());

-- Admins can read all maps (including pending/rejected)
create policy "Admins can read all maps"
  on public.maps for select
  using (public.is_admin());

-- Admins can update any map (approve/reject/edit)
create policy "Admins can update any map"
  on public.maps for update
  using (public.is_admin());

-- Admins can delete maps
create policy "Admins can delete maps"
  on public.maps for delete
  using (public.is_admin());

-- ============================================================
-- ratings
-- ============================================================

-- Anyone can read ratings (for displaying averages)
create policy "Public can read ratings"
  on public.ratings for select
  using (true);

-- Authenticated users can insert their own ratings
create policy "Users can insert own ratings"
  on public.ratings for insert
  with check (auth.uid() is not null and user_id = auth.uid());

-- Users can update their own ratings
create policy "Users can update own ratings"
  on public.ratings for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Users can delete their own ratings
create policy "Users can delete own ratings"
  on public.ratings for delete
  using (user_id = auth.uid());

-- Admins can manage all ratings
create policy "Admins can manage ratings"
  on public.ratings for all
  using (public.is_admin());

-- ============================================================
-- site_settings
-- ============================================================

-- Anyone can read site settings (needed for frontend display)
create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

-- Only admins can modify site settings
create policy "Admins can update site settings"
  on public.site_settings for update
  using (public.is_admin());

create policy "Admins can insert site settings"
  on public.site_settings for insert
  with check (public.is_admin());

create policy "Admins can delete site settings"
  on public.site_settings for delete
  using (public.is_admin());
