# Implementation Brief: Data Management full backup calls an undefined productions method

## Feature
Data Management full backup calls an undefined productions method

## Lane
Bug

## Product Objective
Download Full Backup works again, and the numbers card shows, with an honest message when the saved productions can't be read.

## Business Rules
1. Read productions with `productionsService.isReadable()` then `getAll()`.
2. Unreadable productions: back up everything else, leave the `productions` field out of the file, and say so.
3. Numbers card: show "Productions couldn't be read" in place of a count while unreadable.
4. No other copy, layout, keys or restore changes.

## Acceptance Criteria
See `ticket.md`.

## Files or Areas Likely Affected
- `src/components/settings/DataManagementSettings.jsx` (`loadStats`, `handleFullBackup`, numbers card).

## Do Not Change
- localStorage keys and data shapes.
- Restore behavior.

## Open Decisions
None.

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change

**STATUS:** READY FOR BUILD
