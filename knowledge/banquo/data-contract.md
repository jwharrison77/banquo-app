# Banquo Data Contract

Always loaded. Banquo has no backend: every user's data lives in their own browser's localStorage. A mistake here deletes real people's work with no way to recover it.

## Keys

1. **Never rename, remove or change the shape of an existing localStorage key.** Legacy prefixes are permanent: `showsuite_`, `scenestave_` (lowercase in code; older docs wrote it `SceneStave_`) and `tld_`. Unprefixed legacy keys (`volunteers`, `volunteerShifts`, `contacts`, `calendarEvents`, `calendar_events_{productionId}` and others) are permanent too. Renaming causes silent data loss.
2. A new key uses the `banquo_` prefix, and you add it to the generated list by running `npm run keys` and committing the result.
3. Every localStorage read or write is wrapped in try/catch and handles empty or corrupted data (missing key, invalid JSON, wrong type) without crashing the screen.

The full list, with files and line numbers: `knowledge/banquo/storage-keys.generated.md`.

## Productions and scenes

- **Scene Builder is the source of truth.** All department data for a scene (lighting, sound, wardrobe, props, set, rehearsal) lives on the scene object inside the production. Department views read and write scene data directly, both ways. No separate department storage.
- Productions are stored under `showsuite_productions` (managed by `src/services/productionsService.js`). There is no `tld_productions_v1` key in the code; that name only ever appeared in older documentation.
- In current code, scenes live at `production.acts[].scenes[]`. A few places still read a flat `production.scenes[]` (`budgetService.js`, `BoardDashboard.jsx`, `SetDesignView.jsx`, `DepartmentDashboard.jsx`). Read both shapes; write the `acts[].scenes[]` shape. Do not migrate one into the other without a Committed ticket.

## Budgets and money

