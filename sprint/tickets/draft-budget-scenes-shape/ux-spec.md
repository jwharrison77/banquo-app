# UX Spec: Budget cost totals empty when scenes live under acts

**Spec for ticket version:** Requirements current as of 2026-12-11. Reflects all decisions through 2026-12-11 (D1 to D19, Business Rules 1 to 20, C1 to C4).
**Artifact type:** Interactive

Scope frozen 2026-12-11 (D14). This spec raises no new decisions. Later findings are recorded as ⚠️ Assumptions for "Unreadable budget data may be overwritten with a blank budget".

## Scope

Touched:

- The message after clicking **Sync Costs** on the Production Budget, Overview tab: which approved text (C1a, C1b, C1c, C2, C3) is passed, and which toast type each passes to `window.showToast`.
- The automatic sync when the Production Budget opens: silent on success and nothing found, C2 or C3 on a failed read (Business Rule 10, D8).
- What the budget screen shows while the saved budget data cannot be read (Business Rules 13, 15 and 19).
- The message after four actions when their save is refused: **Save & Close**, the **⚡ Auto Allocate ▾** template menu, **+ Add Item** and deleting a line item. C4 replaces each success message, one message per click (Business Rules 17 and 18, D12, D15, D17, D18).
- The silent refresh after a refused save, so the screen shows only what is stored (Business Rule 18, D19).
- Departments and Revenue tabs stay usable after entering a total while the guard is active (Business Rule 19, D16).
- No production shows another production's Spent figures or line items (Business Rule 20, D16).

Not touched:

- The toast itself: its look, icon, colour, live region, timing, dismissal and motion (D5, D6). These move to **Toast messages signal type by colour alone and are not announced**.
- Any message for a refused total budget, department budget, revenue or existing line item edit (Business Rule 13 assumption), a persistent on-screen notice, and the "Last updated" time while the saved budget data cannot be read (D12). These belong to **Unreadable budget data may be overwritten with a blank budget**.
- The budget screen layout, every button, the tabs, the "Delete this budget item?" prompt, the add item form, and every other budget toast message, including the "Set a total budget first" warning.
- The separate even-split function in `ProductionBudgetManager.jsx` that no button calls (D15). It is left unchanged and nothing in this spec applies to it.
- All four actions' behavior and messages when nothing is refused (Business Rule 17).

## Which toast renders (read-only investigation, 2026-12-11)

The build confirms this in the browser and records the result in `build-notes.md` (D5). What the code shows today:

- `ProductionBudgetManager.jsx` and `DepartmentsBudget.jsx` call `window.showToast(message, type)`, guarded by `if (window.showToast)`.
- `src/components/ToastNotification.jsx` is not loaded (script tag commented out at `index.html` line 94), and `ToastContainer` is not rendered anywhere in `src/`.
- The live toast is the inline fallback in `index.html` lines 231 to 250. It takes `(message, type)`, shows type by background colour only, has no live region, sits at `z-index: 9999` (above the budget modal at `z-50`) and dismisses after 3000ms. Error background `#dc2626` with white 14px text measures 4.83:1.
- The fallback is a global on `window`, so a C4 toast raised by **Save & Close** stays on screen after the Production Budget closes.

Build check: open the Production Budget in `index.html`, click **Sync Costs**, and record which implementation rendered (fallback expected: plain coloured box, no icon, no close button). No toast code changes.

## User Flow

1. User opens the Production Budget → the automatic sync runs (mount effect calling `loadBudget`). Only this mount-time sync counts as "on open" (Business Rule 10, D13).
   - Success or nothing found: no message. Figures show synced totals.
   - Saved budget data unreadable: C3 error (Business Rules 10, 14). Figures are fresh defaults (see "Saved budget data unreadable").
   - Production data unreadable, budget data readable: C2 error (Business Rules 10, 11). Figures are the saved figures, unchanged.
   - Production not found: no message, figures unchanged (Business Rule 11 assumption).
