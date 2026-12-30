# Build notes

Branch: claude/project-thread-p8d04c, off main at PR 46.

- src/components/AppRecovery.jsx: actor message for the notice.
- src/app/App.jsx (ActorPortalView): no longer throws or refuses on load or sidebar clicks while unreadable; notice above the content; Productions list, Calendar page and production pages show C2; reads through productionsService. The in-memory "last listed productions" cache is gone, since the note replaces the list.
- src/components/actor-portal/ActorSelfDashboard.jsx: My Productions shows C2; reads through productionsService.

Differs from the brief: none. Edge left as is: if the data breaks while the Calendar page is already open, its own Refresh button still shows the full limited recovery message (unchanged code in ActorPersonalCalendar). All files compile with Babel.