- Department budgets belong to the production. Today they are stored in `showsuite_production_budgets`, an object keyed by production id, managed by `src/services/budgetService.js`.
- Item costs live in scene department data (for example a lighting fixture's `cost`).
- Totals are derived, never stored twice. Known drift: `budgetService` stores a `spent` value per department alongside the scene costs it is derived from. Don't add more stored totals.
- Money is accurate to the cent. Round only for display.

## Imports

CSV imports validate structure (required columns, types, act and scene references) before writing anything. A failed validation writes nothing.

## Cloud saving (Committed, step 2)

- `src/services/cloudSyncService.js` copies Banquo's data keys to the Supabase table `theatre_data`, one row per key, holding the key's stored text exactly. localStorage stays the working copy, and keys are never renamed or reshaped for the cloud.
- It watches saves by wrapping `Storage.prototype.setItem` (the original call runs first and its errors still reach the caller). Removing a whole key is not copied, so Delete All Data on one computer never empties the cloud copy.
- Which keys count as data: every `showsuite_` key except per person and screen layout keys, plus the full backup list. Keep `isSyncedKey` in step with `BACKUP_KEYS` in `DataManagementSettings.jsx` when either changes.
- `tempPassword` on `showsuite_users` never leaves the browser.
- Bookkeeping keys: `banquo_cloud_link`, `banquo_cloud_pending`, `banquo_cloud_synced`.
- The database setup lives in `supabase/step2-cloud-saving.sql`.

## Performer accounts (Committed, step 3)

- Performers sign in to the Actor Portal with an emailed code (`src/services/performerCloudService.js`, session in `banquo_performer_session`, separate from staff sign in). Their profile is theirs: one row in `performer_profiles`, in the same shape as an actor record minus `credentials` and `rehearsalNotes`.
- Signed in performers never write any theatre localStorage key. Their cloud data stays in memory, and the portal reads through `window.actorPortalData`, which reads this browser's data exactly as before when no performer is signed in.
- The theatre's browser (`src/services/actorPortalPublisher.js`, only while cloud saving is linked) lists roster emails in `theatre_roster` and writes each cast actor's trimmed copy to `actor_portal_data`: shows they're cast in (no budgets, costs or department data), calendar events the actor calendar shows them, castmates' names, production staff names, their rehearsal notes and their message threads. It also merges the profile edits of performers who shared their profile with this theatre into `showsuite_actors` (keeping `credentials`, `rehearsalNotes` and the theatre's email).
- If `showsuite_actors` or `showsuite_productions` can't be read, the publisher does nothing, so a damaged list can't empty the cloud.
- Row Level Security: a performer reads `actor_portal_data` only where `theatre_roster` has their confirmed email with `is_cast` true; a theatre reads `performer_profiles` only when that performer chose to share with it (`performer_shares`, which a performer can add only for a theatre that cast them) and the theatre still has their email on its roster.
- Bookkeeping keys: `banquo_performer_session`, `banquo_actor_portal_published`, `banquo_performer_merged`.
- The database setup lives in `supabase/step3-actor-accounts.sql`. A project that ran the first version runs `supabase/step3-update-profile-sharing.sql` once.

## Audition invitations from home (Committed, step 7)

- An actor with an audition invitation in one of their message threads is marked `is_invited` in `theatre_roster` and gets a portal copy even when not cast. With no casting, that copy holds no shows, castmates, staff or production events: only their own details, their threads and their personal calendar.
- A signed in performer answers an invitation in the Actor Portal's Messages. The answer goes to `audition_responses` (the thread, message, accept or decline, and the chosen time). They never write theatre localStorage.
- The publisher checks each answer against this browser's own copy (the thread includes that actor, the invitation is still pending, an accepted time is one the theatre offered), applies it with `messagesService.applyInvitationResponse` (the same code the Messages screen uses: status, auto reply, `calendar_events_{productionId}`, the show's `production.calendar` so it reaches the main Calendar and Dashboard, and `actor_calendar_{actorId}`), then clears every answer it read.
- Sharing a profile still needs a theatre that cast them; an invitation alone isn't enough.
- The database setup lives in `supabase/step7-audition-invitations.sql` (needs step 3 and step 6).

## Donor accounts (Committed, step 4)

- Donors sign in to the Donor Portal with an emailed code (`src/services/donorCloudService.js`, session in `banquo_donor_session`, separate from staff and performer sign in). Signed in donors never write any theatre localStorage key; their cloud data stays in memory, and the portal reads through `window.donorPortalData`, which reads this browser's data exactly as before when no donor is signed in (staff "view as donor", session in `donor_session_id`).
- The theatre's browser (`src/services/donorPortalPublisher.js`, only while cloud saving is linked) lists donor contacts with an email in `donor_roster` and writes each donor's copy to `donor_portal_data`: their contact details, their own gifts (no notes or allocations), their rank, receipts for money gifts (only once the theatre's name and tax ID are set, from either Organization Info or Settings, Organization), upcoming shows and the theatre's name.
- If `showsuite_contacts` or `showsuite_donations` can't be read, the publisher does nothing, so a damaged list can't empty the cloud.
- Row Level Security: a donor reads `donor_portal_data` only where `donor_roster` has their confirmed email. Donors can't write either table, so a theatre that adds someone's email gets nothing back from them.
- Bookkeeping keys: `banquo_donor_session`, `banquo_donor_portal_published`. The old stub's `donor_code_{email}` key is no longer written.
- Part two: a donor's changes to their details go to `donor_profile_edits` and their pledges to `donor_pledges`, each only for a theatre donor record under their confirmed email. The publisher brings edits into `showsuite_contacts` (name, phone, address, bio, photo, email choices; never the email) and pledges into `banquo_pledges`, then clears them from the cloud.
- Pledges live in `banquo_pledges` (`src/services/pledgesService.js`), apart from `showsuite_donations`, so they never count in any total. Mark Received on the Financial Donations screen records one as a donation dated today. `banquo_pledges` is in the cloud copy and the full backup. Each new pledge the publisher brings in adds a `type: 'pledge'` entry to `showsuite_notifications` (no `contactId`, so it shows only on the staff bell), and the staff Dashboard shows a waiting pledges notice read live from `banquo_pledges`.
- The database setup lives in `supabase/step4-donor-accounts.sql`, then `supabase/step4-donor-edits-and-pledges.sql`.

## Volunteers

- Volunteer records are contacts with `isVolunteer: true`, a `volunteerInfo` object or a "volunteer" tag. `src/services/volunteerStorageService.js` reads them from the main list `showsuite_contacts` and from the older volunteer list `contacts` (left out when the main list has the same ID or email), and saves each change back to the list the record came from. Approved applications go into `showsuite_contacts`, or mark the contact with the same email as a volunteer.
- Opportunities, shifts and applications stay in `volunteerOpportunities`, `volunteerShifts` and `volunteerApplications`. A shift's `slotsFilled` counts confirmed and completed assignments.
- Staff manage volunteers at `#/volunteer-management` (Contacts, Volunteers, Manage Volunteers).

## Notifications

- Notifications live in `showsuite_notifications` (managed by `src/services/notificationsService.js`). The `read` flag on each one is the invited person's own read state.
- What a viewer has read or cleared in the bell lives in `banquo_notifications_view` (`{ staff: { read, cleared }, contacts: { [contactId]: { cleared } } }`), never on the shared notification, so clearing or reading an alert never changes it for anyone else. It is per browser and not in the cloud copy, like `showsuite_staff_notifications_seen_at`. Staff alerts older than that seen at time count as read.

## Staff invites (Committed, step 5)

- The theatre's owner adds someone in Settings, User Management. While cloud saving is linked, Banquo saves their email in `theatre_invites` and shows the invite ready to send from the owner's own email (Open in Gmail, Open in Mail App, or Copy Invite). Nothing is emailed by Banquo itself.
- When the invited person signs in at Settings, Cloud Account, `cloudSyncService` calls `accept_theatre_invites()`, which adds them to `theatre_members` as `staff` only once their sign in code has confirmed the invited email, then clears the invite. They load the theatre's data with Use Cloud Copy, and their `showsuite_users` record turns from `invited` to `active`.
- Staff can't replace or delete the theatre's cloud copy: the Cloud Account screen hides those buttons, `startFromBrowser` refuses, and Row Level Security only lets the creator delete a theatre.
- Removing a user or cancelling an invite in User Management calls `remove_theatre_staff()` first (owner only), which takes them out of `theatre_members` and `theatre_invites`.
- Step 6 below closes the old gap where invited staff saw every screen.
- The database setup lives in `supabase/step5-staff-invites.sql`.

## Staff roles (Committed, step 6)

- A staff member's role comes from their row in Settings, User Management (Venue Manager, Board Member or Accounting Manager). The owner's browser sends every role to the cloud with `sync_staff_roles()` after the Users list saves, after an invite and on each load; it also marks staff who joined as active. The cloud keeps it in `theatre_members.staff_role` (and `theatre_invites.staff_role` until they join). Someone with no role sent yet gets Accounting Manager, the most limited.
- `src/services/staffAccess.js` lists what each role can open and which keys it can load and save. Row Level Security in `supabase/step6-staff-roles.sql` holds the same key lists. Change both together.
- Venue Managers load and save everything. Board Members load everything but can't save the Users list, organization details or import settings. Accounting Managers load only money and donor keys and save nothing. Only the owner and Venue Managers can remove cloud rows.
- The staff browser stores its role in `banquo_cloud_role` (per browser, not in the cloud copy) and forces `showsuite_user_role` to match, so the testing role box is hidden for staff. Keys a role can't load are removed from that browser; keys it can't save are never sent and the cloud copy replaces local edits to them.
- Only the owner, Venue Managers and Board Members publish the actor and donor portals, and only they can read or change those tables.
- Keys are whole lists, so anyone who can load contacts gets every contact.
