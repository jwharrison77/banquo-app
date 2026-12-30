# Build notes

Branch: claude/project-thread-p8d04c, off main at PR 47.

- src/components/AppRecovery.jsx: department message for the notice.
- src/components/DepartmentDashboard.jsx: reads through productionsService without throwing; notice at top; counts "Not available"; Budget, Alerts, Upcoming Events and My Productions show C2; count line hidden; focus refresh keeps the last good data while unreadable.

Differs from the brief: none. Both files compile with Babel.

## QA results (2026-12-30, Jeremy's test Chrome, Browser 2627, local server 8080)

Test data saved before and restored after (all 21 keys matched). Opened as the Props role.
1. Pass. With `{}`: title and notice with Download Productions Data and Try Again; all four counts "Not available"; Budget, Alerts, Upcoming Events and My Productions show the note; Alerts has no count and no "everything looks good".
2. Pass. With `not json`, Try Again says "Checked again..."; after restoring productions, Try Again shows 3 productions, 20 items and the real panels.
3. Pass. Healthy data looked as before.
