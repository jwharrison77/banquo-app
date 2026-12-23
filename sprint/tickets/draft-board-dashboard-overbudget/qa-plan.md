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
