-- Banquo cloud saving, step 3 update: performers choose which theatres see their profile.
-- Only for a project that already ran step3-actor-accounts.sql before Dec 31, 2026.
-- Paste this whole file into Supabase > SQL Editor > New query, and click Run. Safe to run again.

-- The old rule let any theatre with an email on its roster see that profile. Remove it.
drop policy if exists "Theatres can see profiles on their roster" on public.performer_profiles;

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
