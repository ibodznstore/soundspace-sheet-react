-- ============================================================
-- SoundSpace Sheet Library — Seed Data
-- ============================================================

-- Default site settings
insert into public.site_settings (key, value) values
  ('submissions_open', 'true'::jsonb),
  ('auto_cache_on_submit', 'true'::jsonb),
  ('max_file_size_bytes', '1048576'::jsonb),
  ('rate_limit_submissions_per_hour', '10'::jsonb),
  ('featured_map_ids', '[]'::jsonb),
  ('difficulty_labels', '{
    "1": "Easy",
    "2": "Easy",
    "3": "Medium",
    "4": "Medium",
    "5": "Hard",
    "6": "Hard",
    "7": "Expert",
    "8": "Expert",
    "9": "Extreme",
    "10": "Extreme"
  }'::jsonb),
  ('announcement_banner', '""'::jsonb)
on conflict (key) do nothing;
