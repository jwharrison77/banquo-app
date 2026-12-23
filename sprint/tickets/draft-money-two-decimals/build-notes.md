# Build notes: piece 1 (Production Budget)

Branch: `ticket/money-two-decimals`

- New `src/utils/money.js` exposes `window.formatMoney`. Wired in both HTML files, before `validations.js`.
- About 49 amounts on the Production Budget screen now go through the helper.
- A raw negative net income used to read "$-500"; it now reads "-$500.00".
- Left as is: Royalties and Break-even figures (already two decimals with a comma, via a local `fmt`), chart edge labels (whole dollars), the "Last updated" time.
- QA found 5 Royalties slider labels showing raw numbers ($0, $12.5); now use the helper too.
- Not in this piece: budget widget, Financial production budgets list, RestrictedFundsWidget (piece 2).

## QA, 2026-12-23 (Browser 3, localhost:8080, sample production "QA Money Show")
- Header: $10,000.00 / $2,500.25 / $1,329.00 / $7,499.75. Pass.
- Overview: summaries, net income -$94.50, department list ($1,250.00 / $1,500.25). Pass.
- Departments: totals, "+1% = +$100.00", Spent per department, line item table $1,250.00. Pass.
- Revenue: +$1,234.50, -$1,329.00, -$94.50, "currently $94.50 in the red." Pass.
- Chart hover labels (budget doughnut, department bars, revenue doughnut): two decimals. Axis stays "$1,250". Pass.
- Royalties: "No cap" shows. Slider labels showed "$0": fixed in c63ff76.
- Recheck after c63ff76: $22.50, $1,250.00, $75.50, $1.50 and cap $3,500.25. Pass. No console errors. Data restored identical (29 keys).
- No console errors. His data restored identical (29 keys).
- The "split evenly" pop-up can't be reached today: its button isn't wired (onAutoAllocate is passed but never used). Left as is.

# Build notes: piece 2 (budget widget, Financial budgets list)

Branch: `ticket/money-two-decimals-batch2`, off main after PR 30.

- 19 amounts across `BudgetDashboardWidget.jsx`, `ProductionBudgetsFinancialView.jsx` and `RestrictedFundsWidget.jsx` now use `window.formatMoney`.
- Board Dashboard untouched (already two decimals).

## QA piece 2, 2026-12-23 (Browser 3, localhost:8080, sample production with a future show and one restricted donation)
- Financial page, Production Budgets tab: totals and the production row read $10,000.00, $2,500.25, $1,329.00, $1,234.50, -$94.50. Pass.
- Restricted funds card: $250.50 total and per fund. Pass.
- Admin dashboard budget widget: $10,000.00, $1,329.00, $1,234.50, -$94.50 and the production row. Pass.
- No console errors. His data restored identical (29 keys).
- Seen, out of scope (second ticket): Financial Overview and dashboard donation cards still show "$250.5".
