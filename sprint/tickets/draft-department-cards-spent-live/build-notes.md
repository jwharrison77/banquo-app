# Build notes

Branch: `ticket/department-cards-spent-live` (off main at 1fb3f48). No new files, keys or script tags.

- `budgetService.js`: new read-only `getDepartmentSpent(production, departments, department)`, a thin wrapper on `getSpentCents` (the helper the Financial page and Board Dashboard use).
- The five department pages' `getBudgetData` take Spent from it, passing the page's own production (Lighting and Sound use their live local copy). If the service isn't loaded, the saved figure is used as before.

Checked in a node harness against the real service: 12 of 12 pass (scene costs to the cent, line items plus scene costs, same figure as the Financial page summary and as the Production Budget sync, no scenes or no production falls back to saved spent, flat scenes, no writes).

Differs from the brief: nothing.
