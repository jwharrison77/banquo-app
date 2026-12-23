# Implementation Brief: Full backup leaves out budgets, volunteers, calendars and other saved data

## Feature
Full backup leaves out budgets, volunteers, calendars and other saved data

## Lane
Bug

## Product Objective
The full backup really is full, and Restore from Backup brings all of it back.

## Business Rules
1. One allowlist of data keys plus per production and per actor prefixes, inside `DataManagementSettings`.
2. Backup copies each matching key's stored text as is into `data.savedKeys`. Version 1.1.0.
3. Restore checks `savedKeys` shape before writing anything, writes only allowlisted keys with text values, and leaves other saved data alone.
4. Backups without `savedKeys` restore exactly as before.
5. No copy, layout or other behavior changes.

## Acceptance Criteria
See `ticket.md`.

## Files or Areas Likely Affected
- `src/components/settings/DataManagementSettings.jsx` (`handleFullBackup`, `handleRestoreBackup`).

## Do Not Change
- localStorage keys and data shapes.
- The existing `data.*` fields in the backup file.

## Open Decisions
None.

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change

**STATUS:** READY FOR BUILD
