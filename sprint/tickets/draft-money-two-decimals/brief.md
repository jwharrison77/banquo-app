# Implementation Brief: Money shows two decimals (piece 1, Production Budget)

STATUS: READY FOR BUILD

## Feature
One shared way to show money, used first on the Production Budget screen.

## Lane
Maintenance

## Product Objective
Every amount on the Production Budget screen reads like $39.50 or $1,250.00, never $39.5.

## Business Rules
1. A shared helper, `window.formatMoney(amount)` in `src/utils/money.js`, returns US dollars with a comma for thousands and exactly two decimals: $39.50, $1,250.00, $0.00. A negative amount reads -$12.00.
2. Missing or unreadable amounts show $0.00 instead of breaking the screen.
3. Screens that show a loss with their own wording ("in the red", "Over by") keep that wording, with two decimals.
4. Display only. Stored amounts, typed values in fields and exports don't change.
5. Chart hover labels use the helper. Numbers along chart edges stay whole dollars.

## Piece 1 scope
- Production Budget header (Total Budget, Allocated, Spent, Remaining)
- Overview tab, including the department list and the over budget warning
- Departments tab, including the line item table
- Royalties tab cap label and the slider value labels (ticket price, flat fee, per performance, per seat, minimum guarantee)
- Revenue tab, including donation allocations
- The "split evenly" pop-up message
- Hover labels on the Overview, Royalties and Revenue charts

## Files or Areas Likely Affected
- `src/utils/money.js` (new), wired in `index.html` and `index.production.html` before `validations.js`
- `src/components/budget/ProductionBudgetManager.jsx`, `BudgetOverview.jsx`, `DepartmentsBudget.jsx`, `RevenueBudget.jsx`, `DonationAllocationManager.jsx`, `BudgetOverviewCharts.jsx`, `RoyaltiesChart.jsx`, `RevenueChart.jsx`

## Do Not Change
- localStorage keys and shapes
- How amounts are calculated or rounded before saving
- Royalties and Break-even tab figures that already show two decimals with a comma
- Exports

## Piece 2 scope (2026-12-23)
- Budget widget (`BudgetDashboardWidget.jsx`, on the admin dashboard): totals and each production's row
- Financial page production budgets list (`ProductionBudgetsFinancialView.jsx`): totals and each production's row
- Restricted funds card (`RestrictedFundsWidget.jsx`, Financial page)
- Board Dashboard already shows two decimals; no change.
