# Build notes

Branch: `ticket/financial-spent-live` (off main at 47ae440). One file changed: `src/services/budgetService.js`. No new files, keys or script tags.

- New read-only helpers `findProduction(id)` and `getSpentCents(production, departments)`. The spent logic is the one `getBudgetStatus` already used, moved into the helper.
- `calculateBudgetSummary(productionId, production?)` now gets Spent (total and per department) from `getSpentCents`. `getAllProductionsBudgetSummary` passes each production in.
- `getBudgetStatus` calls the same helper, so the Board Dashboard and the Financial page can't drift apart again.

Checked in a node harness against the real service (old main copy beside it): 32 of 32 pass. Before any sync, the new summary equals main's summary after a Production Budget sync for productions with scenes in acts, flat scenes, no scenes and no budget; saved data after a summary is identical to main's (no new writes); `getBudgetStatus` and `syncDepartmentCosts` give identical results and saved data to main; Board Dashboard status and Financial spent agree; adding a line item keeps scene costs; unreadable productions fall back to saved spent; unreadable budgets stay untouched; $0.10 + $0.20 = $0.30.

Differs from the brief: nothing.
