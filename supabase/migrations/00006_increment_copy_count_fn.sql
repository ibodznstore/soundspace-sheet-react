-- Atomic copy_count increment function for use via supabase.rpc()
create or replace function public.increment_copy_count(map_id uuid)
returns int
language sql
as $$
  update public.maps
  set copy_count = copy_count + 1
  where id = map_id
  returning copy_count;
$$;
