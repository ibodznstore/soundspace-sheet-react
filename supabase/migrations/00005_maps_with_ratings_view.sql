-- ============================================================
-- View: maps with aggregated rating data
-- ============================================================

create or replace view public.maps_with_ratings as
select
  m.id,
  m.title,
  m.artist,
  m.creator,
  m.github_raw_url,
  m.storage_path,
  m.cached_content,
  m.cached_at,
  m.suggested_difficulty,
  m.copy_count,
  m.status,
  m.submitted_by,
  m.reviewed_by,
  m.created_at,
  m.updated_at,
  m.search_vector,
  coalesce(r.avg_star_rating, 0) as avg_star_rating,
  coalesce(r.avg_difficulty_rating, 0) as avg_difficulty_rating,
  coalesce(r.rating_count, 0) as rating_count
from public.maps m
left join (
  select
    map_id,
    round(avg(star_rating)::numeric, 2)::float as avg_star_rating,
    round(avg(difficulty_rating)::numeric, 2)::float as avg_difficulty_rating,
    count(*)::int as rating_count
  from public.ratings
  group by map_id
) r on r.map_id = m.id;
