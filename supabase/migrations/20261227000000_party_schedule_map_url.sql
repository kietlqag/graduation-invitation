alter table public.party_schedule_slots
add column if not exists map_url text not null default '';
