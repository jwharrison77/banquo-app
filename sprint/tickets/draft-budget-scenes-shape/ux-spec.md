# UX Spec: Budget cost totals empty when scenes live under acts

**Spec for ticket version:** Requirements current as of 2026-12-11. Reflects all decisions through 2026-12-11 (D1 to D14, Business Rules 1 to 18, C1 to C4).
**Artifact type:** Interactive

Scope frozen 2026-12-11 (D14). This spec raises no new decisions. Later findings are recorded as ⚠️ Assumptions for "Unreadable budget data may be overwritten with a blank budget".

## Scope

Touched:

- The message shown after clicking **Sync Costs** on the Production Budget, Overview tab: which approved text (C1a, C1b, C1c, C2, C3) is passed, and which toast type each passes to `window.showToast`.
- The automatic sync when the Production Budget opens: silent on success and nothing found (Business Rule 10), C2 or C3 on a failed read (D8).
- What the budget screen shows while the saved budget data cannot be read (Business Rules 13 and 15).
- The message after **Save & Close** and Auto Allocate when saving is refused: C4 instead of every success message, one message per click (Business Rules 17 and 18, D12).

Not touched:

- The toast itself: its look, icon, colour, live region, timing, dismissal and motion (D5, D6). These move to **Toast messages signal type by colour alone and are not announced**.
- Any message for a refused line item, department budget or other field-by-field budget edit (Business Rule 13 assumption), a persistent on-screen notice, and the "Last updated" time while the saved budget data cannot be read (D12). These belong to **Unreadable budget data may be overwritten with a blank budget**.
- The budget screen layout, the **Sync Costs**, **Save & Close**, **Close** and Auto Allocate buttons, the Spent figures, the tabs and every other budget toast message.
- **Save & Close** and Auto Allocate behavior and messages when nothing is refused (Business Rule 17).

## Which toast renders (read-only investigation, 2026-12-11)

The build confirms this in the browser and records the result in `build-notes.md` (D5). What the code shows today:

- `src/components/budget/ProductionBudgetManager.jsx` line 137: `handleSyncDepartmentCosts` calls `window.showToast(message, 'success')`, guarded by `if (window.showToast)`.
- `src/components/ToastNotification.jsx` is not loaded. Its script tag is commented out at `index.html` line 94, and `ToastContainer` is not rendered anywhere in `src/`.
- The live toast is the inline fallback in `index.html` lines 231 to 250. It takes `(message, type)`, shows type by background colour only, has no live region, sits at `z-index: 9999` (above the budget modal at `z-50`, so a message on open is visible) and dismisses after 3000ms. Error background `#dc2626` with white 14px text measures 4.83:1.
- The fallback is a global on `window`, so a C4 toast raised by **Save & Close** stays on screen after the Production Budget closes.

Build check: open the Production Budget in `index.html`, click **Sync Costs**, and record which implementation rendered (fallback expected: plain coloured box, no icon, no close button). No toast code changes.

## User Flow

1. User opens the Production Budget → the automatic sync runs (mount effect in `loadBudget`). Only this mount-time sync counts as "on open" (Business Rule 10, D13).
   - Success or nothing found: no message. Figures show synced totals.
   - Saved budget data unreadable: C3 error (Business Rules 10, 14). Figures are defaults (see "Saved budget data unreadable" below).
   - Production data unreadable, budget data readable: C2 error (Business Rules 10, 11). Figures are the saved figures, unchanged.
   - Production not found: no message, figures unchanged (Business Rule 11 assumption).
2. User clicks **Sync Costs** on the Overview tab → sync runs → exactly one message (Business Rule 15), chosen by the sync's own result (Business Rule 16, D13). See "Sync message selection".
3. User clicks Auto Allocate (total above $0) → each department saves → budget reloads silently (D13) → exactly one message: "Budget split evenly" if nothing was refused, C4 if any save was refused. See "Save message selection".
4. User clicks **Save & Close** → exactly one message: "Budget saved" if the saved budget data is readable, C4 if not → the Production Budget closes either way (Business Rule 17).
5. Focus stays where it was after **Sync Costs** and Auto Allocate. The toast is never focused.

