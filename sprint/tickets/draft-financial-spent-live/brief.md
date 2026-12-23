# Implementation Brief: Financial page spent figure

## Feature
Financial page spent figure goes stale until the Production Budget is opened

## Lane
Bug (Medium, proposed)

## Product Objective
The Financial page always shows the same spent figure and status as the Production Budget and the Board Dashboard.

## Business Rules
1. Spent per department is worked out live, the same way `getBudgetStatus` and the Production Budget sync do it: scene costs from `acts[].scenes[]` (flat `scenes[]` only when the acts hold none) plus the department's line items; departments with no scene costs, or productions with no scenes, use the saved spent.
2. Read only: working out the figure never writes it back.
3. Saved productions unreadable: use the saved spent, no crash.
4. Whole cents.

## Files or Areas Likely Affected
- `src/services/budgetService.js`: shared read-only helper `getSpentCents(production, departments)` used by both `calculateBudgetSummary` and `getBudgetStatus`; `calculateBudgetSummary(productionId, production?)` looks the production up when not passed; `getAllProductionsBudgetSummary` passes it.

## Do Not Change
- localStorage keys and shapes, including the saved `spent` field.
- `syncDepartmentCosts`, `getBudgetStatus` results, line item functions.
- Components.

## Open Decisions
D1 lane confirmation (doesn't change the build).

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change

**STATUS:** READY FOR BUILD
