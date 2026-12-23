# QA plan: Financial page spent figure

Run on `ticket/financial-spent-live` at http://localhost:8080. Save a full snapshot first and put it back at the end. Use a sample production (active status, scenes inside acts).

| # | Step | Expected |
|---|---|---|
| Q1 | Production Budget: Total Budget $1,000, Props allocated $200; close. Add $250 of prop costs to a scene. Don't reopen the Production Budget | (setup) |
| Q2 | Copy `showsuite_production_budgets`, then open the Financial page | Spent $250, Status Over Budget |
| Q3 | Copy `showsuite_production_budgets` again | Identical to Q2's copy |
| Q4 | Board Member, Board Dashboard | Over Budget, same as Financial page |
| Q5 | Raise Props allocation to $270, reload Financial page | Warning; Board Dashboard Warning |
| Q6 | Open Production Budget | Total Spent $250, same as Financial page |
| Q7 | Add a Props line item with actual cost $5, then Financial page | Spent $255 |
| Q8 | Set `showsuite_productions` to `{broken` briefly, open Financial page | Page handles it (recovery surface or saved figures), no crash, key unchanged |
| Q9 | Restore snapshot, reload | Data as it started |

## Results (2026-12-23, Jeremy's Chrome, Banquo test profile, localhost:8080 on this branch)

His test profile data was saved first (snapshot in the tab's session storage) and put back exactly after (29 keys, no differences after reload). Its saved productions were already unreadable from earlier QA, so two test productions were used: QA Hamlet (Running, $250 of props in a scene inside Act 1, saved Props spent $0 to match a budget not reopened) and QA Tootsie (Running, no budget). The browser first served a cached copy of the old budget service; a forced reload of that file fixed it.

| # | Result |
|---|---|
| Q2 | Pass: Financial page, QA Hamlet: Spent $250, Net Income $-250, Over Budget, before its Production Budget was opened (old code showed $0 and On Track) |
| Q3 | Pass: saved budgets identical before and after opening the Financial page |
| Q4 | Pass: Board Member, Board Dashboard: "Budget $1,000.00, ⚠ Over Budget" |
| Q5 | Pass: Props allocated $270: Financial page Warning; Board Dashboard "! Warning" |
| Q6 | Pass: Production Budget header Spent $250, same as Financial page |
| Q7 | Pass: after adding a $5 Props line item (saved Props spent dropped to $5), Financial page Spent $255 |
| Q8 | Pass: productions set to `{broken`: recovery screen shows, key unchanged |
| Q9 | Pass: every key put back exactly; Admin role and dark theme restored |
