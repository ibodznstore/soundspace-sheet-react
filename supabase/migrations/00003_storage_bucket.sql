-- ============================================================
-- SoundSpace Sheet Library — Storage Bucket for .txt uploads
-- ============================================================

-- Create the bucket for map sheet files
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'map-sheets',
  'map-sheets',
  true,
  1048576,  -- 1 MB
  array['text/plain']
);

-- ============================================================
-- Storage RLS Policies
-- ============================================================

-- Anyone can read/download files (bucket is public)
create policy "Public read access for map sheets"
  on storage.objects for select
  using (bucket_id = 'map-sheets');

-- Authenticated users can upload files
create policy "Authenticated users can upload map sheets"
  on storage.objects for insert
  with check (
    bucket_id = 'map-sheets'
    and auth.uid() is not null
  );

-- Admins can update files
create policy "Admins can update map sheets"
  on storage.objects for update
  using (
    bucket_id = 'map-sheets'
    and exists (
      select 1 from public.user_profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- Admins can delete files
create policy "Admins can delete map sheets"
  on storage.objects for delete
  using (
    bucket_id = 'map-sheets'
    and exists (
      select 1 from public.user_profiles
      where id = auth.uid() and role = 'admin'
    )
  );
