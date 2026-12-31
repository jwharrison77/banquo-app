-- Banquo cloud saving, step 4 part two: donors change their details and pledge gifts from home.
-- Run step4-donor-accounts.sql first. Then paste this whole file into Supabase > SQL Editor > New query, and click Run.
-- Safe to run again: running it twice leaves the same setup.
-- Every table has Row Level Security on:
--   * a donor can only send changes or pledges for a donor record under the email their sign in code confirmed,
--     so they only ever reach the theatre that has them on its donor list;
--   * only that theatre's members can read them, and only they can clear them once brought in.

-- A donor's latest changes to their own details, one row per theatre donor record.
create table if not exists public.donor_profile_edits (
  theatre_id uuid not null,
  contact_id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  value text not null check (char_length(value) <= 8000000),
  updated_at timestamptz not null default now(),
  primary key (theatre_id, contact_id),
  foreign key (theatre_id, contact_id) references public.donor_roster(theatre_id, contact_id) on delete cascade
);

-- Pledges a donor sends from home. The theatre's browser brings each one in and then removes it here.
create table if not exists public.donor_pledges (
  id uuid primary key default gen_random_uuid(),
  theatre_id uuid not null,
  contact_id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  value text not null check (char_length(value) <= 20000),
  created_at timestamptz not null default now(),
  foreign key (theatre_id, contact_id) references public.donor_roster(theatre_id, contact_id) on delete cascade
);
create index if not exists donor_pledges_theatre on public.donor_pledges (theatre_id);

alter table public.donor_profile_edits enable row level security;
alter table public.donor_pledges enable row level security;

-- Stamps each row with the signed in donor and the time, whatever the browser sent.
create or replace function public.stamp_donor_edit()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.user_id = auth.uid();
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.stamp_donor_pledge()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.user_id = auth.uid();
  new.created_at = now();
  return new;
end;
$$;

drop trigger if exists donor_profile_edits_stamp on public.donor_profile_edits;
create trigger donor_profile_edits_stamp
  before insert or update on public.donor_profile_edits
  for each row execute function public.stamp_donor_edit();

drop trigger if exists donor_pledges_stamp on public.donor_pledges;
create trigger donor_pledges_stamp
  before insert on public.donor_pledges
  for each row execute function public.stamp_donor_pledge();

-- Profile changes: the donor sends and reads their own; the theatre reads and clears them
drop policy if exists "Donors can see their own changes" on public.donor_profile_edits;
create policy "Donors can see their own changes" on public.donor_profile_edits
  for select to authenticated
  using (user_id = auth.uid() and public.is_my_donor_record(theatre_id, contact_id));
drop policy if exists "Donors can send changes" on public.donor_profile_edits;
create policy "Donors can send changes" on public.donor_profile_edits
  for insert to authenticated
  with check (public.is_my_donor_record(theatre_id, contact_id));
drop policy if exists "Donors can update their changes" on public.donor_profile_edits;
create policy "Donors can update their changes" on public.donor_profile_edits
  for update to authenticated
  using (user_id = auth.uid() and public.is_my_donor_record(theatre_id, contact_id))
  with check (public.is_my_donor_record(theatre_id, contact_id));
drop policy if exists "Members can see donor changes" on public.donor_profile_edits;
create policy "Members can see donor changes" on public.donor_profile_edits
  for select to authenticated
  using (public.is_theatre_member(theatre_id));
drop policy if exists "Members can clear donor changes" on public.donor_profile_edits;
create policy "Members can clear donor changes" on public.donor_profile_edits
  for delete to authenticated
  using (public.is_theatre_member(theatre_id));

-- Pledges: the donor sends and reads their own; the theatre reads and clears them
drop policy if exists "Donors can see their own pledges" on public.donor_pledges;
create policy "Donors can see their own pledges" on public.donor_pledges
  for select to authenticated
  using (user_id = auth.uid() and public.is_my_donor_record(theatre_id, contact_id));
drop policy if exists "Donors can send pledges" on public.donor_pledges;
create policy "Donors can send pledges" on public.donor_pledges
  for insert to authenticated
  with check (public.is_my_donor_record(theatre_id, contact_id));
drop policy if exists "Members can see pledges" on public.donor_pledges;
create policy "Members can see pledges" on public.donor_pledges
  for select to authenticated
  using (public.is_theatre_member(theatre_id));
drop policy if exists "Members can clear pledges" on public.donor_pledges;
create policy "Members can clear pledges" on public.donor_pledges
  for delete to authenticated
  using (public.is_theatre_member(theatre_id));

-- Table access for signed in people only. The policies above still apply.
grant select, insert, update, delete on public.donor_profile_edits to authenticated;
grant select, insert, delete on public.donor_pledges to authenticated;
