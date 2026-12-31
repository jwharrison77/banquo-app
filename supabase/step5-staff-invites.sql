-- Banquo cloud saving, step 5: email invites for staff.
-- Run steps 2 to 4 first. Then paste this whole file into Supabase > SQL Editor > New query, and click Run.
-- Safe to run again: running it twice leaves the same setup.
-- Row Level Security stays on:
--   * only a theatre's owner can see, add or cancel its invites;
--   * an invite only lets someone join once their sign in code has confirmed the invited email;
--   * invited staff join as staff, never as owner, so they can't delete the theatre's cloud copy.

-- True when the signed in person owns the theatre.
create or replace function public.is_theatre_owner(t uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.theatre_members
    where theatre_id = t and user_id = auth.uid() and role = 'owner'
  );
$$;

-- Who each theatre has invited (by email), until they sign in and join.
create table if not exists public.theatre_invites (
  theatre_id uuid not null references public.theatres(id) on delete cascade,
  email text not null check (email = lower(email) and char_length(email) between 3 and 320),
  invited_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (theatre_id, email)
);

alter table public.theatre_invites enable row level security;

drop policy if exists "Owners can see their invites" on public.theatre_invites;
create policy "Owners can see their invites" on public.theatre_invites
  for select to authenticated
  using (public.is_theatre_owner(theatre_id));

drop policy if exists "Owners can add invites" on public.theatre_invites;
create policy "Owners can add invites" on public.theatre_invites
  for insert to authenticated
  with check (public.is_theatre_owner(theatre_id) and invited_by = auth.uid());

drop policy if exists "Owners can cancel invites" on public.theatre_invites;
create policy "Owners can cancel invites" on public.theatre_invites
  for delete to authenticated
  using (public.is_theatre_owner(theatre_id));

-- Joins every theatre that invited the signed in person's confirmed email, then clears those invites.
-- Returns how many theatres they joined.
create or replace function public.accept_theatre_invites()
returns integer
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  my_email text;
  joined integer := 0;
begin
  select lower(email) into my_email from auth.users
  where id = auth.uid() and email_confirmed_at is not null;
  if my_email is null then
    return 0;
  end if;
  insert into public.theatre_members (theatre_id, user_id, role)
    select theatre_id, auth.uid(), 'staff' from public.theatre_invites where email = my_email
    on conflict (theatre_id, user_id) do nothing;
  get diagnostics joined = row_count;
  delete from public.theatre_invites where email = my_email;
  return joined;
end;
$$;

-- Lets a theatre's owner take a staff member (or their invite) back out by email.
-- Returns how many memberships were removed.
create or replace function public.remove_theatre_staff(t uuid, staff_email text)
returns integer
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  removed integer := 0;
begin
  if not public.is_theatre_owner(t) then
    raise exception 'Only the theatre owner can remove staff.';
  end if;
  delete from public.theatre_invites where theatre_id = t and email = lower(staff_email);
  delete from public.theatre_members m
    using auth.users u
    where m.theatre_id = t
      and m.user_id = u.id
      and m.role = 'staff'
      and lower(u.email) = lower(staff_email);
  get diagnostics removed = row_count;
  return removed;
end;
$$;

grant select, insert, delete on public.theatre_invites to authenticated;
revoke all on function public.is_theatre_owner(uuid) from public, anon;
grant execute on function public.is_theatre_owner(uuid) to authenticated;
revoke all on function public.accept_theatre_invites() from public, anon;
grant execute on function public.accept_theatre_invites() to authenticated;
revoke all on function public.remove_theatre_staff(uuid, text) from public, anon;
grant execute on function public.remove_theatre_staff(uuid, text) to authenticated;
