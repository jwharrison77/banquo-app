# Build notes

Branch: `ticket/backup-all-data` (off main at f0ed858). One file changed: `src/components/settings/DataManagementSettings.jsx`.

- `BACKUP_KEYS`, `BACKUP_KEY_PREFIXES` and `isBackupKey` inside the component.
- `handleFullBackup`: walks localStorage, copies every matching key's text into `data.savedKeys`; version 1.1.0.
- `handleRestoreBackup`: checks `savedKeys` is a plain object before any write (otherwise "Invalid backup file format"), keeps only allowlisted keys with text values, writes them after the existing fields.

Checked in a node harness that runs the real component with a fake browser: 34 of 34 checks pass (new areas in the file and copied exactly, sessions and layout left out, unreadable productions case, round trip restore, unknown keys and non text values skipped, bad shape writes nothing, a 1.0.0 backup still restores and leaves other data alone).

Differs from the brief: nothing.
