# Implementation Brief: Budget cost totals empty when scenes live under acts

Built 2026-12-11 from `ticket.md` (requirements current as of 2026-12-11, Business Rules 1 to 20, decisions D1 to D19), `ux-spec.md` (D1 to D19), the C1 to C4 copy as folded into `ticket.md`, and `sprint/decision-log.md`. Scope frozen 2026-12-11 (D14). Where `copy.md` and `ticket.md` differ (C4 "Where" and fallback condition), `ticket.md` governs.

## Feature
Budget cost totals empty when scenes live under acts

## Lane
Bug (severity High)

## Product Objective
The Production Budget never picks up department item costs for productions built in Scene Builder, because the cost sync reads only the older flat scene list, and **Sync Costs** reports success anyway. Fix the scene source, make every sync and save message tell the truth, guard the saved budget data so the now-reachable write path can never overwrite unreadable data, keep the budget screen usable in that state, and never let one production's figures appear on another.

## Business Rules

### Scene source (ticket Business Rules 1 to 8)

1. **Scene source: `production.acts[].scenes[]`.** The sync reads every scene inside the production's acts. Only when there are no scenes inside acts does it fall back to the flat `production.scenes[]` list. **Never count both.** If a production has scenes in both places, only the act scenes are read and the flat list is ignored.
2. Each scene's costs are counted exactly once.
3. Cost sources per department are unchanged (Lighting: fixtures, gels, cues; Sound: cues, music, equipment; Wardrobe: costumes, items; Props: items; Set: pieces, elements). This ticket changes which scenes are read, not which costs count.
4. How scene costs combine with manual line items is unchanged: a department with line items shows line item actual costs plus scene costs; a department with no line items shows scene costs only.
5. **Money is accurate to the cent.** Round only for display. Money formatting ("$39.5") is not changed here.
6. A production with no scenes in either place keeps today's figure behavior: the sync leaves that budget's own figures as they are, never another production's (rule 34).
7. The sync never changes the production or its scenes. It only updates budget figures.
8. ⚠️ Assumption: sync timing is unchanged (on opening the Production Budget and on clicking **Sync Costs**). Other surfaces that show spent figures show corrected numbers once the budget has been synced for that production, as today.

### Read before write (ticket Business Rule 12)

9. **The sync reads both the production and the saved budget data before any write, and writes only if both reads succeed.** If either read fails, nothing is written. C2's "Budget figures are unchanged" depends on this order. Never show C2 for a failure that happens after a budget write has started.

### Storage-layer guard in `budgetService.js` (ticket Business Rule 13, D10)

