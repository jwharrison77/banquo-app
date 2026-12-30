# Build notes

- Branch `ticket/backup-no-temp-passwords`, off main 26192fc.
- Node harness on the two helpers: password removed, bad JSON copied as is, same browser restore keeps it, empty browser restore leaves it out, older backup keeps its own. All pass.
- Left alone: the temporary password still shows in the toast after adding a client org and in a console log in `usersService.js`.

## QA in Jeremy's test Chrome (Browser 2627), 2026-12-30

His data saved first (21 keys) and restored after, matching exactly. Server on his Mac, branch `ticket/backup-no-temp-passwords`. The download and pop-ups were caught in the page, so no file went to his Downloads folder. The test client admin was added through `usersService.createClientAdminUser` and removed with the restore.

1. Test client admin added; Users settings shows its Temporary Password box. Pass.
2. Full backup file: no temporary password anywhere; the admin has every other field (13 of 14). Pass.
3. Restored into the same browser: the same temporary password still shows. Pass.
4. Users list cleared, then restored: the admin shows with no password box, app loads normally. Pass.
5. No console errors. Pass.