## Sync message selection (one per sync, first match wins)

Applies to the mount-time sync and **Sync Costs** only. The reload after Auto Allocate never shows any of these (Business Rule 10, D13).

| Order | Condition | Call | Shown on open? | Shown after Sync Costs? | Law of UX |
|---|---|---|---|---|---|
| 1 | Saved budget data cannot be read or parsed, including when the production read also fails (Business Rules 14, 15; D11) | `window.showToast(C3, 'error')` | Yes | Yes | Von Restorff Effect: one message, the bigger risk wins |
| 2 | Production data cannot be read; budget data readable (Business Rule 11; D7) | `window.showToast(C2, 'error')` | Yes | Yes | Peak End Rule: the user learns the outcome and that figures are intact |
| 3 | 2 or more scenes with costs, or count unknown (fallback wording) | `window.showToast(C1a, 'success')` | No | Yes | Peak End Rule: the result states a count |
| 4 | Exactly 1 scene with costs | `window.showToast(C1b, 'success')` | No | Yes | Peak End Rule |
| 5 | 0 scenes with costs, including no scenes at all | `window.showToast(C1c, 'info')`. Never `'success'`, never `'error'` | No | Yes | Zeigarnik Effect: names what is unfinished; Tesler's Law: points to where costs are entered |
| n/a | Production not found | No message | No | No | Business Rule 11 assumption |

- Message text carries no emoji (Business Rule 9). C2 and C3 have no emoji either.
- No duration argument. The live fallback ignores it, and timing is out of scope (D6).
- C2 is shown only when nothing was written (Business Rule 12). C3 holds because the storage guard refuses every write (Business Rule 13, D10).
- The message comes from the sync's returned outcome (budget read failed, production read failed, count of scenes with costs, not found), never from a separate read of stored data (Business Rule 16, D13). How the outcome is returned is a brief detail.
- One open shows at most one C2 or C3, even though the screen reads budget data more than once while rendering (`calculateBudgetSummary` calls `getProductionBudget`). Only the sync result raises a message.

## Save message selection (one per click)

| Action | Condition | What shows | Then | Law of UX |
|---|---|---|---|---|
| **Save & Close** | Saved budget data readable | "Budget saved" or "Budget updated" exactly as today | Closes through `onSave`, as today | Jakob's Law: unchanged convention |
| **Save & Close** | Saved budget data cannot be read (guard active, Business Rule 13) | `window.showToast(C4, 'error')` only. No "Budget saved" from `ProductionBudgetManager`, no "Budget saved" from Productions, no "Budget updated" from the Financial production budgets list (Business Rule 18) | Closes the Production Budget, the same as **Close** (Business Rule 17 assumption). Neither parent's success path runs | Peak End Rule: the ending tells the truth; Von Restorff Effect: one message per click |
| Auto Allocate | Total is $0 | Nothing, as today | n/a | Unchanged |
| Auto Allocate | Every department save accepted | "Budget split evenly" as today | Silent reload | Unchanged |
| Auto Allocate | Any department save refused because the saved budget data cannot be read | `window.showToast(C4, 'error')` once, not once per department. No "Budget split evenly" | Silent reload: no C2, C3 or C1 (D13) | Von Restorff Effect: one message per click |
| Auto Allocate | Any department save refused because browser storage is full, and the build can tell the causes apart | `window.showToast(C4 fallback, 'error')` once (Business Rule 17 assumption) | Silent reload | Peak End Rule: true wording for the actual cause |

- C4 main line vs fallback: the main line ("Couldn't read the saved budget data...") is used for a guard refusal. If the build cannot tell a guard refusal from storage full, the fallback line ("Couldn't save your budget changes...") is used in every C4 case, because it is true in both. The build notes record which applies (Business Rule 17).
- Today one **Save & Close** click shows two success toasts (the manager's own plus the parent's). That double message on the success path is unchanged here (Business Rule 17: no change when nothing is refused).
- C4 has no emoji and no duration argument.