10. `loadBudgets()` records a failed load when the saved budget data (`showsuite_production_budgets`) is unreadable, unparseable, or the wrong shape (parses but is not a set of budgets, for example `[]` or `42`).
11. While that failed load is recorded, `saveBudgets()` returns `false` and leaves the stored value **byte-for-byte untouched**. This is done once at the storage layer, not in each caller, so it covers the sync, the default budget saved on open (`getProductionBudget`), adding, editing and deleting line items, department budgets, the total budget, revenue, the **⚡ Auto Allocate ▾** template menu, and any other writer.
12. A missing key on first use is **not** a failure. Budgets are created and saved as today.
13. ⚠️ Assumption: a later successful read lifts the guard (for example, after the data is restored and the page is reloaded).
14. ⚠️ Assumption: a refused field-by-field edit (total budget, a department's amount or slider, revenue fields, editing an existing line item) shows no new message in this ticket. That message belongs to "Unreadable budget data may be overwritten with a blank budget".

### Sync messages (ticket Business Rules 9 to 11, 14 to 16)

15. One sync shows **at most one message**. The message comes from the sync's own returned outcome (budget read failed, production read failed, production not found, or count of scenes with costs), never from a separate read of stored data. How the outcome is returned is a build detail.
16. Selection, first match wins:

| Order | Outcome | Call | On open (mount-time sync) | After **Sync Costs** |
|---|---|---|---|---|
| 1 | Saved budget data cannot be read or parsed, including when the production read also fails | `window.showToast(C3, 'error')` | Yes | Yes |
| 2 | Production data cannot be read; budget data readable | `window.showToast(C2, 'error')` | Yes | Yes |
| 3 | 2 or more scenes with costs, or count cannot be worked out (C1a fallback wording) | `window.showToast(C1a, 'success')` | No | Yes |
| 4 | Exactly 1 scene with costs | `window.showToast(C1b, 'success')` | No | Yes |
| 5 | 0 scenes with costs, including no scenes at all | `window.showToast(C1c, 'info')`. Never `'success'`, never `'error'` | No | Yes |
| n/a | Production not found (for example, deleted in another tab) | No message, figures unchanged | No | No |

17. A "scene with costs" has at least one counted cost (rule 3) above $0.00. Example: 6 scenes, 2 with costs, reports 2.
18. **Only two moments may raise a sync message: the mount-time sync and a click on Sync Costs** (D8, D13). Every other `loadBudget` refresh stays silent: no C1a, C1b, C1c, C2 or C3. That includes the refresh after adding or deleting a line item, after applying a template, after a refused save (rule 30), and the Departments and Revenue tabs' `onRefresh` (which is `loadBudget` and runs the sync).
19. The screen reads budget data more than once while rendering (`calculateBudgetSummary` calls `getProductionBudget`). Only the sync result raises a message, so one open shows at most one C2 or C3.
20. No emoji in any message text. Remove the existing "✅" from the **Sync Costs** text. No duration argument.

### Refused saves show C4 (ticket Business Rules 17 and 18, D12, D15, D17, D18)

21. Four actions show C4 (error) **instead of** their success message when their save is refused:
    - **Save & Close**: instead of "Budget saved".
    - **⚡ Auto Allocate ▾** template menu on the Departments tab, every template (Evenly, Play, Musical, Tech-Heavy, Marketing-Heavy, and any added later): instead of `Applied "{template}" template`. **One C4 per click**, not one per department (D15).
    - **+ Add Item**: instead of "Budget item added" (D17).
    - Deleting a line item after confirming "Delete this budget item?": instead of "Budget item deleted" (D17). Cancelling shows no message, as today.
22. **C4 main line trigger is the guard's recorded failed read, not the save result** (D18). While the guard is active, delete returns before it calls `saveBudgets()`, so a check on the save result alone would miss it and leave "Budget item deleted" showing. The same trigger applies to **+ Add Item**, the template menu and **Save & Close**. The screen needs a way to learn the guard's recorded state; how is a build detail.
23. **C4 fallback line is for storage-full refusals only:** when the saved budget data could be read but a save by the template menu, **+ Add Item** or delete was refused because browser storage is full (`saveBudgets()` already returns false there). The main line ("Couldn't read") would be false in that case. Never use the fallback for a guard refusal.
24. The template menu with a total of $0 keeps today's "Set a total budget first" warning and saves nothing. No C4.
25. The unused auto-allocate (even split) function in `ProductionBudgetManager.jsx` that no button calls is **left untouched** (D15). "Budget split evenly" is not part of this ticket.
26. **Save & Close** saves nothing itself (edits save as they are made). While the guard is active it shows C4 and **closes through the close path (the same as Close), not the parent's `onSave`**, so neither parent's success toast shows: no "Budget saved" from Productions and no "Budget updated" from the Financial production budgets list (D19).
27. ⚠️ Assumption: after C4, **Save & Close** still closes the Production Budget. The next open loads from the service as normal.
28. Each click shows exactly one message. Neither C4 line ever shows alongside a success message for the same click.
29. When nothing is refused, all four actions behave and message exactly as today (including today's double success toast on **Save & Close**).

### Silent refresh after a refused save (ticket Business Rule 18, D19)

30. **After C4 on + Add Item, delete or a template, silently reload budget state from the service**, so the screen shows only what is stored: no unsaved line item, no template allocations, no typed total. **Save & Close** closes instead (rule 26).
31. The refresh raises no sync message and no other message (rule 18).
32. ⚠️ Assumption: apart from the message and the refresh, add and delete behave as today (for example, the add form closes after saving is attempted).

### Must not happen (ticket Business Rules 19 and 20, D16)

33. **G8: tabs never go blank under the guard.** While the saved budget data cannot be read, entering a total budget never leaves the Departments or Revenue tab blank or broken. Both keep rendering and stay usable by mouse and keyboard, so **+ Add Item**, deleting a line item and the **⚡ Auto Allocate ▾** template menu stay reachable (and show C4 under rule 21).
34. **M9: no figures cross between productions.** A production's budget never shows another production's Spent figures or line items, on screen or in what is saved. This includes:
    - a production with no scenes opened next in the same session: it shows its own figures ($0.00 spent for a new budget, or its own saved figures);
    - any production opened after a refused **+ Add Item** or template on another production.
35. ⚠️ Unverified (QA plan reading, recorded in the ticket's Evidence): under the guard, entering a total may leave the budget with no departments so the Departments tab fails to render (G8); and a new budget is built from a shared default that the sync, a refused add or a refused template write into, so the next production may inherit them (M9). Confirm the cause in the browser before fixing; rules 33 and 34 are the required outcome either way. Record what was found in `build-notes.md`.

## UX Requirements

- No new components, no layout change, no disabled controls, no persistent notice, no new copy beyond C1 to C4.
- **Toast: no toast component changes (D5, D6).** Calls use the existing `window.showToast(message, type)` with existing types, guarded as today. From reading the code: `ToastNotification.jsx` is not loaded (script tag commented out at `index.html` line 94, `ToastContainer` not rendered); the expected live toast is the inline fallback in `index.html` lines 231 to 250 (plain coloured box, no icon, no close button, `z-index: 9999`, dismisses after 3000ms). It is global, so a C4 raised by **Save & Close** stays on screen after the budget closes. **The build must confirm in the browser which `window.showToast` renders on the Production Budget and record it in `build-notes.md`:** open the Production Budget in `index.html`, click **Sync Costs**, record what rendered.

### Flow

1. Open the Production Budget: the mount-time sync runs. Success or nothing found: no message. Saved budget data unreadable: C3. Production data unreadable, budget readable: C2. Production not found: no message.
2. **Sync Costs**: exactly one message from the table in rule 16.
3. Template from **⚡ Auto Allocate ▾** (total above $0): one message, `Applied "{template}" template` or C4. On C4, silent refresh.
4. **+ Add Item**, submit: the form closes as today; one message, "Budget item added" or C4. On C4, silent refresh.
5. **Delete**, prompt: Cancel shows nothing. OK: one message, "Budget item deleted" or C4. On C4, silent refresh.
6. **Save & Close**: "Budget saved" plus the parent's message, as today, if readable; C4 alone if the guard is active. Closes either way.
7. Open another production's budget in the same session: only its own figures.

### States

| State | What the user sees |
|---|---|
| Default (sync succeeds or finds nothing) | Synced figures, no message |
| Loading | Existing "Loading budget..." text, unchanged |
| Success (C1a, C1b) | Success toast with the count after **Sync Costs** |
| Nothing found (C1c) | Info toast, not green, not success |
| Departments, no line items | Existing "No budget items yet" empty state, unchanged |
| Production data unreadable (C2) | Error toast on open and after **Sync Costs**; saved figures unchanged; edits save normally |
| Saved budget data unreadable (C3) | Error toast on open and after **Sync Costs**. Figures render from fresh defaults for this production ($0 totals, $0 per department, no line items, $0 revenue). Every tab and action stays reachable. No figure hidden or greyed, no control disabled. "Last updated" footer left as is (D12) |
| Guard active, user typed a total | Departments and Revenue tabs render fully (every department card, the template menu, the selected department's line items with **+ Add Item**, the Revenue fields). The typed total shows until the next refresh; it is not stored |
| Save refused (C4) | One error toast per click; then silent refresh (or close, for **Save & Close**). After a refused template under the guard, the total returns to $0, so a second template click shows "Set a total budget first" |
| Next production in the same session | Only that production's own figures, never the previous production's Spent, line items or allocations |
| Permission limited | **Permissions are unchanged.** When `canEditBudget` is false, **Sync Costs**, **Save & Close** and the template menu are hidden, as today. The mount-time sync runs for every role, so C2 or C3 can show for any role that opens the budget. **+ Add Item** and **Delete** are not gated on `canEditBudget` today (`DepartmentsBudget.jsx` lines 391 to 397 and 437 to 443); **do not change that.** Any role that can open the budget can therefore reach C4 through add or delete |

### Accessibility annotations

- Focus order unchanged. No message moves focus, and the silent refresh does not move focus on its own. Where focus lands after the template menu closes, the add form closes or a row is removed is today's behavior, unchanged. After **Save & Close** with C4, the budget closes exactly as through **Close**.
- Keyboard: under the guard, the Departments tab, the **⚡ Auto Allocate ▾** button and its template items, **+ Add Item**, **Delete**, the prompt and the Revenue fields are reachable with Tab and operable with Enter or Space. Rule 33 is a precondition for this.
- No colour only: C2, C3 and both C4 lines open with "Couldn't", so failure reads without the red background. C1c never uses the success type.
- Error toast `#dc2626` with white 14px text measures 4.83:1 (passes). Success 3.30:1, the 3-second timeout and no live region are accepted for this ticket (D6) and belong to "Toast messages signal type by colour alone and are not announced".
- No surprise context change: **Save & Close** closes in both outcomes; the silent refresh follows the user's own action and is explained by the C4 shown for that click.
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

**C4: Budget save refused.** Error, no emoji. Instead of "Budget saved" (and the parents' "Budget saved" or "Budget updated"), `Applied "{template}" template` (one per click), "Budget item added" and "Budget item deleted". Shown whenever the guard has recorded a failed read (rule 22).

> Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.

C4 fallback, **only** when the saved budget data could be read but a template, add or delete save was refused because browser storage is full (rule 23):

> Couldn't save your budget changes. Nothing was changed.

## Edge Cases

- Older productions with only a flat scene list keep working through the fallback.
- Acts that hold no scenes fall back to the flat list.
- A figure previously synced from a flat list changes once the production has act scenes. Intended correction.
- The template menu reaches C4 only after the user types a total, because the default total is $0. Rule 33 keeps the menu reachable after a total is typed.
- ⚠️ Assumption: between adding a line item and the next sync, a department's spent shows line items only, as today.
- Carried as ⚠️ Assumptions to "Unreadable budget data may be overwritten with a blank budget" (accepted for this ticket):
  - ⚠️ A storage-full refusal on an edit made before **Save & Close** is not detected by **Save & Close**, which still shows success.
  - ⚠️ If the saved budget data becomes unreadable partway through a session, earlier edits were saved and C4 slightly overstates.
  - ⚠️ In that mid-session case, the refresh after a refused delete shows readable defaults, so the item disappears from view although it is still stored.
  - ⚠️ A template saves departments in turn; with storage nearly full an early department could save and a later one be refused, so the fallback's "Nothing was changed" would overstate. The silent refresh still shows exactly what was stored.
  - ⚠️ Allocating a donation while the guard is active saves the allocation on the donation but not the budget's donation revenue.
  - ⚠️ While the guard is active, the Props, Lighting and Set Design budget panels, the Financial production budgets list and the budget dashboard widget show $0 defaults.
  - ⚠️ The template menu closes on an outside click but not on Escape today. Unchanged.

## Acceptance Criteria

Figures are judged to the cent. "$39.5" for $39.50 is today's formatting (covered by "Money displays without two decimal places") and is not a failure here. A wrong cent is.

Cost sync and Sync Costs messages:

- [ ] Following the Steps to Reproduce in `ticket.md`, opening the Production Budget shows header Spent $39.50, Props spent $25.00 and Lighting spent $14.50, with no need to click **Sync Costs**.
- [ ] Opening the Production Budget for a production whose sync succeeds or finds nothing shows no sync message.
- [ ] Following the Steps to Reproduce, clicking **Sync Costs** shows a success message reading exactly "Synced costs from 1 scene." with no emoji.
- [ ] After changing the prop's cost to $30.00 in Props and clicking **Sync Costs**, Props spent shows $30.00 and header Spent $44.50.
- [ ] A production with two acts, each holding scenes with costs in Sound, Wardrobe and Set, shows each department's spent as the exact sum across all scenes in both acts.
- [ ] A production with 6 scenes across its acts, 3 with at least one cost above $0.00, shows "Synced costs from 3 scenes." after **Sync Costs**.
- [ ] A production whose scene costs are all $0.00 or empty shows C1c as an informational message, with no success check mark and no green styling.
- [ ] A production with no acts and no scenes opens without errors, its figures match what they were before opening, and **Sync Costs** shows C1c.
- [ ] A department with a manual line item (actual $100.00) plus $25.00 of scene costs shows spent $125.00 after **Sync Costs**.
- [ ] A production in the older flat shape with no acts (sample data) still shows its scene costs as spent, and **Sync Costs** reports the number of flat-list scenes with costs.
- [ ] A production with $20.00 in act scenes and $50.00 in its flat list shows $20.00 spent for that department.
- [ ] A production whose acts hold no scenes, but with a flat list with costs, shows the flat-list costs as spent.
- [ ] $0.10 + $0.20 totals exactly $0.30, with no rounding drift.
- [ ] After syncing, the Props department view's budget panel shows the same Props spent as the Production Budget.
- [ ] Opening the budget or clicking **Sync Costs** does not change any scene data.

Figures never cross between productions (sample data only):

- [ ] In a fresh session, open the Steps to Reproduce production's budget (Spent $39.50), close it, then without reloading open the budget of a production with no scenes and no saved budget. It shows $0.00 spent in the header and on the Departments tab, and its saved budget shows $0.00 spent. No $14.50, $25.00 or $39.50 appears anywhere on it.
- [ ] With the saved budget data unreadable, a refused **+ Add Item** and a refused template on one production, then opening another production's budget without reloading, shows none of the first production's line items or allocations on the second.

Unreadable saved budget data (sample data only). Setup: replace `showsuite_production_budgets` with `{broken` and copy the exact stored value.

- [ ] Opening the Production Budget shows C3 as an error message. Stored value byte-for-byte unchanged.
- [ ] **Sync Costs** shows C3 and no success or informational message. Stored value byte-for-byte unchanged.
- [ ] Editing a line item and editing a department budget each leave the stored value byte-for-byte unchanged.
- [ ] Typing 1000 in the total budget and leaving the field leaves the stored value byte-for-byte unchanged. The Departments and Revenue tabs then render with no blank or white screen, and **+ Add Item** and the **⚡ Auto Allocate ▾** menu can be reached and used by mouse and by keyboard alone.
- [ ] Repeating with a value that parses but is not a set of budgets (`[]` or `42`) gives the same results.
- [ ] After restoring the original value and reloading, opening the budget shows no error, and adding a line item saves normally (still there after reload).
- [ ] With the key removed, opening the Production Budget creates and saves the budget as today, with no error message.

Refused saves show C4 (same setup). After every check: stored value byte-for-byte unchanged, exactly one message for the click, and no sync message (C1a to C3).

- [ ] **Save & Close** shows C4 main line as an error. No "Budget saved" or "Budget updated". The budget closes. Checked from both entry points: the **Budget** button on a production card in Productions, and the Financial production budgets list.
- [ ] After typing a total of 1000, choosing "Evenly" shows C4 once as an error, not `Applied "Evenly" template`. The Departments tab then shows the stored allocations (the defaults), not the even split. Repeated with "Musical": same result.
- [ ] With the total at $0, any template shows "Set a total budget first" and no C4.
- [ ] **+ Add Item** on Props (description "QA guard item", actual $10.00) shows C4 once, not "Budget item added". The item does not appear afterwards and is not there after a reload.
- [ ] Open a budget with valid data that has a line item, then make the saved data unparseable without closing. Deleting that item and confirming shows C4 once, not "Budget item deleted". After restoring and reloading, the item is still there.
- [ ] Cancelling the "Delete this budget item?" prompt shows no message.
- [ ] Repeating the Save & Close, template and add checks with `[]` gives the same results.
- [ ] With valid saved data and browser storage full (throwaway browser profile), **+ Add Item** and choosing a template each show the C4 fallback line as an error, with no success message, and the screen then shows the figures stored before the click.
- [ ] With valid data, **Save & Close**, the template menu, **+ Add Item** and delete show the same success messages as before, and no sync message follows any of them.

Unreadable production data (sample data only):

- [ ] With the budget open, replace `showsuite_productions` with unparseable text and click **Sync Costs**. C2 shows as an error, with no success or informational message. `showsuite_production_budgets` byte-for-byte unchanged; figures on screen unchanged.
- [ ] When the mount-time sync cannot read the production's data, C2 shows on open (QA plan defines the setup).
- [ ] With both stored values unparseable, **Sync Costs** shows only C3, and both values are byte-for-byte unchanged.

## Impact Checks

- **Notifications and communications:** In-app toasts only. **Sync Costs** now has C1a, C1b, C1c; new errors C2 and C3 on the mount-time sync and **Sync Costs**; later refreshes stay silent. When a save is refused, **Save & Close**, the template menu, **+ Add Item** and delete show C4 (main or fallback line) instead of "Budget saved", `Applied "{template}" template`, "Budget item added" or "Budget item deleted", and the parents' "Budget saved" and "Budget updated" do not show. Success messages when nothing is refused are unchanged. No email, SMS, push or scheduled sends.
- **Permissions:** No change. **Sync Costs**, **Save & Close** and the template menu stay limited to roles that can edit the budget. **+ Add Item** and delete are not limited to those roles today and stay that way, so any role that can open the budget can reach C4 through them. C2 or C3 can show on open for any role that can open the budget.
- **Data and reporting:** Stored per-department spent figures change for affected productions on next open or sync; productions with both scene shapes now reflect act scenes only. No production's saved figures may pick up another production's spent figures or line items. Downstream readers show corrected numbers: department view budget panels, the Financial production budgets list, the budget dashboard widget, over-budget flags on the Production Budget. While saved budget data is unreadable, no feature can save budget changes for any production, and after a refused add, delete or template the screen shows only what is stored. No production or scene data changes. **No change to the shape of any stored data.**
- **Integrations:** None.

## Integration Notes

- **Never rename, remove or reshape `showsuite_production_budgets` or `showsuite_productions`.** Where `loadBudgets()` records the failed load is a build detail; the stored value of `showsuite_production_budgets` must never carry it. No new localStorage key is expected; if one is added it uses the `banquo_` prefix and `npm run keys`.
- **Every localStorage read and write in try/catch**, handling a missing key, invalid JSON and wrong type without crashing the screen.
- Totals derived from scene data, accurate to the cent. Do not add new stored totals.
- No toast component changes. Existing `window.showToast(message, type)` signature and types only.

## Files or Areas Likely Affected

From read-only investigation recorded in `ux-spec.md`, `copy.md` and the ticket's Evidence:

- `src/services/budgetService.js`: `loadBudgets()`, `saveBudgets()`, `syncDepartmentCosts`, `getProductionBudget`, `addBudgetItem`, `deleteBudgetItem`, `updateDepartmentBudget`, and how a new budget's default is built (rule 34).
- `src/components/budget/ProductionBudgetManager.jsx`: `handleSyncDepartmentCosts` (line 137 toast), the mount effect calling `loadBudget`, **Save & Close**. The unused even-split function here is not touched.
- `DepartmentsBudget.jsx`: the **⚡ Auto Allocate ▾** template menu, **+ Add Item** (lines 391 to 397), **Delete** (lines 437 to 443), their toasts, and the `onRefresh` refresh. The Revenue tab's `onRefresh` (also `loadBudget`) must stay silent.
- `src/components/ProductionsView.jsx` (line 432, "✅ Budget saved" in `onSave`) and `ProductionBudgetsFinancialView.jsx` (line 174, "✅ Budget updated" in `onSave`): context only; the C4 path bypasses them through close.
- `index.html` lines 231 to 250: fallback `window.showToast`. Read only.

## Do Not Change

- The toast component: look, icon, colour, live region, timing, dismissal, motion (D5, D6).
- The unused auto-allocate (even split) function and its "Budget split evenly" message (D15).
- Who can see or use **+ Add Item** and **Delete** (not gated on `canEditBudget` today), and every other permission.
- Sync timing, cost sources per department, line item combination rules.
- Production and scene data.
- Layout, buttons, tabs, the "Delete this budget item?" prompt, the add form, the "Set a total budget first" warning and every other budget toast.
- The "Last updated" footer; no persistent notice (D12).
- Money formatting.
- All four actions' behavior and messages when nothing is refused.

## Open Decisions

None. Non-blocking gaps carried from the ticket: whether real user data still holds flat-list or mixed-shape productions, and when the regression began.

## Definition of Done

- [ ] Every acceptance criterion passes
- [ ] WCAG 2.2 AA checks from the UX spec pass (no focus change, wording carries meaning without colour, error contrast 4.83:1, Departments and Revenue tabs keyboard usable under the guard)
- [ ] `build-notes.md` records which `window.showToast` rendered on the Production Budget, what caused G8 and M9 (rule 35), and anything that differs from this brief
- [ ] Every stored value check is byte-for-byte, against a copied original
- [ ] Each sync, **Save & Close**, template, add and confirmed delete click shows exactly one message
- [ ] Only the mount-time sync and **Sync Costs** ever raise a sync message
- [ ] C4 main line is driven by the guard's recorded failed read; the fallback appears only for storage-full refusals
- [ ] No reshaped or renamed localStorage key, no toast component change, no permission change
- [ ] Every localStorage read and write in try/catch

**STATUS:** READY FOR BUILD
