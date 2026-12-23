# QA plan: Board Dashboard budget line

Run on `ticket/board-dashboard-budget` at http://localhost:8080. Take a full snapshot in the Console first and put it back at the end:
`qa_snapshot = JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])))`

Use a production whose status is active (Running, In Rehearsal, Tech Week and the like), with scenes inside acts.

| # | Step | Expected |
|---|---|---|
| Q1 | As Admin, Production Budget: set Total Budget $1,000, allocate Props $200; give one scene's props $250 of costs; reopen Production Budget | Total Spent $250 shows in red; Financial page Status says Over Budget |
| Q2 | Switch to Board Member, open the Board Dashboard | The production shows Budget $1,000.00 and "⚠ Over Budget" |
| Q3 | Back as Admin, raise Props allocation to $270, then Board Dashboard as Board Member | "! Warning" (Financial page says Warning) |
| Q4 | Raise Props allocation to $500, Board Dashboard again | "✓ On Track" |
| Q5 | An active production with no Total Budget | No budget line |
| Q6 | Copy `showsuite_production_budgets` before and after opening the Board Dashboard | Identical |
| Q7 | Set `showsuite_production_budgets` to `{broken`, open the Board Dashboard | No budget line, page works, key still `{broken` |
| Q8 | Light theme, Board Dashboard | Budget figure and status words easy to read |
| Q9 | Put everything back from `qa_snapshot` (remove extra keys), reload | Data as it started |

## Results (2026-12-23, Jeremy's Chrome, Banquo test profile, localhost:8080 on this branch)

His test profile data was saved first (snapshot in the tab's session storage) and put back exactly after (29 keys, no differences after reload). Its saved productions were already unreadable from earlier crash QA, so two test productions were used for the run: QA Hamlet (Running, $250 of props in a scene inside Act 1) and QA Tootsie (Running, no Total Budget). Allocation changes for Q3 and Q4 were made in the saved budget data, then the page reloaded.

| # | Result |
|---|---|
| Q1 | Pass: Production Budget shows Total Allocated $200, Total Spent $250, Props $250 / $200; Financial page Status: Over Budget |
| Q2 | Pass: Board Member, Board Dashboard: "QA Hamlet, Budget $1,000.00, ⚠ Over Budget" |
| Q3 | Pass: Props allocated $270: "! Warning" |
| Q4 | Pass: Props allocated $500: "✓ On Track" |
| Q5 | Pass: QA Tootsie shows no budget line |
| Q6 | Pass: saved budgets and productions identical before and after each Board Dashboard load |
| Q7 | Pass: budgets set to `{broken`: no budget line, page works, key still `{broken` |
| Q8 | Pass: light theme, Over Budget text 6.47:1 and the amount 17.74:1 on white |
| Q9 | Pass: every key put back exactly; dark theme and Admin role restored |

Noted, not part of this fix: the Financial page uses the spent figure saved at the last Production Budget sync, so before that production's Production Budget was opened it said On Track ($0 spent) while the Board Dashboard already said Over Budget. After the Production Budget was opened both agreed.
