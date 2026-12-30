# Build notes

Branch: claude/project-thread-p8d04c, off main at PR 46.

- src/components/AppRecovery.jsx: actor message for the notice.
- src/app/App.jsx (ActorPortalView): no longer throws or refuses on load or sidebar clicks while unreadable; notice above the content; Productions list, Calendar page and production pages show C2; reads through productionsService. The in-memory "last listed productions" cache is gone, since the note replaces the list.
- src/components/actor-portal/ActorSelfDashboard.jsx: My Productions shows C2; reads through productionsService.

Differs from the brief: none. Edge left as is: if the data breaks while the Calendar page is already open, its own Refresh button still shows the full limited recovery message (unchanged code in ActorPersonalCalendar). All files compile with Babel.

## QA results (2026-12-30, Jeremy's test Chrome, Browser 2627, local server 8080)

Test data saved before and restored after (all 21 keys matched). Opened the actor portal as a sample actor with a test session, removed by the restore.
1. Pass. With `{}`: portal and sidebar load, notice with Try Again only; profile completion shows; My Productions shows the note.
2. Pass. Sidebar Productions shows the note; Calendar page shows the note; Messages, Resources and Rehearsal Notes open with no recovery message.
3. Pass. With `not json`, Try Again says "Checked again..."; after restoring productions, Try Again shows the real productions in the sidebar and My Productions.
4. Pass. Healthy data: productions list, My Productions and My Calendar work as before.
