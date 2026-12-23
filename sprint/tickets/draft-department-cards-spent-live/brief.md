# Implementation Brief: department budget cards

## Feature
Department budget cards show a stale spent figure

## Lane
Bug (Low, proposed)

## Product Objective
Every budget screen shows the same spent figure for a department.

## Business Rules
1. A card's Spent comes from the same live calculation as the Financial page (`getSpentCents` in `budgetService.js`): scene costs plus the department's line items; no scenes means the saved spent.
2. The page's own copy of the production is used, so the card follows edits made on that page straight away.
3. Read only: no new writes.
4. Whole cents.

## Files or Areas Likely Affected
- `src/services/budgetService.js`: new read-only `getDepartmentSpent(production, departments, department)`.
- `getBudgetData` in `LightingView.jsx`, `SoundDepartmentView.jsx`, `PropsView.jsx`, `WardrobeView.jsx`, `SetDesignView.jsx`.

## Do Not Change
- localStorage keys and shapes, including the saved `spent` field.
- `syncDepartmentCosts`, `calculateBudgetSummary`, `getBudgetStatus`, line item functions.
- Card layout and wording.

## Open Decisions
D1 lane confirmation (doesn't change the build).

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change

**STATUS:** READY FOR BUILD
