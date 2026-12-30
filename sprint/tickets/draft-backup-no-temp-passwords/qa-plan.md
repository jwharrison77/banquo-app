# QA plan (test Chrome, data saved first and restored after)

1. Add a test client organization in Organization settings; Users settings shows its admin with a Temporary Password box.
2. Download Full Backup; the file's `showsuite_users` has no `tempPassword`, and the admin's email and other fields are there.
3. Restore that file in the same browser; the Temporary Password box still shows the same password.
4. Clear Banquo data, restore the file; the admin shows with no password box and the app loads normally.
5. No console errors.
