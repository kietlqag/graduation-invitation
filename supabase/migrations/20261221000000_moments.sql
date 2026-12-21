create table if not exists public.moment_folders (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  drive_url text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.moment_folder_guests (
  folder_id uuid not null references public.moment_folders(id) on delete cascade,
  guest_id uuid not null references public.guests(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (folder_id, guest_id)
);

create index if not exists moment_folder_guests_guest_id_idx
  on public.moment_folder_guests (guest_id);

alter table public.moment_folders enable row level security;
alter table public.moment_folder_guests enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on public.moment_folders to service_role;
grant select, insert, update, delete on public.moment_folder_guests to service_role;
