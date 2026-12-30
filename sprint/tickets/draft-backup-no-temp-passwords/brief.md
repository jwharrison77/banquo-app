# Implementation Brief: Leave temporary passwords out of full backups

## Lane
Bug (Medium)

## Business Rules
1. Full backup copies `showsuite_users` with `tempPassword` removed from each user.
2. Restore writes `showsuite_users` from the file, adding back `tempPassword` from this browser's current users with the same id when the file has none.
3. Any parse problem falls back to the stored or file value as is.

## Files Affected
- `src/components/settings/DataManagementSettings.jsx`: `withoutTempPasswords`, `withCurrentTempPasswords`, used in full backup and restore.

## Do Not Change
- Other backup keys, the backup file format, how temporary passwords are made or shown.

**STATUS:** READY FOR BUILD