## Screens and States

| Screen | State | What the user sees | What they can do | Law of UX |
|---|---|---|---|---|
| Production Budget | Default (opened, sync succeeds or finds nothing) | Synced figures. No message | Click **Sync Costs**, edit as today | Jakob's Law: a background refresh on open is silent, as in spreadsheet tools |
| Production Budget | Loading | Existing "Loading budget..." text while the budget is null. The sync is synchronous localStorage work, so this is brief. Unchanged | n/a | Doherty Threshold |
| Production Budget, Overview | Success (C1a, C1b) | Success toast with the count. Figures update | Keep working | Peak End Rule |
| Production Budget, Overview | Empty / nothing found (C1c) | Info toast, not green, not success | Add costs in a department, then sync again | Zeigarnik Effect |
| Production Budget | Error: production data unreadable (C2) | Error toast on open and after **Sync Costs**. Figures are the user's saved figures, unchanged | Keep working with saved figures; edits save as normal (budget data is readable) | Design principle 5: errors are visible, never silent |
| Production Budget | Error: saved budget data unreadable (C3) | Error toast on open and after **Sync Costs**. Figures render from the default budget, not from saved data (see next section) | See next section | Design principle 5 |
| Production Budget | Error: save refused (C4) | Error toast after **Save & Close** (budget then closes) or after Auto Allocate (budget stays open, reload silent). No success toast from any screen | After **Save & Close**: back on Productions or the Financial production budgets list. After Auto Allocate: keep working | Peak End Rule; Design principle 5 |
| Production Budget | Disabled / permission limited | Roles outside the budget role list never reach this screen. When `canEditBudget` is false, **Sync Costs** and **Save & Close** are hidden, so C1 and C4 never show for those roles; the automatic sync on open still runs, so C2 or C3 can show for every role that can open the budget | View figures, **Close** | Hick's Law: no action offered that cannot be taken |

### Saved budget data unreadable: what the screen shows

Smallest truthful treatment, no new components, no layout change (confirmed by D12):

- The screen renders as it does today when the budget falls back to the default budget held in memory: header Total Budget, Allocated, Spent and Remaining at $0, every department at $0 allocated and $0 spent, no line items, revenue at $0. These are defaults, not the user's saved figures. Nothing is saved (Business Rule 13).
- C3 shows on open and after every **Sync Costs** click. C3 deliberately omits "Budget figures are unchanged" (Business Rule 15, D11), so the message never vouches for the figures on screen.
- C4 shows after **Save & Close** and after a refused Auto Allocate, so the two actions that end or complete work no longer claim success (Business Rules 17, 18).
- No figure is hidden, greyed out or replaced. No control is disabled. No persistent notice. Field-by-field edits show no new message in this ticket.
- The "Last updated" footer still shows the time the default budget was built in memory. Left as is (D12).

## Accessibility Annotations

- **Focus order:** unchanged. No message moves focus. Focus stays where it was on open, on **Sync Costs** after a sync, and on Auto Allocate after a split. After **Save & Close** with C4, the Production Budget closes exactly as it does through **Close** today; where focus lands after close is unchanged by this ticket.
- **No colour only:** this ticket's part is the wording. C2, C3 and C4 each open with "Couldn't", so the failure reads as a failure without the red background. C1c never uses the success type.
- **Labels and accessible names:** unchanged.
- **Announcements:** the live fallback toast has no live region, so C2, C3 and C4 are not announced. Accepted under D6; covered by the toast ticket (error toasts announced right away and kept until dismissed).
- **Contrast:** error toast `#dc2626` with white 14px text measures 4.83:1, passes 4.5:1. Applies to C2, C3 and C4. Success at 3.30:1 accepted under D6.
- **Timing:** C2, C3 and C4 (14 words each; C4 fallback 8 words) dismiss after 3 seconds on the fallback. Accepted under D6.
- **No surprise context change:** **Save & Close** closes in both outcomes, so the C4 path behaves the same as the success path apart from the message.
- **Target sizes, reduced motion:** unchanged; toast properties are out of scope (D5, D6).

