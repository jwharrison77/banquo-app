-- Banquo cloud saving, step 6: staff roles decide what each staff member can load and save.
-- Run steps 2 to 5 first. Then paste this whole file into Supabase > SQL Editor > New query, and click Run.
-- Safe to run again: running it twice leaves the same setup.
-- Row Level Security stays on. What changes:
--   * each staff member has a role (Venue Manager, Board Member or Accounting Manager), set only by the
--     theatre's owner from Settings, User Management. Someone with no role set yet gets Accounting Manager,
--     the most limited one, until the owner's Banquo sends their role;
--   * Venue Managers load and save everything, like the owner;
--   * Board Members load everything but can't change the Users list, the organization's details or
--     import settings;
--   * Accounting Managers only load money and donor data, and can't save anything;
--   * only the owner and Venue Managers can remove saved data from the cloud;
--   * the actor and donor portal tables are kept up to date only by the owner, Venue Managers and
--     Board Members (Accounting Managers can't read or change them).
-- Banquo keeps the same lists in src/services/staffAccess.js. Change both together.

-- The staff member's role, and the role an invite will give them when they join.
alter table public.theatre_members
  add column if not exists staff_role text not null default 'accounting_manager';
alter table public.theatre_members drop constraint if exists theatre_members_staff_role_check;
alter table public.theatre_members add constraint theatre_members_staff_role_check
  check (staff_role in ('venue_manager', 'board_member', 'accounting_manager'));

alter table public.theatre_invites
  add column if not exists staff_role text not null default 'accounting_manager';
alter table public.theatre_invites drop constraint if exists theatre_invites_staff_role_check;
alter table public.theatre_invites add constraint theatre_invites_staff_role_check
  check (staff_role in ('venue_manager', 'board_member', 'accounting_manager'));

-- How much of the theatre the signed in person can reach:
-- 'full' (owner or Venue Manager), 'board' (Board Member), 'view' (Accounting Manager), or null.
create or replace function public.my_theatre_access(t uuid)
returns text
language sql
security definer
stable
set search_path = public
as $$
  select case
    when m.role = 'owner' or m.staff_role = 'venue_manager' then 'full'
    when m.staff_role = 'board_member' then 'board'
    else 'view'
  end
  from public.theatre_members m
  where m.theatre_id = t and m.user_id = auth.uid()
  limit 1;
$$;

-- True when the signed in person keeps the theatre's portals up to date (owner, Venue Manager, Board Member).
create or replace function public.is_theatre_editor(t uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(public.my_theatre_access(t) in ('full', 'board'), false);
$$;

-- True when the signed in person can load this saved data key.
create or replace function public.can_read_theatre_key(t uuid, k text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select case public.my_theatre_access(t)
    when 'full' then true
    when 'board' then true
    when 'view' then k = any (array[
    'showsuite_donations', 'showsuite_contacts', 'showsuite_campaigns', 'showsuite_donorLevels',
    'showsuite_donor_levels', 'showsuite_production_budgets', 'showsuite_productions',
    'showsuite_organization', 'showsuite_org_info', 'showsuite_org_runway',
    'showsuite_branding_version', 'scenestave_theme_mode', 'scenestave_button_theme',
    'scenestave_alloc_mode', 'scenestave_locked_depts', 'banquo_pledges', 'showsuite_users',
    'showsuite_notifications', 'showsuite_acknowledgment_templates', 'showsuite_report_history',
    'showsuite_user_preferences'
    ])
    else false
  end;
$$;

-- True when the signed in person can save this saved data key.
create or replace function public.can_save_theatre_key(t uuid, k text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select case public.my_theatre_access(t)
    when 'full' then true
    when 'board' then not (k = any (array[
    'showsuite_users', 'showsuite_organization', 'showsuite_org_info',
    'showsuite_branding_version', 'showsuite_user_preferences', 'showsuite_import_logs',
    'showsuite_mapping_presets'
    ]))
    else false
  end;
$$;

-- Saved data: each key is loaded and saved by role
drop policy if exists "Members can read saved data" on public.theatre_data;
create policy "Members can read saved data" on public.theatre_data
  for select to authenticated
  using (public.can_read_theatre_key(theatre_id, key));
drop policy if exists "Members can add saved data" on public.theatre_data;
create policy "Members can add saved data" on public.theatre_data
  for insert to authenticated
  with check (public.can_save_theatre_key(theatre_id, key));
drop policy if exists "Members can change saved data" on public.theatre_data;
create policy "Members can change saved data" on public.theatre_data
  for update to authenticated
  using (public.can_save_theatre_key(theatre_id, key))
  with check (public.can_save_theatre_key(theatre_id, key));
drop policy if exists "Members can remove saved data" on public.theatre_data;
create policy "Members can remove saved data" on public.theatre_data
  for delete to authenticated
  using (public.my_theatre_access(theatre_id) = 'full');

-- Actor and donor portal tables: only the owner, Venue Managers and Board Members
alter policy "Members can see their roster" on public.theatre_roster
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can add to their roster" on public.theatre_roster
  with check (public.is_theatre_editor(theatre_id));
alter policy "Members can change their roster" on public.theatre_roster
  using (public.is_theatre_editor(theatre_id))
  with check (public.is_theatre_editor(theatre_id));
alter policy "Members can remove from their roster" on public.theatre_roster
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can see portal copies" on public.actor_portal_data
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can add portal copies" on public.actor_portal_data
  with check (public.is_theatre_editor(theatre_id));
alter policy "Members can change portal copies" on public.actor_portal_data
  using (public.is_theatre_editor(theatre_id))
  with check (public.is_theatre_editor(theatre_id));
alter policy "Members can remove portal copies" on public.actor_portal_data
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can see their donors" on public.donor_roster
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can add donors" on public.donor_roster
  with check (public.is_theatre_editor(theatre_id));
alter policy "Members can change donors" on public.donor_roster
  using (public.is_theatre_editor(theatre_id))
  with check (public.is_theatre_editor(theatre_id));
alter policy "Members can remove donors" on public.donor_roster
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can see donor copies" on public.donor_portal_data
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can add donor copies" on public.donor_portal_data
  with check (public.is_theatre_editor(theatre_id));
alter policy "Members can change donor copies" on public.donor_portal_data
  using (public.is_theatre_editor(theatre_id))
  with check (public.is_theatre_editor(theatre_id));
alter policy "Members can remove donor copies" on public.donor_portal_data
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can see donor changes" on public.donor_profile_edits
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can clear donor changes" on public.donor_profile_edits
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can see pledges" on public.donor_pledges
  using (public.is_theatre_editor(theatre_id));
alter policy "Members can clear pledges" on public.donor_pledges
  using (public.is_theatre_editor(theatre_id));

-- Joins every theatre that invited the signed in person's confirmed email, with the role the invite holds,
-- then clears those invites. Returns how many theatres they joined.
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
  insert into public.theatre_members (theatre_id, user_id, role, staff_role)
    select theatre_id, auth.uid(), 'staff', staff_role from public.theatre_invites where email = my_email
    on conflict (theatre_id, user_id) do nothing;
  get diagnostics joined = row_count;
  delete from public.theatre_invites where email = my_email;
  return joined;
end;
$$;

-- The owner's Banquo sends each user's role from the Users list (a list of {"email", "role"}).
-- Sets the role on staff who joined and on invites still waiting. Returns the emails of staff who joined,
-- so the owner's Users list can show them as active.
create or replace function public.sync_staff_roles(t uuid, roles jsonb)
returns setof text
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_theatre_owner(t) then
    raise exception 'Only the theatre owner can set staff roles.';
  end if;
  update public.theatre_members m
    set staff_role = r.role
    from auth.users u, jsonb_to_recordset(coalesce(roles, '[]'::jsonb)) as r(email text, role text)
    where m.theatre_id = t
      and m.role = 'staff'
      and m.user_id = u.id
      and lower(u.email) = lower(r.email)
      and r.role in ('venue_manager', 'board_member', 'accounting_manager');
  update public.theatre_invites i
    set staff_role = r.role
    from jsonb_to_recordset(coalesce(roles, '[]'::jsonb)) as r(email text, role text)
    where i.theatre_id = t
      and i.email = lower(r.email)
      and r.role in ('venue_manager', 'board_member', 'accounting_manager');
  return query
    select lower(u.email)::text
    from public.theatre_members m
    join auth.users u on u.id = m.user_id
    where m.theatre_id = t and m.role = 'staff';
end;
$$;

revoke all on function public.my_theatre_access(uuid) from public, anon;
grant execute on function public.my_theatre_access(uuid) to authenticated;
revoke all on function public.is_theatre_editor(uuid) from public, anon;
grant execute on function public.is_theatre_editor(uuid) to authenticated;
revoke all on function public.can_read_theatre_key(uuid, text) from public, anon;
grant execute on function public.can_read_theatre_key(uuid, text) to authenticated;
revoke all on function public.can_save_theatre_key(uuid, text) from public, anon;
grant execute on function public.can_save_theatre_key(uuid, text) to authenticated;
revoke all on function public.accept_theatre_invites() from public, anon;
grant execute on function public.accept_theatre_invites() to authenticated;
revoke all on function public.sync_staff_roles(uuid, jsonb) from public, anon;
grant execute on function public.sync_staff_roles(uuid, jsonb) to authenticated;
