# Implementation Brief: Budget edits that look saved but aren't

STATUS: READY FOR BUILD

## Feature
Unreadable budget data may be overwritten with a blank budget (rescoped: say clearly when budget edits can't be saved)

## Lane
Bug (Medium)

## Product Objective
While the saved budget data can't be read, the Production Budget says so for as long as it is open, never shows a made up Last updated time, and Sync Costs reports a storage-full save failure.

## Business Rules
1. "Can't be read" means `budgetService.getStorageStatus().loadFailed` is true. The storage guard already refuses every save in that state.
2. The notice (copy C1) sits under the header, above the tabs, on every tab. It has an icon and words, uses the warning tokens, and is announced once when it appears (`role="alert"`).
3. The footer shows copy C2 instead of a time while the data can't be read.
4. Sync Costs (button only, not the sync on open) shows copy C3 as an error toast when its save fails because storage is full.
5. Healthy data: no notice, real Last updated time, Sync Costs messages as today.

## Acceptance Criteria
See `ticket.md`.

## Files or Areas Likely Affected
- `src/components/budget/ProductionBudgetManager.jsx`

## Do Not Change
- `budgetService.js` and its storage guard.
- localStorage keys and data shapes.
- The donation allocation flow and other budget screens (out of scope per D2).
