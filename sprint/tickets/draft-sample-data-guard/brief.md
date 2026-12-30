# Implementation Brief: Sample data never replaces saved work

## Lane
Bug (High)

## Business Rules
1. Start up seeds sample data only when none of the saved work keys exist (list in `dataInitializer.js`). `showsuite_campaigns` and `showsuite_donor_levels` don't count, since their services write defaults on every load before the check.
2. Volunteer sample data seeds only if none of its four keys exist and the main sample data seeded in this same load (or no saved work exists).
3. A storage read error counts as saved work: seed nothing.

## Files Affected
- `src/utils/dataInitializer.js`: `hasSavedBanquoWork()`, used by `initializeSampleData`.
- `src/utils/volunteerDataInitializer.js`: same first-run rule.

## Do Not Change
- localStorage keys and shapes, `forceResetDemoData`, Delete All Data.

**STATUS:** READY FOR BUILD
