# QA Plan: Budget edits that look saved but aren't

Run on `ticket/budget-unsaved-notice`, local server on port 8080, in a test Chrome profile. Save the profile's Banquo data first and restore it at the end.

| # | Step | Expected |
|---|---|---|
| 1 | Healthy data. Sign in as Admin, open a production's Production Budget. | No notice. Footer shows a real Last updated time. |
| 2 | Change the Total Budget, click elsewhere, close and reopen. | New total kept. Last updated moved to now. No notice. |
| 3 | Click Sync Costs. | Same success or info message as before. |
| 4 | Save `showsuite_production_budgets`, then set it to `{broken`. Reload, open the same Production Budget. | Notice "Couldn't read the saved budget data" with ⚠ and body text shows under the header. Sync error toast as today. |
| 5 | Footer. | "Last updated: not available". |
| 6 | Switch through Overview, Departments, Revenue tabs. | Notice stays on every tab. |
| 7 | Change Total Budget, a department allocation and a revenue figure. | Notice still shows; footer still "not available". |
| 8 | Click Sync Costs. | Existing "Couldn't read the saved budget data, so no costs were synced" toast. |
| 9 | Read `showsuite_production_budgets`. | Still exactly `{broken`. |
| 10 | Screen reader check: read the notice's role. | Notice element has `role="alert"`; the icon is `aria-hidden`. |
| 11 | Dark and light theme: look at the notice. | Text clearly readable on both. |
| 12 | Restore saved budget data. Fill storage (test helper), click Sync Costs. | Error toast "Couldn't save your budget changes. Nothing was changed." Then free the filler. |
| 13 | Restore all saved data and reload. | Budgets back as before. |

## Results (2026-12-23, Jeremy's test Chrome, Browser 3, port 8080)

All 13 steps passed. The test profile's saved productions were already damaged from earlier QA, so a sample production "QA Budget Notice" stood in; every key was put back exactly as saved afterwards.

- Step 7: edits still show on screen until close (expected; the notice covers it).
- Step 11: light theme checked by switching the theme attribute in place (dark text on a light amber band).
- Step 12: full storage simulated by making the budget save throw a QuotaExceededError.
- Noted, not fixed: after a storage-full Sync Costs, the footer's Last updated shows the time of the refused save until the budget is reopened.
