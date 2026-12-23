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
