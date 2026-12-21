# Implementation Brief: Recovery message switches to the general wording when the productions data comes back

## Feature
Recovery message switches to the general wording when the productions data comes back

## Lane
Bug

## Product Objective
The recovery message keeps saying what actually happened until the user presses Try Again.

## Business Rules
1. The boundary decides between the productions message and the general message once, when the screen fails.
2. Try Again keeps checking the data live, exactly as today.
3. No copy, layout, focus or data changes.

## Acceptance Criteria
See `ticket.md`.

## Files or Areas Likely Affected
- `src/components/AppRecovery.jsx`, `AppErrorBoundary`.

## Do Not Change
- localStorage keys and data.
- The recovery surface's copy and buttons.

## Open Decisions
None.

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change

**STATUS:** READY FOR BUILD
