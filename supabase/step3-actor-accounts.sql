-- Banquo cloud saving, step 3: performer accounts and the actor portal.
-- Run step 2 first. Then paste this whole file into Supabase > SQL Editor > New query, and click Run.
-- Safe to run again: running it twice leaves the same setup.
-- Every table has Row Level Security on:
--   * a performer's profile can only be changed by that performer;
--   * a theatre can read a performer's profile only after that performer chooses to share it with them;
--   * a theatre's show details only reach a performer that theatre has cast, signed in with that email.

-- The signed in person's email, only once the sign in code has confirmed it.
create or replace function public.my_verified_email()
returns text
language sql
security definer
stable
set search_path = public, auth
as $$
  select lower(email) from auth.users
  where id = auth.uid() and email_confirmed_at is not null;
$$;

-- A performer's own profile, in the same shape as an actor record in Banquo (saved as JSON text).
create table if not exists public.performer_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  email text not null default '',
  value text not null check (char_length(value) <= 8000000),
  updated_at timestamptz not null default now()
);

-- Which actors each theatre has on its roster (by email), and whether they are cast in a show.
-- The theatre's own browser keeps this list up to date.
create table if not exists public.theatre_roster (
  theatre_id uuid not null references public.theatres(id) on delete cascade,
  actor_id text not null check (char_length(actor_id) between 1 and 200),
  email text not null check (email = lower(email) and char_length(email) between 3 and 320),
  is_cast boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (theatre_id, actor_id)
);
create index if not exists theatre_roster_email on public.theatre_roster (email);

-- The private copy each cast actor gets: their shows, calendar, notes and messages.
create table if not exists public.actor_portal_data (
  theatre_id uuid not null,
  actor_id text not null,
  key text not null check (char_length(key) between 1 and 200),
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (theatre_id, actor_id, key),
  foreign key (theatre_id, actor_id) references public.theatre_roster(theatre_id, actor_id) on delete cascade
);

alter table public.performer_profiles enable row level security;
alter table public.theatre_roster enable row level security;
alter table public.actor_portal_data enable row level security;

-- True when the signed in performer is cast by this theatre as this actor.
create or replace function public.is_my_cast_record(t uuid, a text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.theatre_roster r
    where r.theatre_id = t and r.actor_id = a and r.is_cast
      and r.email = public.my_verified_email()
  );
$$;

-- Stamps a profile with its owner, their confirmed email and the time.
create or replace function public.stamp_performer_profile()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.user_id = auth.uid();
  new.email = coalesce(public.my_verified_email(), '');
  if new.email = '' then
    raise exception 'Confirm your email before saving a profile';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists performer_profiles_stamp on public.performer_profiles;
create trigger performer_profiles_stamp
  before insert or update on public.performer_profiles
  for each row execute function public.stamp_performer_profile();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists theatre_roster_touch on public.theatre_roster;
create trigger theatre_roster_touch
  before insert or update on public.theatre_roster
  for each row execute function public.touch_updated_at();

drop trigger if exists actor_portal_data_touch on public.actor_portal_data;
create trigger actor_portal_data_touch
  before insert or update on public.actor_portal_data
  for each row execute function public.touch_updated_at();

-- Performer profiles
drop policy if exists "Performers can see their own profile" on public.performer_profiles;
create policy "Performers can see their own profile" on public.performer_profiles
  for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "Performers can create their own profile" on public.performer_profiles;
create policy "Performers can create their own profile" on public.performer_profiles
  for insert to authenticated
  with check (user_id = auth.uid());
drop policy if exists "Performers can change their own profile" on public.performer_profiles;
create policy "Performers can change their own profile" on public.performer_profiles
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop policy if exists "Performers can delete their own profile" on public.performer_profiles;
create policy "Performers can delete their own profile" on public.performer_profiles
  for delete to authenticated
  using (user_id = auth.uid());

-- Theatre roster: only the theatre's members
drop policy if exists "Members can see their roster" on public.theatre_roster;
create policy "Members can see their roster" on public.theatre_roster
  for select to authenticated
  using (public.is_theatre_member(theatre_id));
drop policy if exists "Members can add to their roster" on public.theatre_roster;
create policy "Members can add to their roster" on public.theatre_roster
  for insert to authenticated
  with check (public.is_theatre_member(theatre_id));
