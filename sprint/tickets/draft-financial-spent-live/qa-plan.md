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
