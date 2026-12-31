-- Banquo cloud saving, step 4: donor sign in for the donor portal.
-- Run steps 2 and 3 first. Then paste this whole file into Supabase > SQL Editor > New query, and click Run.
-- Safe to run again: running it twice leaves the same setup.
-- Every table has Row Level Security on:
--   * only a theatre's members can list its donors or write their portal copies;
--   * a donor can only read the copy for a donor record under the email their sign in code confirmed;
--   * a donor can't write anything here, so a theatre that adds someone's email gets nothing back from them.

-- The signed in person's email, only once the sign in code has confirmed it (same as step 3).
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

-- Which donors each theatre has (by email). The theatre's own browser keeps this list up to date.
create table if not exists public.donor_roster (
  theatre_id uuid not null references public.theatres(id) on delete cascade,
  contact_id text not null check (char_length(contact_id) between 1 and 200),
  email text not null check (email = lower(email) and char_length(email) between 3 and 320),
  updated_at timestamptz not null default now(),
  primary key (theatre_id, contact_id)
);
create index if not exists donor_roster_email on public.donor_roster (email);

-- The private copy each donor gets: their own details, their own gifts, receipts and upcoming shows.
create table if not exists public.donor_portal_data (
  theatre_id uuid not null,
  contact_id text not null,
  key text not null check (char_length(key) between 1 and 200),
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (theatre_id, contact_id, key),
  foreign key (theatre_id, contact_id) references public.donor_roster(theatre_id, contact_id) on delete cascade
);

alter table public.donor_roster enable row level security;
alter table public.donor_portal_data enable row level security;

-- True when the signed in person is this theatre's donor under their confirmed email.
create or replace function public.is_my_donor_record(t uuid, c text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.donor_roster r
    where r.theatre_id = t and r.contact_id = c
      and r.email = public.my_verified_email()
  );
$$;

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

drop trigger if exists donor_roster_touch on public.donor_roster;
create trigger donor_roster_touch
  before insert or update on public.donor_roster
  for each row execute function public.touch_updated_at();

drop trigger if exists donor_portal_data_touch on public.donor_portal_data;
create trigger donor_portal_data_touch
  before insert or update on public.donor_portal_data
  for each row execute function public.touch_updated_at();

-- Donor list: only the theatre's members
drop policy if exists "Members can see their donors" on public.donor_roster;
create policy "Members can see their donors" on public.donor_roster
  for select to authenticated
  using (public.is_theatre_member(theatre_id));
drop policy if exists "Members can add donors" on public.donor_roster;
create policy "Members can add donors" on public.donor_roster
  for insert to authenticated
  with check (public.is_theatre_member(theatre_id));
drop policy if exists "Members can change donors" on public.donor_roster;
create policy "Members can change donors" on public.donor_roster
  for update to authenticated
  using (public.is_theatre_member(theatre_id))
  with check (public.is_theatre_member(theatre_id));
drop policy if exists "Members can remove donors" on public.donor_roster;
create policy "Members can remove donors" on public.donor_roster
  for delete to authenticated
  using (public.is_theatre_member(theatre_id));

-- Donor portal copies: the theatre's members manage them, the donor can only read their own
drop policy if exists "Members can see donor copies" on public.donor_portal_data;
create policy "Members can see donor copies" on public.donor_portal_data
  for select to authenticated
  using (public.is_theatre_member(theatre_id));
drop policy if exists "Donors can see their own copy" on public.donor_portal_data;
create policy "Donors can see their own copy" on public.donor_portal_data
  for select to authenticated
  using (public.is_my_donor_record(theatre_id, contact_id));
drop policy if exists "Members can add donor copies" on public.donor_portal_data;
create policy "Members can add donor copies" on public.donor_portal_data
  for insert to authenticated
  with check (public.is_theatre_member(theatre_id));
drop policy if exists "Members can change donor copies" on public.donor_portal_data;
create policy "Members can change donor copies" on public.donor_portal_data
  for update to authenticated
  using (public.is_theatre_member(theatre_id))
  with check (public.is_theatre_member(theatre_id));
drop policy if exists "Members can remove donor copies" on public.donor_portal_data;
create policy "Members can remove donor copies" on public.donor_portal_data
  for delete to authenticated
  using (public.is_theatre_member(theatre_id));

-- Table access for signed in people only. The policies above still apply.
grant select, insert, update, delete on public.donor_roster to authenticated;
grant select, insert, update, delete on public.donor_portal_data to authenticated;
revoke all on function public.my_verified_email() from public, anon;
revoke all on function public.is_my_donor_record(uuid, text) from public, anon;
grant execute on function public.my_verified_email() to authenticated;
grant execute on function public.is_my_donor_record(uuid, text) to authenticated;