drop policy if exists "Members can change their roster" on public.theatre_roster;
create policy "Members can change their roster" on public.theatre_roster
  for update to authenticated
  using (public.is_theatre_member(theatre_id))
  with check (public.is_theatre_member(theatre_id));
drop policy if exists "Members can remove from their roster" on public.theatre_roster;
create policy "Members can remove from their roster" on public.theatre_roster
  for delete to authenticated
  using (public.is_theatre_member(theatre_id));

-- Actor portal copies: the theatre's members manage them, the cast actor can only read their own
drop policy if exists "Members can see portal copies" on public.actor_portal_data;
create policy "Members can see portal copies" on public.actor_portal_data
  for select to authenticated
  using (public.is_theatre_member(theatre_id));
drop policy if exists "Cast actors can see their own copy" on public.actor_portal_data;
create policy "Cast actors can see their own copy" on public.actor_portal_data
  for select to authenticated
  using (public.is_my_cast_record(theatre_id, actor_id));
drop policy if exists "Members can add portal copies" on public.actor_portal_data;
create policy "Members can add portal copies" on public.actor_portal_data
  for insert to authenticated
  with check (public.is_theatre_member(theatre_id));
drop policy if exists "Members can change portal copies" on public.actor_portal_data;
create policy "Members can change portal copies" on public.actor_portal_data
  for update to authenticated
  using (public.is_theatre_member(theatre_id))
  with check (public.is_theatre_member(theatre_id));
drop policy if exists "Members can remove portal copies" on public.actor_portal_data;
create policy "Members can remove portal copies" on public.actor_portal_data
  for delete to authenticated
  using (public.is_theatre_member(theatre_id));

-- Table access for signed in people only. The policies above still apply.
grant select, insert, update, delete on public.performer_profiles to authenticated;
grant select, insert, update, delete on public.theatre_roster to authenticated;
grant select, insert, update, delete on public.actor_portal_data to authenticated;
revoke all on function public.my_verified_email() from public, anon;
revoke all on function public.is_my_cast_record(uuid, text) from public, anon;
grant execute on function public.my_verified_email() to authenticated;
grant execute on function public.is_my_cast_record(uuid, text) to authenticated;

-- Performers choose which theatres see their profile. One row per theatre they share with.
create table if not exists public.performer_shares (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  theatre_id uuid not null references public.theatres(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, theatre_id)
);
alter table public.performer_shares enable row level security;

-- True when this theatre has cast the signed in performer under their confirmed email.
create or replace function public.has_cast_me(t uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.theatre_roster r
    where r.theatre_id = t and r.is_cast and r.email = public.my_verified_email()
  );
$$;

-- True when the performer shared their profile with one of the signed in person's theatres,
-- and that theatre still has them on its roster under the profile's email.
create or replace function public.shared_with_my_theatre(owner uuid, e text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.performer_shares s
    join public.theatre_members m on m.theatre_id = s.theatre_id and m.user_id = auth.uid()
    join public.theatre_roster r on r.theatre_id = s.theatre_id and r.email = lower(e)
    where s.user_id = owner
  );
$$;

drop policy if exists "Performers can see who they share with" on public.performer_shares;
create policy "Performers can see who they share with" on public.performer_shares
  for select to authenticated
  using (user_id = auth.uid());
drop policy if exists "Performers can share with theatres that cast them" on public.performer_shares;
create policy "Performers can share with theatres that cast them" on public.performer_shares
  for insert to authenticated
  with check (user_id = auth.uid() and public.has_cast_me(theatre_id));
drop policy if exists "Performers can stop sharing" on public.performer_shares;
create policy "Performers can stop sharing" on public.performer_shares
  for delete to authenticated
  using (user_id = auth.uid());

drop policy if exists "Theatres can see profiles shared with them" on public.performer_profiles;
create policy "Theatres can see profiles shared with them" on public.performer_profiles
  for select to authenticated
  using (public.shared_with_my_theatre(user_id, email));

grant select, insert, delete on public.performer_shares to authenticated;
revoke all on function public.has_cast_me(uuid) from public, anon;
revoke all on function public.shared_with_my_theatre(uuid, text) from public, anon;
grant execute on function public.has_cast_me(uuid) to authenticated;
grant execute on function public.shared_with_my_theatre(uuid, text) to authenticated;
