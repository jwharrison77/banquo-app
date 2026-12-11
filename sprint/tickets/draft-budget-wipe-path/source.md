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

⚠️ Assumptions logged from the parent QA plan (qa, 2026-12-11):
- While the guard is active, "Budget item added" and "Budget item deleted" still show although nothing was saved.
- Refused saves can leave added items or allocations visible in memory, possibly on another production's budget in the same session, until reload.
- Allocating a donation while the guard is active saves the allocation on the donation but not the budget's donation revenue.
- Department budget panels, the Financial list and the dashboard widget show $0 defaults while the guard is active.

Update 2026-12-11 (Jeremy, D17): the "Budget item added" and "Budget item deleted" false success messages moved into the parent ticket; no longer part of this ticket.

⚠️ Assumption logged from the parent (copywriter, 2026-12-11): after a refused add or template, the new item or allocations may stay visible on screen until reload next to C4's "Nothing was changed".

Update 2026-12-11 (Jeremy, D19): the leftover unsaved item on screen after a refused add, delete, template or Save & Close moved into the parent ticket (screen reloads budget state from the service). No longer part of this ticket.

⚠️ Assumption logged from the parent fold (product-manager, 2026-12-11): in the rare mid-session corruption case, the refresh after a refused delete shows readable defaults, so the item disappears from view although it is still stored; C4 stays true.

⚠️ Assumptions logged from the parent spec (ux-ui, 2026-12-11):
- With storage nearly full, a template could save an early department and be refused on a later one, so the C4 fallback "Nothing was changed" would overstate. Rare.
- When the refresh after a template, add or delete removes the focused element, focus falls back to the page, as on today's success path.
- The ⚡ Auto Allocate ▾ menu does not close on Escape today.

⚠️ Assumption logged 2026-12-11 (Jeremy, from the parent build): a full browser storage during Sync Costs shows no message; it should use the storage-full line ("Couldn't save your budget changes. Nothing was changed.").
