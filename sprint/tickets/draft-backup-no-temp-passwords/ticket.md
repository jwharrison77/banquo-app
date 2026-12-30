Requirements current as of 2026-12-30. Reflects all decisions through 2026-12-30.

# Full backups hold temporary passwords in plain text

**Type:** Bug
**Lane:** Bug (from the Banquo backlog, item 1)
**Severity:** Medium

## Summary

Adding a client organization creates an invited Client Admin user with a temporary password, saved in plain text on the user in `showsuite_users`. Since the full backup started copying every saved area (Dec 23), that password ends up in the backup file, readable by anyone who opens it. Banquo only shows the password on screen (Users and Organization settings) so the admin can send it along. Nothing checks it at sign in.

## Expected Behavior

The full backup file holds no temporary passwords. Restoring a backup into a browser that still shows a temporary password for the same user keeps it.

## Acceptance Criteria

- [ ] A full backup's `showsuite_users` has no `tempPassword` on any user; every other field is unchanged.
- [ ] Restoring that backup into the same browser keeps the temporary password still showing for an invited Client Admin.
- [ ] Restoring into an empty browser works; the invited user shows with no temporary password box.
- [ ] Older backups that still hold temporary passwords restore as before.
- [ ] Unreadable users data is copied as is, so a backup never fails because of it.

## Decisions
- 2026-12-30, Jeremy: leave temporary passwords out of backups (not keep with a warning).

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified. Actor portal passwords are stored hashed and stay in backups.
- **Data:** No keys renamed. `showsuite_users` keeps its shape; the optional `tempPassword` field is left out of the backup copy only.