2. User clicks **Sync Costs** on the Overview tab → exactly one message (Business Rule 15), chosen by the sync's own result (Business Rule 16). See "Sync message selection".
3. User chooses a template from **⚡ Auto Allocate ▾** on the Departments tab (total above $0) → each unlocked department saves → exactly one message: `Applied "{template}" template` if nothing was refused, C4 if refused. On C4, a silent refresh from stored data follows. See "Save message selection".
4. User clicks **+ Add Item**, fills the form and submits → the form closes as today → one message: "Budget item added" or C4. On C4, silent refresh.
5. User clicks **Delete** on a line item → "Delete this budget item?" prompt → Cancel: nothing happens, no message. OK: one message, "Budget item deleted" or C4. On C4, silent refresh.
6. User clicks **Save & Close** → one message: "Budget saved" (plus the parent's message, as today) if the saved budget data is readable, C4 alone if not → the Production Budget closes either way (Business Rule 17).
7. User opens another production's budget in the same session → it shows only its own figures (Business Rule 20).

## Sync message selection (one per sync, first match wins)

Applies to the mount-time sync and **Sync Costs** only. No other refresh shows any of these, including the refresh after add, delete or a refused save (Business Rule 10). Note: `onRefresh` on the Departments and Revenue tabs is `loadBudget`, which runs the sync, so the sync result must only raise a message when called from the mount effect or **Sync Costs**.

| Order | Condition | Call | Shown on open? | Shown after Sync Costs? | Law of UX |
|---|---|---|---|---|---|
| 1 | Saved budget data cannot be read or parsed, including when the production read also fails (Business Rules 14, 15) | `window.showToast(C3, 'error')` | Yes | Yes | Von Restorff Effect: one message, the bigger risk wins |
| 2 | Production data cannot be read; budget data readable (Business Rule 11) | `window.showToast(C2, 'error')` | Yes | Yes | Peak End Rule: the user learns the outcome and that figures are intact |
| 3 | 2 or more scenes with costs, or count unknown (fallback wording) | `window.showToast(C1a, 'success')` | No | Yes | Peak End Rule: the result states a count |
| 4 | Exactly 1 scene with costs | `window.showToast(C1b, 'success')` | No | Yes | Peak End Rule |
| 5 | 0 scenes with costs, including no scenes at all | `window.showToast(C1c, 'info')`. Never `'success'`, never `'error'` | No | Yes | Zeigarnik Effect: names what is unfinished; Tesler's Law: points to where costs are entered |
| n/a | Production not found | No message | No | No | Business Rule 11 assumption |

- Message text carries no emoji (Business Rule 9).
- No duration argument. The live fallback ignores it, and timing is out of scope (D6).
- C2 is shown only when nothing was written (Business Rule 12). C3 holds because the guard refuses every write (Business Rule 13).
- The message comes from the sync's returned outcome, never from a separate read of stored data (Business Rule 16). One open shows at most one C2 or C3, even though rendering reads budget data more than once.

## Save message selection (one per click)

C4 main line vs fallback (Business Rule 17, D18):

- **Main line** ("Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.") shows whenever the guard has recorded that the saved budget data could not be read when the action ran. The trigger is the recorded failed read, not the save result: delete stops before it saves while the guard is active and must still show C4.
- **Fallback line** ("Couldn't save your budget changes. Nothing was changed.") shows only when the saved budget data could be read but a save by the template menu, **+ Add Item** or delete was refused because browser storage is full.
- Neither line ever shows alongside a success message for the same click.

| Action | Condition | What shows | Then | Law of UX |
|---|---|---|---|---|
| **Save & Close** | Saved budget data readable | "Budget saved" and the parent's "Budget saved" or "Budget updated", exactly as today | Closes through `onSave`, as today | Jakob's Law: unchanged convention |
| **Save & Close** | Guard active | `window.showToast(C4, 'error')` only. No "Budget saved" from the manager, Productions or the Financial production budgets list (Business Rule 18) | Closes the Production Budget the same way as **Close**; neither parent's success path runs (Business Rule 17 assumption). The next open loads from the service as normal | Peak End Rule: the ending tells the truth; Von Restorff Effect: one message per click |
| **⚡ Auto Allocate ▾**, any template | Total is $0 | "Set a total budget first" warning, as today. No C4. Nothing saved | Menu stays as today | Unchanged |
| **⚡ Auto Allocate ▾**, any template | Every department save accepted | `Applied "{template}" template` as today | As today | Unchanged |
| **⚡ Auto Allocate ▾**, any template | Guard active | `window.showToast(C4, 'error')` once per click, not once per department. No `Applied "{template}" template` | Menu closes as today. Silent refresh from stored data (defaults while the guard is active), so the total returns to its stored value and the even or template split disappears | Von Restorff Effect: one message per click; Peak End Rule |
| **⚡ Auto Allocate ▾**, any template | Data readable, a department save refused because storage is full | `window.showToast(C4 fallback, 'error')` once | Silent refresh: figures stored before the click | Peak End Rule: true wording for the actual cause |
| **+ Add Item** | Save accepted | "Budget item added" as today | Form closes, list refreshes, as today | Unchanged |
| **+ Add Item** | Guard active | `window.showToast(C4, 'error')` once. No "Budget item added" | Form closes (Business Rule 17 assumption). Silent refresh: the item does not appear | Peak End Rule; Design principle 5: errors never silent |
| **+ Add Item** | Data readable, save refused because storage is full | `window.showToast(C4 fallback, 'error')` once | Form closes. Silent refresh: the item does not appear | Peak End Rule |
| Delete, after OK | Save accepted | "Budget item deleted" as today | Row removed, as today | Unchanged |
| Delete, after OK | Guard active (delete stops before saving) | `window.showToast(C4, 'error')` once. No "Budget item deleted" | Silent refresh from what can be read (see Tradeoffs for the mid-session case) | Peak End Rule |
| Delete, after OK | Data readable, save refused because storage is full | `window.showToast(C4 fallback, 'error')` once | Silent refresh: the row stays | Peak End Rule |
| Delete, Cancel | Any | No message, as today | Nothing changes | Jakob's Law |

- The silent refresh shows no sync message (C1a to C3) and no other message (Business Rules 10 and 18).
- After a refused save, nothing unsaved stays visible: no new line item, no template allocations, no typed total (Business Rule 18, D19).
- Today one successful **Save & Close** click shows two success toasts. That is unchanged (Business Rule 17).
- C4 has no emoji and no duration argument.

## Screens and States

| Screen | State | What the user sees | What they can do | Law of UX |
|---|---|---|---|---|
| Production Budget | Default (opened, sync succeeds or finds nothing) | Synced figures. No message | **Sync Costs**, edit as today | Jakob's Law: a background refresh on open is silent, as in spreadsheet tools |
| Production Budget | Loading | Existing "Loading budget..." text while the budget is null. Brief, because the work is synchronous localStorage. Unchanged | n/a | Doherty Threshold |
| Production Budget, Overview | Success (C1a, C1b) | Success toast with the count. Figures update | Keep working | Peak End Rule |
| Production Budget, Overview | Empty / nothing found (C1c) | Info toast, not green, not success | Add costs in a department, then sync again | Zeigarnik Effect |
| Production Budget, Departments | Empty line items (existing) | Existing "No budget items yet" empty state. Unchanged | **+ Add Item** | Unchanged |
| Production Budget | Error: production data unreadable (C2) | Error toast on open and after **Sync Costs**. Saved figures, unchanged | Keep working; edits save as normal | Design principle 5 |
| Production Budget | Error: saved budget data unreadable (C3) | Error toast on open and after **Sync Costs**. Fresh default figures (next section) | Every tab and action stays reachable (Business Rule 19) | Design principle 5 |
| Production Budget | Error: save refused (C4) | One error toast per click after **Save & Close**, a template, **+ Add Item** or a confirmed delete. No success toast from any screen. Then the silent refresh (or close, for **Save & Close**) | Keep working, or back on Productions or the Financial production budgets list after **Save & Close** | Peak End Rule; Von Restorff Effect |
| Production Budget, Departments and Revenue | Guard active, user has typed a total | Both tabs render fully: every department card, the **⚡ Auto Allocate ▾** menu, the selected department's line items panel with **+ Add Item**, and the Revenue fields. Never a blank or white panel (Business Rule 19, D16 G8). The typed total shows until the next refresh | Choose a template, add or delete an item (each shows C4), move between tabs | Design principle 5: never a blank screen; Tesler's Law |
| Production Budget | Next production opened in the same session | Only that production's own figures: $0.00 spent for a new budget, or its own saved figures. Never the previous production's Spent, line items or allocations, on screen or in what is saved (Business Rule 20, D16 M9). Holds after a refused add or template on the previous production | As default | Cognitive Load: figures always belong to the open production |
| Production Budget | Disabled / permission limited | Roles outside the budget role list never reach this screen. When `canEditBudget` is false, **Sync Costs**, **Save & Close** and the **⚡ Auto Allocate ▾** menu are hidden. The automatic sync on open runs for every role, so C2 or C3 can show for any role that opens the budget. **+ Add Item** and **Delete** are not gated on `canEditBudget` today (see Tradeoffs), so C4 on add and delete can show for any role that opens the budget | View figures, **Close**; add and delete as today | Hick's Law: no new actions offered |

### Saved budget data unreadable: what the screen shows

Smallest truthful treatment, no new components, no layout change (D12):

- Figures render from a fresh default budget for this production: header Total Budget, Allocated, Spent and Remaining at $0, every department at $0 allocated and $0 spent, no line items, revenue at $0. These are defaults, not the user's saved figures. Nothing is saved (Business Rule 13).
- The defaults are fresh for each production and each refresh. They never carry figures, items or allocations from an earlier production or from a refused save (Business Rule 20). How fresh defaults are built is a brief detail.
- Typing a total keeps every tab rendering (Business Rule 19). The total shows on screen until the next refresh; it is not stored. Field-by-field edits show no message in this ticket.
- C3 shows on open and after every **Sync Costs** click, and deliberately omits "Budget figures are unchanged" (Business Rule 15).
- C4 shows after **Save & Close**, a template, **+ Add Item** and a confirmed delete. After the template, add and delete, the silent refresh returns the screen to the defaults, so the total goes back to $0 and a second template click shows "Set a total budget first" (ticket Edge Cases).
- No figure is hidden, greyed out or replaced. No control is disabled. No persistent notice. The "Last updated" footer still shows when the defaults were built (D12).

## Accessibility Annotations

- **Focus order:** unchanged. No message moves focus, and the silent refresh does not move focus on its own. After **Sync Costs**, focus stays on it. After a template, the menu closes as today. After **+ Add Item**, the form closes as today. After a refused delete, the refresh may remove the row as a successful delete does today. Where focus lands in each of these is today's behavior, unchanged (see Tradeoffs). After **Save & Close** with C4, the budget closes the same way as **Close**.
- **Keyboard:** under the guard, the Departments tab, the **⚡ Auto Allocate ▾** button and its template items, **+ Add Item**, **Delete**, the prompt and the Revenue fields are reachable with Tab and operable with Enter or Space (Business Rule 19; ticket acceptance criteria). The tabs must render for this to hold, which is why Business Rule 19 is a precondition for keyboard access to C4.
- **No colour only:** this ticket's part is the wording. C2, C3 and both C4 lines open with "Couldn't", so the failure reads as a failure without the red background. C1c never uses the success type.
- **Labels and accessible names:** unchanged.
- **Announcements:** the live fallback toast has no live region, so C2, C3 and C4 are not announced. Accepted under D6; covered by the toast ticket.
- **Contrast:** error toast `#dc2626` with white 14px text measures 4.83:1, passes 4.5:1. Applies to C2, C3 and both C4 lines. Success at 3.30:1 accepted under D6.
- **Timing:** C2, C3 and C4 (14 words each; C4 fallback 8 words) dismiss after 3 seconds on the fallback. Accepted under D6.
- **No surprise context change:** **Save & Close** closes in both outcomes. The silent refresh changes figures only after the user's own action and is explained by the C4 message shown for that click.
- **Target sizes, reduced motion:** unchanged; no controls are added and toast properties are out of scope.

## Copy Slots

All approved and in `ticket.md` under Approved Copy. No new copy needed.

| C# | Where | Must communicate | Max length |
|---|---|---|---|
| C1a | Sync Costs toast, success | Costs synced, with the number of scenes that had costs; fallback wording when the count is unknown | One line |
| C1b | Sync Costs toast, success | Costs synced from exactly one scene | One line |
| C1c | Sync Costs toast, info | Nothing found, where costs are entered, sync again | Two lines |
| C2 | Toast on open and after Sync Costs, error | Production's scenes could not be read, nothing synced, budget figures unchanged | Two lines |
| C3 | Toast on open and after Sync Costs, error | Saved budget data could not be read, nothing synced, nothing changed | Two lines |
| C4 | Toast after **Save & Close**, a **⚡ Auto Allocate ▾** template, **+ Add Item** or a confirmed delete when the save is refused, error | Main line, when the guard recorded a failed read: saved budget data could not be read, changes not saved, nothing changed. Fallback line, only for a storage-full refusal on template, add or delete: changes not saved, nothing changed | Two lines |

## Tradeoffs and Flags

No open decisions (D14).

⚠️ Assumption (Business Rule 17, firm default in the ticket): **Save & Close** closes after C4 by taking the close path, not the parent's `onSave`, so no "Budget saved" or "Budget updated" appears beside C4 (Business Rule 18). D19's refresh is not needed there because the budget closes; the next open loads from the service.

⚠️ Assumption (correction of fact for the PM fold, not a decision): **+ Add Item** and **Delete** in `DepartmentsBudget.jsx` (lines 391 to 397 and 437 to 443) are not gated on `canEditBudget` today, unlike the template menu and **Save & Close**. Any role that can open the Production Budget can reach C4 through add or delete. The ticket's Impact Checks line "Only roles that can edit the budget can reach C4" overstates this. Permissions stay unchanged in this ticket.

The following are recorded for "Unreadable budget data may be overwritten with a blank budget" (D14 scope freeze):

⚠️ Assumption: a storage-full refusal on an edit made before **Save & Close** is not detected by **Save & Close**, which still shows its success message (ticket, Out of Scope and Related).

⚠️ Assumption: a template saves each unlocked department in turn. With storage nearly full, an early department save could succeed and a later one be refused, so C4's fallback "Nothing was changed" would overstate. The silent refresh still shows exactly what was stored, so the screen is truthful. Rare; same footing as the mid-session assumptions already carried.

⚠️ Assumption: in the mid-session case (data made unreadable while the budget is open), the refresh after a refused delete shows the readable defaults, so the item disappears from view although it is still stored (already carried in the ticket). C4 states nothing was changed.

⚠️ Assumption: when the refresh after a template, add or delete removes the element that had focus (a template item, the add form, a deleted row's **Delete** button), focus falls back to the page as it does on today's success path. Unchanged by this ticket, but worth covering where that ticket touches these screens.

⚠️ Assumption: the **⚡ Auto Allocate ▾** menu closes on an outside mouse click but not on Escape today. Keyboard users can open it, choose a template and close it by choosing one, which meets Business Rule 19's keyboard check. Unchanged here.

Resolved since the last spec version:

- D15: the Auto Allocate in Business Rules 17 and 18 is the **⚡ Auto Allocate ▾** template menu. One C4 per click replaces `Applied "{template}" template`. All references to the unused even-split function's message are removed.
- D16: Business Rule 19 (tabs stay usable under the guard after entering a total) and Business Rule 20 (no cross-production figures or line items) added to Screens and States.
- D17, D18: **+ Add Item** and confirmed delete show C4 instead of "Budget item added" and "Budget item deleted". C4 is triggered by the guard's recorded failed read; the fallback line shows only for storage-full refusals. The earlier "fallback in every case if causes cannot be told apart" rule is removed.
- D19: after any refused save, a silent refresh shows only what is stored. The former assumption that refused allocations or items may stay visible is closed.
- Earlier: D5 to D14 as recorded in the ticket's Revision Log.

## Review gate (ux-standards.md)

- [x] User's goal and next action are obvious: every sync and every one of the four save actions ends with one message that states the true outcome, and the screen then shows only stored figures.
- [x] Each notable decision traces to a Law of UX (tables above).
- [x] Accessibility floor: met for this ticket's part (wording carries meaning without colour, error contrast 4.83:1, no new focus moves, no surprise context change, tabs stay keyboard usable under the guard). Toast announcement and timing are accepted gaps moved to the toast ticket (D6). Focus after a removed element and the menu's missing Escape are existing behavior, recorded as assumptions.
- [x] All required states covered: default, loading, success, empty, error (C2, C3, C4), guard active with a typed total, next production in session, disabled and permission limited.
- [x] Reuses existing components: `window.showToast` with existing types, the existing prompt, form and menu; no new components.
- [x] Smallest change: message selection, the close path and silent refresh on refusal, render safety under the guard and per-production defaults. No scope growth beyond D15 to D19.
