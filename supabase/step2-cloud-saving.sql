-- Banquo cloud saving, step 2: the theatre's saved data.
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- Safe to run once on a new project. Every table has Row Level Security on,
-- so a signed in person only ever sees theatres they belong to.

create table if not exists public.theatres (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'My Theatre',
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.theatre_members (
  theatre_id uuid not null references public.theatres(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  primary key (theatre_id, user_id)
);

create table if not exists public.theatre_data (
  theatre_id uuid not null references public.theatres(id) on delete cascade,
  key text not null check (char_length(key) between 1 and 200),
  value text not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (theatre_id, key)
);

alter table public.theatres enable row level security;
alter table public.theatre_members enable row level security;
alter table public.theatre_data enable row level security;

-- True when the signed in person belongs to the theatre.
create or replace function public.is_theatre_member(t uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.theatre_members
    where theatre_id = t and user_id = auth.uid()
  );
$$;

-- Stamps every saved change with the time and who made it.
create or replace function public.touch_theatre_data()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  new.updated_by = auth.uid();
  return new;
end;
$$;

drop trigger if exists theatre_data_touch on public.theatre_data;
create trigger theatre_data_touch
  before insert or update on public.theatre_data
  for each row execute function public.touch_theatre_data();

-- Theatres
create policy "Members can see their theatre" on public.theatres
  for select to authenticated
  using (created_by = auth.uid() or public.is_theatre_member(id));
create policy "People can create their own theatre" on public.theatres
  for insert to authenticated
  with check (created_by = auth.uid());
create policy "Creators can delete their theatre" on public.theatres
  for delete to authenticated
  using (created_by = auth.uid());

-- Members
create policy "People can see their own memberships" on public.theatre_members
  for select to authenticated
  using (user_id = auth.uid());
create policy "Creators can add themselves as owner" on public.theatre_members
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and role = 'owner'
    and exists (select 1 from public.theatres t where t.id = theatre_id and t.created_by = auth.uid())
  );

-- Saved data
create policy "Members can read saved data" on public.theatre_data
  for select to authenticated
  using (public.is_theatre_member(theatre_id));
create policy "Members can add saved data" on public.theatre_data
  for insert to authenticated
  with check (public.is_theatre_member(theatre_id));
create policy "Members can change saved data" on public.theatre_data
  for update to authenticated
  using (public.is_theatre_member(theatre_id))
  with check (public.is_theatre_member(theatre_id));
create policy "Members can remove saved data" on public.theatre_data
  for delete to authenticated
  using (public.is_theatre_member(theatre_id));

-- This project doesn't grant table access automatically, so grant it here.
-- Only signed in people get access, and the policies above still apply.
grant usage on schema public to authenticated;
grant select, insert, delete on public.theatres to authenticated;
grant select, insert on public.theatre_members to authenticated;
grant select, insert, update, delete on public.theatre_data to authenticated;
revoke all on function public.is_theatre_member(uuid) from public, anon;
grant execute on function public.is_theatre_member(uuid) to authenticated;
