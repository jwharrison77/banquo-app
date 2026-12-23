# Build notes

Branch: `ticket/board-dashboard-budget` (off main at dd2f2a3). Two files changed, no new files or keys, so no script tags to add.

- `budgetService.js`: the scene cost loop moved out of `syncDepartmentCosts` into `sumSceneCostsCents` (with `toCents` beside it), word for word. New read-only `getBudgetStatus(production)` returns `{ totalBudget, totalAllocated, totalSpent, percentUsed, status }` or null.
- `BoardDashboard.jsx`: the budget line calls `getBudgetStatus`, shows the Total Budget (2 decimals, same as the dashboard's other money) and a status line with icon and words: Over Budget, Warning or On Track.

Contrast of the status text (computed): dark theme on stage 10.16 (danger), 13.38 (warning), 12.66 (success); light theme on white 6.47, 7.09, 7.68.

Checked in a node harness against the real service with a fake browser: 22 of 22 pass (acts and flat scenes, Over, Warning and On Track, no Total Budget, no saved budget, damaged key in four forms, damaged single budget and department, no writes at all, status and totals match the Production Budget after a real sync, and `syncDepartmentCosts` gives identical results and saved data to main for five productions). The compiled component also renders "Budget $1,000.00 ⚠ Over Budget" for a test production and no line for one with no Total Budget.

Differs from the brief: nothing.
