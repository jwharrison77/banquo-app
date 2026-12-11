# Implementation Brief: Budget cost totals empty when scenes live under acts

Built from `ticket.md` (requirements current as of 2026-12-11, all decisions through D14), `ux-spec.md`, `copy.md` (C1 to C4) and `sprint/decision-log.md`. Scope frozen 2026-12-11 (D14).

## Feature
Budget cost totals empty when scenes live under acts

## Lane
Bug (severity High)

## Product Objective
The Production Budget never picks up department item costs for productions built in Scene Builder, because the cost sync reads only the older flat scene list, and **Sync Costs** reports success anyway. Fix the scene source, make every sync message tell the truth, and guard the saved budget data so the now-reachable write path can never overwrite unreadable data.

## Business Rules

### Scene source (Business Rules 1 to 7)

1. **Scene source: `production.acts[].scenes[]`.** The sync reads every scene inside the production's acts. Only when there are no scenes inside acts does it fall back to the flat `production.scenes[]` list. **Never count both.** If a production has scenes in both places, only the act scenes are read and the flat list is ignored.
2. Each scene's costs are counted exactly once.
3. The cost sources per department are unchanged (Lighting: fixtures, gels, cues; Sound: cues, music, equipment; Wardrobe: costumes, items; Props: items; Set: pieces, elements). This ticket changes which scenes are read, not which costs count.
4. How scene costs combine with manual line items is unchanged: a department with line items shows line item actual costs plus scene costs; a department with no line items shows scene costs only.
5. **Money is accurate to the cent.** Round only for display.
6. A production with no scenes in either place keeps today's figure behavior: the sync leaves the budget figures as they are.
7. The sync never changes the production or its scenes. It only updates budget figures.
8. ⚠️ Assumption: sync timing is unchanged (on opening the Production Budget and on clicking **Sync Costs**). Other surfaces that show spent figures show corrected numbers once the budget has been synced for that production, as today.

### Read before write (Business Rule 12)

9. **The sync reads both the production and the saved budget data before any write, and writes only if both reads succeed.** If either read fails, nothing is written. C2's "Budget figures are unchanged" depends on this order. Never show C2 for a failure that happens after a budget write has started.

### Storage-layer guard in `budgetService.js` (Business Rule 13, D10)

10. `loadBudgets()` records a failed load when the saved budget data (`showsuite_production_budgets`) is unreadable, unparseable, or the wrong shape (parses, but is not a set of budgets, for example `[]` or `42`).
11. While that failed load is recorded, `saveBudgets()` returns `false` and leaves the stored value **byte-for-byte untouched**. This is done once at the storage layer, not in each caller, so it covers the sync, the default budget saved on open (`getProductionBudget`), adding, editing and deleting line items, editing department budgets, and any other writer.
12. A missing key on first use (nothing stored yet) is **not** a failure. Budgets are created and saved as today.
13. A later successful read lifts the guard (for example, after the data is restored and the page is reloaded).
14. ⚠️ Assumption: a refused field-by-field edit (line item, department budget) shows no new message in this ticket. That message belongs to "Unreadable budget data may be overwritten with a blank budget".

### Sync message selection (Business Rules 9 to 11, 14 to 16)

15. One sync shows **at most one message**. The message comes from the sync's own returned outcome (budget read failed, production read failed, production not found, or count of scenes with costs), never from a separate read of stored data. How the outcome is returned is a build detail.
16. Selection, first match wins:

| Order | Outcome | Call | On open | After **Sync Costs** |
|---|---|---|---|---|
| 1 | Saved budget data cannot be read or parsed, including when the production read also fails | `window.showToast(C3, 'error')` | Yes | Yes |
| 2 | Production data cannot be read; budget data readable | `window.showToast(C2, 'error')` | Yes | Yes |
| 3 | 2 or more scenes with costs, or count cannot be worked out (use C1a fallback wording) | `window.showToast(C1a, 'success')` | No | Yes |
| 4 | Exactly 1 scene with costs | `window.showToast(C1b, 'success')` | No | Yes |
| 5 | 0 scenes with costs, including no scenes at all | `window.showToast(C1c, 'info')`. Never `'success'`, never `'error'` | No | Yes |
| n/a | Production not found (for example, deleted in another tab) | No message, figures unchanged | No | No |

