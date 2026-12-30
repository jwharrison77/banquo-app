# Build notes

Branch: claude/project-thread-p8d04c, off main at PR 45.

- src/components/AppRecovery.jsx: notice takes stillWorks "donor" and a limited prop; donor copy added.
- src/components/donor-portal/DonorPortal.jsx: reads through productionsService; notice above the tabs; passes productionsUnreadable down.
- src/components/donor-portal/DonorDashboard.jsx: Upcoming Shows count and list show the note; gift form shows C3 for Support a Production and won't save it.
- src/components/donor-portal/DonorEvents.jsx: Events & Shows tab shows the note.

Differs from the brief: none. All files compile with Babel.

## QA results (2026-12-30, Jeremy's test Chrome, Browser 2627, local server 8080)

Test data saved before and restored after (all 21 keys matched). Signed in as a sample donor with a test session, removed by the restore.
1. Pass. With `{}`: notice with Try Again only, Upcoming Shows count "Not available", list shows the note; giving totals and Recent Donations real.
2. Pass. Events & Shows shows the note. My Profile, Donation History and Documents load.
3. Pass. Support a Production shows the note and Submit saved nothing; General Support $30 saved; productions data stayed `{}`. The portal reloads after a gift (existing) and came back with the notice.
4. Pass. With `not json`, Try Again says "Checked again..."; after restoring productions, Try Again cleared the notice and shows came back.
5. Pass. Healthy data looked as before.
