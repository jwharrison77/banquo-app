Split from "Budget cost totals empty when scenes live under acts" (2026-12-11, Jeremy). Found by code reading, not yet verified: if showsuite_production_budgets cannot be read or parsed, budgetService.loadBudgets returns an empty object and the sync saves a default budget over it, wiping every production's budget. The budget sync itself gets a guard in the parent ticket (D9). This ticket: (1) verify the wipe path in the browser; (2) check every other writer to showsuite_production_budgets for the same risk.

Rescoped 2026-12-11 (Jeremy, D10 on the parent ticket): the storage-layer guard ships in the parent ticket (loadBudgets records a failed load; saveBudgets refuses to write while it is set). This ticket now: (1) verify the corruption path in the browser; (2) show a clear message when an edit cannot be saved because saving is blocked.

Found by ux-ui 2026-12-11 (code reading): while the storage guard refuses writes, Save & Close still shows "Budget saved", Auto Allocate still shows "Budget split evenly", and the "Last updated" footer shows the in-memory default budget time.

⚠️ Assumptions logged from the parent ticket under its scope freeze (copywriter, 2026-12-11):
- If budget data becomes unreadable partway through a session, edits made earlier were saved, so "your changes weren't saved" slightly overstates.
- When browser storage is full, Save & Close still shows "Budget saved" today.
- Auto Allocate does nothing at a $0 total, so its refused-save error appears only after the user types a total in this state.

⚠️ Assumptions logged from the parent fold (product-manager, 2026-12-11):
- An earlier edit refused because storage is full is not detected by Save & Close, which still reports success in that case.
- After a refused Auto Allocate, the reloaded figures may still show the split allocations rather than $0 defaults (unverified).
