# Implementation Brief: Performer accounts

## Lane
Committed (Cloud saving with Supabase, step 3 of 5)

## Business Rules
1. `performerCloudService` uses its own Supabase client (session key `banquo_performer_session`). Signed in performers never write theatre localStorage keys; cloud data stays in memory.
2. `window.actorPortalData` is the only read path for the portal. With no performer signed in it reads this browser exactly as before.
3. `actorPortalPublisher` runs only while cloud saving is linked and the linked staff member is signed in, after each completed save. It does nothing if actors or productions can't be read.
4. Theatre copy per cast actor: trimmed productions (no costs or department data), calendar events by the actor calendar's own rule with whitelisted fields, castmates' names, production staff names and roles, their rehearsal notes, their message threads, their personal calendar.
5. Performer profile edits merge into `showsuite_actors` keeping `credentials`, `rehearsalNotes` and the theatre's email.
6. RLS: performers read `actor_portal_data` only when `theatre_roster` has their confirmed email and `is_cast`; theatres read `performer_profiles` only for roster emails; only the owner writes a profile.

## Files Affected
`supabase/step3-actor-accounts.sql` (new), `src/services/performerCloudService.js` (new), `src/services/actorPortalPublisher.js` (new), `src/components/actor-portal/ActorReadOnlyMessages.jsx` (new), `ActorLogin.jsx`, `ActorSelfDashboard.jsx`, `ActorPersonalCalendar.jsx`, `ActorSelfProfileEditor.jsx`, `CharacterCastList.jsx`, `src/app/App.jsx`, `cloudAuthService.js` (exports `friendlyError`), `cloudSyncService.js` (exports `getLink`), `style.css`, `index.html`, `index.production.html`, `privacy.html`, `terms.html`, `knowledge/banquo/data-contract.md`, `knowledge/banquo/storage-keys.generated.md`.

## Do Not Change
Any existing key's name or shape, `gate.html` and the access check, step 2 tables.

**STATUS:** READY FOR BUILD
