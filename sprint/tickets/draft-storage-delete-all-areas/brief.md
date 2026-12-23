# Implementation Brief: Storage Used, Storage Details and Reset All Data miss volunteers, calendars and other saved data

## Feature
Storage Used, Storage Details and Reset All Data miss volunteers, calendars and other saved data

## Lane
Bug

## Product Objective
The Data Management tools count and delete exactly what the full backup saves, plus every `showsuite_` key.

## Business Rules
1. One check, `isBanquoDataKey`: starts with `showsuite_` or passes `isBackupKey`.
2. Keys are collected into a list first, then counted or removed.
3. Every read and remove is in try/catch.
4. No copy, layout or other behavior changes, apart from the new failure pop-up in the ticket.

## Acceptance Criteria
See `ticket.md`.

## Files or Areas Likely Affected
- `src/components/settings/DataManagementSettings.jsx` (`calculateStorageUsed`, `handleShowStorageDetails`, `handleResetAllData`).

## Do Not Change
- localStorage keys and data shapes.
- The backup list and backup or restore behavior.
- The access check.

## Open Decisions
None.

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change

**STATUS:** READY FOR BUILD
