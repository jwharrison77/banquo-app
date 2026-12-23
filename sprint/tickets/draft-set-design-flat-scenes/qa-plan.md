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
