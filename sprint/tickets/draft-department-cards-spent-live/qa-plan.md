# QA plan: department budget cards

Run on `ticket/department-cards-spent-live` at http://localhost:8080. Save a full snapshot first and put it back at the end. Use a sample production (active status, scenes inside acts). Force reload if the old code is cached.

| # | Step | Expected |
|---|---|---|
| Q1 | Production Budget: Total Budget $1,000, Props $200, Lighting $100; close. Set saved Props and Lighting spent to $0 | (setup) |
| Q2 | Copy `showsuite_production_budgets`. Props page: give a scene prop $250 | Card $250.00, Over budget, straight away |
| Q3 | Copy `showsuite_production_budgets` again | Props spent still $0 (the page saved no worked-out figure) |
| Q4 | Financial page | Spent includes the same $250 for Props |
| Q5 | Lighting page with a $40 fixture in a scene | Card $40.00, $60.00 remaining |
| Q6 | Add a $5 Props line item in the Production Budget, back to Props page | Card $255.00 |
| Q7 | Sound, Wardrobe, Set Design pages | Cards match their scene costs |
| Q8 | Restore snapshot, reload | Data as it started |

## Results (2026-12-23, Jeremy's Chrome, Banquo test profile, localhost:8080 on this branch)

His test profile data was saved first (snapshot in the tab's session storage) and put back exactly after (29 keys, no differences after reload; the three tool, rental and consumables keys the test show created were removed). Its saved productions were unreadable from earlier QA, so one test production was used: QA Hamlet (Running, one scene in Act 1 with $40 lighting, $30 sound, $75.25 wardrobe, $250 props, $120.10 set; Total Budget $1,000; every saved spent $0 to match a budget not reopened). Each department page was opened by switching to that department's role.

| # | Result |
|---|---|
| Q2 | Pass: Props card "$250.00 of $200.00 allocated, Over budget" with saved Props spent $0. Changing the skull's cost to $150.10 on the page updated the card at once to "$150.10, $49.90 remaining" |
| Q3 | Pass: saved budget identical before and after opening the page and editing a cost |
| Q4 | Pass: Financial page, Production Budgets: QA Hamlet Spent $420.45, the sum of the five cards |
| Q5 | Pass: Lighting card "$40.00 of $100.00 allocated, $60.00 remaining" |
| Q6 | Pass: after adding a $5 Props line item (saved Props spent became $5), Props card $155.10, $44.90 remaining |
| Q7 | Pass: Sound "$30.00 of $50.00, $20.00 remaining"; Wardrobe "$75.25 of $100.00, $24.75 remaining"; Set Design "$120.10 of $150.00, $29.90 remaining" |
| Q8 | Pass: every key put back exactly; Admin role restored |

Side note, not changed: the Wardrobe page's own "costumes have cost data" count reads only `wardrobe.items`, while spent (here and on the Financial page) also counts `wardrobe.costumes`, so a costume stored only under `costumes` is counted in spent but not in that line.