## Copy Slots

All approved and in `ticket.md` under Approved Copy. No new copy needed.

| C# | Where | Must communicate | Max length |
|---|---|---|---|
| C1a | Sync Costs toast, success | Costs synced, with the number of scenes that had costs; fallback wording when the count is unknown | One line |
| C1b | Sync Costs toast, success | Costs synced from exactly one scene | One line |
| C1c | Sync Costs toast, info | Nothing found, where costs are entered, sync again | Two lines |
| C2 | Toast on open and after Sync Costs, error | Production's scenes could not be read, nothing synced, budget figures unchanged | Two lines |
| C3 | Toast on open and after Sync Costs, error | Saved budget data could not be read, nothing synced, nothing changed | Two lines |
| C4 | Toast after Save & Close or Auto Allocate when saving is refused, error | Saved budget data could not be read, changes not saved, nothing changed. Fallback line when the cause cannot be told from storage full: changes not saved, nothing changed | Two lines |

## Tradeoffs and Flags

No open decisions (D14).

⚠️ Assumption (Business Rule 17, firm default in the ticket): **Save & Close** closes after C4 by taking the close path, not the parent's `onSave`. Calling `onSave` would show "Budget saved" (Productions) or "Budget updated" (Financial production budgets list) next to C4, which Business Rule 18 forbids. The Financial list's `onSave` also reloads the budgets list; skipping it is harmless because nothing was saved.

⚠️ Assumption (for "Unreadable budget data may be overwritten with a blank budget"): after a refused Auto Allocate, the reloaded figures may still show the split allocations rather than the $0 defaults (ticket Evidence, unverified). C4 says nothing was saved, so this ticket does not ship a false message. The visible figures in that state belong to the related ticket.

⚠️ Assumption (for the same related ticket): a storage-full refusal on an edit made before **Save & Close** is not detected by **Save & Close**, which still shows its success message in that case (ticket, Out of Scope and Related).

Resolved since the last spec version:

- Toast-only vs persistent notice: D12. Neither as offered. C4 replaces the false success messages on **Save & Close** and Auto Allocate; the persistent notice and the "Last updated" time stay in the related ticket. Former Gaps on those two items are closed here.
- What counts as "on open", and how the sync reports its outcome: D13. Both former assumptions are now firm rules (Business Rules 10 and 16).
- Scope frozen: D14.
- Colour-only fallback toast and no toast changes here: D5.
- Success contrast 3.30:1 and 3-second timeout accepted, moved to the toast ticket with the warning 3.18:1, emoji in other budget messages and the 🔄 in the **Sync Costs** accessible name: D6.
- Failed production read no longer silent: D7, C2.
- C2 and C3 on the automatic sync at open: D8.
- Saved budget data guard on every writer, C3 keeps "Nothing was changed": D9, D10.
- C3 only when both reads fail; C3 omits "Budget figures are unchanged": D11.

## Review gate (ux-standards.md)

- [x] User's goal and next action are obvious: every sync, **Save & Close** and Auto Allocate click ends with one message that states the true outcome.
- [x] Each notable decision traces to a Law of UX (tables above).
- [x] Accessibility floor: met for this ticket's part (wording carries meaning without colour, error contrast 4.83:1, no focus change, no surprise context change). Toast announcement and timing are accepted gaps moved to the toast ticket (D6).
- [x] All required states covered: default, loading, success, empty, error (C2, C3, C4), disabled and permission limited.
- [x] Reuses existing components: `window.showToast` with existing types; no new components.
- [x] Smallest change: message selection and the close path on refusal only. No scope growth (D14).
