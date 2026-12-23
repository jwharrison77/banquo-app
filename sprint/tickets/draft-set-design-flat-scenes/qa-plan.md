# QA plan: Set Design saves on open

Run on `ticket/set-design-save-on-change` at http://localhost:8080. Save a full snapshot first and put it back at the end. Force reload if the old code is cached.

Setup: a sample production with scenes inside acts, plus an older flat `scenes[]` list holding one scene with no set data. No saved tools, supplies or rentals lists for it.

| # | Step | Expected |
|---|---|---|
| Q1 | Copy `showsuite_productions`, open the production's Set Design page, copy again | Identical; flat scene still has no set data |
| Q2 | Check the list keys for the production | `tools_inventory_`, `consumables_inventory_`, `rentals_` keys for it not created |
| Q3 | Add a set piece to a scene inside an act | Saved to `acts[].scenes[].set.pieces`; flat list untouched |
| Q4 | Add a tool, a supply and a rental | Each list key saved with the entry |
| Q5 | Reload and reopen Set Design | Entries still there; no key text changes from opening |
| Q6 | Delete the tool | Tools key saves `[]` |
| Q7 | Scene list, piece list, schedule, filters, cost summary | All work with scenes that have no set data |
| Q8 | Restore snapshot, reload | Data as it started |

## Results (2026-12-23, Jeremy's Chrome, Banquo test profile, localhost:8080 on this branch)

His test profile data was saved first and put back exactly after (29 keys, no differences after reload; the three list keys the test show created were removed). One test production was used: QA Our Town (older show), with Act 1 holding a scene with a $40 piece and a scene with no set data, plus a flat scene list holding one scene with no set data. Set Design was opened as the Set and Scenic role.

Before the fix (the browser first ran the cached main code): opening Set Design saved the production with empty set data added to the flat scene, and created all three list keys. That matches the ticket.

| # | Result |
|---|---|
| Q1 | Pass: saved productions identical before and after opening Set Design; flat scene still has no set data |
| Q2 | Pass: no tools, supplies or rentals keys created for the test show |
| Q3 | Pass: Add Set Piece on the empty scene saved to `acts[0].scenes[1].set.pieces`; flat list untouched |
| Q4 | Pass: a tool, a supply and a rental each saved to their list key |
| Q5 | Pass: after reload, reopening Set Design and visiting every tab made zero localStorage writes; the tool was still listed |
| Q6 | Pass: deleting the tool saved `[]` to the tools key |
| Q7 | Pass: scene list, Build Schedule, Shop Workflow, search filter and cost summary ($40.00) all worked; no error screen |
| Q8 | Pass: every key put back exactly; Admin role restored |