17. A "scene with costs" has at least one counted cost (rule 3) above $0.00. Example: 6 scenes, 2 with costs, reports 2.
18. Only the mount-time sync counts as "on open" (D13). The budget reload after Auto Allocate never shows a sync message (no C1a, C1b, C1c, C2 or C3).
19. The screen reads budget data more than once while rendering (`calculateBudgetSummary` calls `getProductionBudget`). Only the sync result raises a message, so one open shows at most one C2 or C3.
20. No emoji in any message text. Remove the existing "✅" from the **Sync Costs** text. No duration argument.

### Refused saves on Save & Close and Auto Allocate (Business Rules 17 and 18, D12)

21. **Save & Close** saves nothing itself (edits save as they are made). While the guard is active, it shows C4 (error) instead of "Budget saved", and **closes through the close path (the same as Close), not the parent's `onSave`**, so neither parent's success toast shows: no "Budget saved" from Productions and no "Budget updated" from the Financial production budgets list. One click, one message: C4.
22. Auto Allocate shows C4 (error) **once**, not once per department, instead of "Budget split evenly" when any of its department saves is refused. The reload that follows stays silent.
23. C4 main line is used when the refusal is caused by the guard. If the build cannot tell a guard refusal from browser storage being full (`saveBudgets()` already returns false on storage full), use the C4 fallback line in every C4 case and record that in `build-notes.md`.
24. ⚠️ Assumption: if the build can tell the causes apart, an Auto Allocate save refused because storage is full shows the C4 fallback line.
25. ⚠️ Assumption: after C4, **Save & Close** still closes the Production Budget, the same as **Close**.
26. When nothing is refused, **Save & Close** and Auto Allocate behave and message exactly as today (including today's double success toast on **Save & Close**).

## UX Requirements

- No new components, no layout change, no disabled controls, no persistent notice.
- **Toast: no toast component changes (D5, D6).** The build must confirm in the browser which `window.showToast` actually renders on the Production Budget and record it in `build-notes.md`. From reading the code: `ToastNotification.jsx` is not loaded (script tag commented out at `index.html` line 94, `ToastContainer` not rendered); the expected live toast is the inline fallback in `index.html` lines 231 to 250 (plain coloured box, no icon, no close button, `z-index: 9999`, dismisses after 3000ms). Check: open the Production Budget in `index.html`, click **Sync Costs**, record what rendered.
- Saved budget data unreadable: the screen renders from the default budget held in memory ($0 figures, no line items), as today. C3 shows on open and on every **Sync Costs**. The "Last updated" footer is left as is (D12).
- Production data unreadable (budget readable): figures are the user's saved figures, unchanged; edits save normally.
- Permission limited: when `canEditBudget` is false, **Sync Costs** and **Save & Close** are hidden, so C1 and C4 never show for those roles; the automatic sync still runs on open, so C2 or C3 can show for every role that can open the budget.
- Loading: existing "Loading budget..." text, unchanged.

### Accessibility annotations
- Focus order unchanged. No message moves focus; the toast is never focused. After **Save & Close** with C4, the budget closes exactly as through **Close** today.
- No colour only: C2, C3 and C4 each open with "Couldn't", so failure reads without the red background. C1c never uses the success type.
- Error toast `#dc2626` with white 14px text measures 4.83:1 (passes). Success 3.30:1, 3-second timeout and no live region are accepted for this ticket (D6) and belong to "Toast messages signal type by colour alone and are not announced".
- Labels, target sizes and reduced motion unchanged.

## Approved Copy

**C1a: Sync Costs, costs found (two or more scenes).** Success.

> Synced costs from {count} scenes.

`{count}` is the number of scenes with at least one cost above $0.00. Fallback if the count cannot be worked out:

> Synced scene costs.

**C1b: Sync Costs, costs found (one scene).** Success.

> Synced costs from 1 scene.

**C1c: Sync Costs, nothing found.** Info (not success, not error).

> No scene costs found. Add costs in a department, such as Props or Lighting, then sync again.

**C2: Sync, production data can't be read.** Error. On open and after **Sync Costs**.

> Couldn't read this production's scenes, so no costs were synced. Budget figures are unchanged.

**C3: Sync, saved budget data can't be read.** Error. On open and after **Sync Costs**. Takes priority over C2.

> Couldn't read the saved budget data, so no costs were synced. Nothing was changed.

**C4: Budget save refused.** Error. After **Save & Close** or Auto Allocate when saving is refused.

> Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.

C4 fallback, only when the build cannot tell a guard refusal from storage full:

> Couldn't save your budget changes. Nothing was changed.

## Edge Cases

- Older productions with only a flat scene list keep working through the fallback.
- Acts that hold no scenes fall back to the flat list.
- A figure previously synced from a flat list changes once the production has act scenes. Intended correction.
- Auto Allocate does nothing at a $0 total, so C4 on Auto Allocate appears only after the user types a total.
- ⚠️ Assumption (carried to "Unreadable budget data may be overwritten with a blank budget"): after a refused Auto Allocate, the reloaded figures may still show the split allocations rather than $0 defaults. C4 stays true.
- ⚠️ Assumption (carried to the same ticket): a storage-full refusal on an edit made before **Save & Close** is not detected by **Save & Close**, which still shows success.
- ⚠️ Assumption (carried to the same ticket): if the saved budget data becomes unreadable partway through a session, earlier edits were saved and C4 slightly overstates. Accepted.

## Acceptance Criteria

Cost sync and Sync Costs messages:

- [ ] Following the Steps to Reproduce in `ticket.md`, opening the Production Budget shows header Spent $39.50, Props spent $25.00 and Lighting spent $14.50, with no need to click **Sync Costs**.
- [ ] Opening the Production Budget for a production whose sync succeeds or finds nothing shows no sync message.
- [ ] Following the Steps to Reproduce, clicking **Sync Costs** shows a success message reading exactly "Synced costs from 1 scene." with no emoji in the text.
- [ ] After changing the prop's cost to $30.00 in the Props department and clicking **Sync Costs**, Props spent shows $30.00 and header Spent shows $44.50.
- [ ] A production with two acts, each holding scenes with costs in Sound, Wardrobe and Set, shows each department's spent as the exact sum of the costs across all scenes in both acts.
- [ ] A production with 6 scenes across its acts, 3 of which have at least one cost above $0.00, shows "Synced costs from 3 scenes." after clicking **Sync Costs**.
- [ ] A production with scenes whose costs are all $0.00 or empty shows the C1c message as an informational message, with no success check mark icon and no green success styling.
- [ ] A production with no acts and no scenes opens the Production Budget without errors, its figures match what they were before opening it, and clicking **Sync Costs** shows C1c.
- [ ] A department with a manual line item (actual cost $100.00) plus $25.00 of scene costs shows spent $125.00.
- [ ] A production saved in the older flat scene shape with no acts (sample data) still shows its scene costs as spent, and **Sync Costs** reports the number of flat-list scenes with costs.
- [ ] A production with $20.00 of costs in act scenes and $50.00 in its flat scene list shows $20.00 spent for that department.
- [ ] A production whose acts contain no scenes, but which has a flat scene list with costs, shows the flat-list costs as spent.
- [ ] Costs with cents ($0.10 + $0.20) total exactly $0.30, with no rounding drift.
- [ ] After syncing, the Props department view's budget panel shows the same Props spent figure as the Production Budget.
- [ ] Opening the budget or clicking **Sync Costs** does not change any scene data.

Unreadable saved budget data (sample data only). Setup: replace the value of `showsuite_production_budgets` with `{broken` and copy the exact stored value.

- [ ] Opening the Production Budget shows C3 as an error message. The stored value is byte-for-byte unchanged.
- [ ] Clicking **Sync Costs** shows C3 and no success or informational message. Stored value byte-for-byte unchanged.
- [ ] Adding a line item, editing it, then deleting a line item each leave the stored value byte-for-byte unchanged (checked after each step).
- [ ] Editing a department budget leaves the stored value byte-for-byte unchanged.
- [ ] Repeating with a stored value that parses but is not a set of budgets (`[]` or `42`) gives the same results.
- [ ] After restoring the original valid value and reloading, opening the budget shows no error, and adding a line item saves normally (still there after reload).
- [ ] With the key removed, opening the Production Budget creates and saves the budget as today, with no error message.

Refused saves (same setup). Run each check from both entry points: the **Budget** button on a production card in Productions, and the Financial production budgets list.

- [ ] **Save & Close** shows C4 as an error message. No "Budget saved" or "Budget updated" appears. The Production Budget closes. Stored value byte-for-byte unchanged.
- [ ] After entering a total budget, Auto Allocate shows C4 once. No "Budget split evenly", "Budget saved" or "Budget updated", and no C3 or other sync message from the reload. Stored value byte-for-byte unchanged.
- [ ] Repeating both checks with `[]` gives the same results.
- [ ] If `build-notes.md` records that the cause cannot be told apart from storage full, the message in both checks is the C4 fallback, and everything else holds.
- [ ] With valid budget data, **Save & Close** and Auto Allocate show the same success messages as before, and Auto Allocate's reload shows no sync message.

Unreadable production data (sample data only):

- [ ] With the Production Budget open, replace `showsuite_productions` with unparseable text and click **Sync Costs**. C2 shows as an error message, with no success or informational message. `showsuite_production_budgets` is byte-for-byte unchanged and the figures on screen do not change.
- [ ] When the automatic sync on open cannot read the production's data, C2 shows on open (QA plan defines the setup).
- [ ] With both stored values unparseable, **Sync Costs** shows only C3 (one message), and both stored values are byte-for-byte unchanged.

## Impact Checks

- **Notifications and communications:** In-app toasts only. **Sync Costs** now has C1a, C1b, C1c; new errors C2 and C3 on sync (including on open); C4 replaces "Budget saved" and "Budget split evenly" when a save is refused, and the parent screens' "Budget saved" and "Budget updated" do not show in that case. Success messages when nothing is refused are unchanged. No email, SMS, push or scheduled sends.
- **Permissions:** No change. Roles that cannot see **Sync Costs** can still see C2 or C3 on open. Only roles that can edit the budget can reach C4.
- **Data and reporting:** Stored per-department spent figures change for affected productions on next open or sync; previously saved spent values are replaced by the corrected total, and productions with both scene shapes now reflect act scenes only. Downstream readers show corrected numbers: department view budget panels, the Financial production budgets list, the budget dashboard widget, over-budget flags on the Production Budget. While saved budget data is unreadable, no feature can save budget changes for any production. No production or scene data changes. **No change to the shape of any stored data.**
- **Integrations:** None.

## Integration Notes

- **Never rename, remove or reshape `showsuite_production_budgets` or `showsuite_productions`.** Where `loadBudgets()` records the failed load is a build detail; the stored value of `showsuite_production_budgets` itself must never carry it.
- **Every localStorage read and write in try/catch**, handling a missing key, invalid JSON and wrong type without crashing the screen.
- Totals derived from scene data, accurate to the cent. Do not add new stored totals.
- No toast component changes. Calls use the existing `window.showToast(message, type)` signature with existing types, guarded as today.
- Production build drift is out of scope (`index.production.html` is not deployed; decision log, 2026-12-11).

## Files or Areas Likely Affected

From read-only investigation recorded in `ux-spec.md` and `copy.md`:

- `src/services/budgetService.js`: `loadBudgets()`, `saveBudgets()`, `syncDepartmentCosts`, `getProductionBudget`.
- `src/components/budget/ProductionBudgetManager.jsx`: `handleSyncDepartmentCosts` (line 137 toast), mount-time sync in `loadBudget`, **Save & Close**, Auto Allocate.
- `src/components/ProductionsView.jsx` (line 432 "✅ Budget saved" in `onSave`) and `ProductionBudgetsFinancialView.jsx` (line 174 "✅ Budget updated" in `onSave`): read only for context; C4 path must bypass them via close.
- `index.html` lines 231 to 250: fallback `window.showToast`. Read only.

## Do Not Change

- The toast component, its look, icon, colour, live region, timing, dismissal and motion (D5, D6).
- Sync timing, cost sources per department, and line item combination rules.
- Production and scene data.
- Layout, buttons, tabs, figures and every other budget toast message.
- The "Last updated" footer and any persistent notice (D12).
- **Save & Close** and Auto Allocate behavior when nothing is refused.

## Open Decisions

None. Non-blocking gaps carried from the ticket: whether real user data still holds flat-list or mixed-shape productions, and when the regression began.

## Definition of Done

- [ ] Every acceptance criterion passes
- [ ] WCAG 2.2 AA checks from the UX spec pass (no focus change, wording carries meaning without colour, error contrast 4.83:1)
- [ ] `build-notes.md` records which `window.showToast` rendered, and whether C4 uses the main line or the fallback
- [ ] Every stored value check is byte-for-byte, compared against a copied original
- [ ] Each sync, **Save & Close** and Auto Allocate click shows exactly one message
- [ ] No reshaped or renamed localStorage key, no toast component change
- [ ] Every localStorage read and write in try/catch

**STATUS:** READY FOR BUILD
