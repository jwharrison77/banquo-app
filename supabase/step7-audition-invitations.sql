-- Banquo cloud saving, step 7: performers answer audition invitations from their own device.
-- Run step 3 and step 6 first. Then paste this whole file into Supabase > SQL Editor > New query, and click Run.
-- Safe to run again: running it twice leaves the same setup.
-- Row Level Security stays on everywhere:
--   * a performer the theatre invited to audition (not only one it cast) can read their own portal copy,
--     which for an invited performer holds only their message threads and personal calendar;
--   * a performer can only send an answer for a roster record under the email their sign in code confirmed;
--   * only the theatre's owner, Venue Managers and Board Members can read answers and clear them once brought in.

-- The theatre's browser marks actors it sent an audition invitation to.
alter table public.theatre_roster add column if not exists is_invited boolean not null default false;

-- True when the signed in performer is this theatre's actor record, cast or invited to audition.
create or replace function public.is_my_portal_record(t uuid, a text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.theatre_roster r
    where r.theatre_id = t and r.actor_id = a and (r.is_cast or r.is_invited)
      and r.email = public.my_verified_email()
  );
$$;

drop policy if exists "Cast actors can see their own copy" on public.actor_portal_data;
create policy "Cast actors can see their own copy" on public.actor_portal_data
  for select to authenticated
  using (public.is_my_portal_record(theatre_id, actor_id));

-- Answers a performer sends from home. The theatre's browser brings each one in and then removes it here.
create table if not exists public.audition_responses (
  id uuid primary key default gen_random_uuid(),
  theatre_id uuid not null,
  actor_id text not null,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  value text not null check (char_length(value) <= 20000),
  created_at timestamptz not null default now(),
  foreign key (theatre_id, actor_id) references public.theatre_roster(theatre_id, actor_id) on delete cascade
);
create index if not exists audition_responses_theatre on public.audition_responses (theatre_id);
alter table public.audition_responses enable row level security;

-- Stamps each answer with the signed in performer and the time, whatever the browser sent.
create or replace function public.stamp_audition_response()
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

drop trigger if exists audition_responses_stamp on public.audition_responses;
create trigger audition_responses_stamp
  before insert on public.audition_responses
  for each row execute function public.stamp_audition_response();

drop policy if exists "Performers can see their own answers" on public.audition_responses;
create policy "Performers can see their own answers" on public.audition_responses
  for select to authenticated
  using (user_id = auth.uid() and public.is_my_portal_record(theatre_id, actor_id));
drop policy if exists "Performers can send answers" on public.audition_responses;
create policy "Performers can send answers" on public.audition_responses
  for insert to authenticated
  with check (public.is_my_portal_record(theatre_id, actor_id));
drop policy if exists "Editors can see answers" on public.audition_responses;
create policy "Editors can see answers" on public.audition_responses
  for select to authenticated
  using (public.is_theatre_editor(theatre_id));
drop policy if exists "Editors can clear answers" on public.audition_responses;
create policy "Editors can clear answers" on public.audition_responses
  for delete to authenticated
  using (public.is_theatre_editor(theatre_id));

grant select, insert, delete on public.audition_responses to authenticated;
revoke all on function public.is_my_portal_record(uuid, text) from public, anon;
grant execute on function public.is_my_portal_record(uuid, text) to authenticated;
