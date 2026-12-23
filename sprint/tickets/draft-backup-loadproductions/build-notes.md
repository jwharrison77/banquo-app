# Build notes

Branch: `ticket/backup-loadproductions` (off main at 184b57a). One file changed: `src/components/settings/DataManagementSettings.jsx`.

- `loadStats`: productions count from `isReadable()` / `getAll()`; `null` when unreadable.
- `handleFullBackup`: same check; productions left out of the file when unreadable; alert wording per the ticket.
- Numbers card: "Productions couldn't be read" when the count is `null`.

Checked in a node harness that loads the real service files and runs the component: on main the backup alert is "Failed to create backup" in all three cases (2 productions, none, damaged); on the branch the three cases match the acceptance criteria and the saved productions are never written.

Differs from the brief: nothing.
