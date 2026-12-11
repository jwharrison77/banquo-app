# Copy: Budget cost totals empty when scenes live under acts

These messages appear only after the user clicks **Sync Costs** on the Production Budget Overview tab. The automatic sync when the budget opens shows no message today and stays silent.

The toast component already draws its own icon for each type (success, info), so message text carries no emoji. The current "✅" in the text would show a second check mark.

## C1a: Sync Costs, costs found (plural)
- **Where:** Production Budget, Overview tab, toast after clicking **Sync Costs** when one or more scenes had a cost
- **Reused snippet:** New (follows the "Confirmation, import with skips" pattern: count first, plain fact)
- **Limit:** None set. Fits the toast's width on one line
- **Presentation:** `success` toast
- **Text:**
  > Synced costs from {count} scenes.
- **Placeholders:** `{count}`: the number of scenes that had at least one cost above $0.00. Use this message when `{count}` is 2 or more. Fallback if the count can't be worked out: "Synced scene costs."
- **Why:** The PO's line, unchanged. It states what happened with a count, which the voice guide asks for in confirmations.

## C1b: Sync Costs, costs found (one scene)
- **Where:** Same as C1a, when exactly one scene had a cost
- **Reused snippet:** New
- **Presentation:** `success` toast
- **Text:**
  > Synced costs from 1 scene.
- **Why:** Avoids "1 scenes."

## C1c: Sync Costs, nothing found
- **Where:** Production Budget, Overview tab, toast after clicking **Sync Costs** when no scene in the production has a cost above $0.00, including a production with no scenes
- **Reused snippet:** New
- **Limit:** None set. Wraps to two lines in the toast at most
- **Presentation:** `info` toast. It must not use the `success` type, the check mark icon or green styling. It is not an error either: nothing failed, there was just nothing to add.
- **Text:**
  > No scene costs found. Add costs in a department, such as Props or Lighting, then sync again.
- **Why:** Keeps the PO's meaning, with one fix. Scene Builder has no cost fields. Costs are entered in the department views (Props, Lighting, Sound, Wardrobe, Set), so "Add costs in Scene Builder" would send the user to the wrong place. Syncing again does help once costs exist, so "sync again" passes the retry rule.

⚠️ Assumption: `{count}` counts scenes with at least one cost above $0.00, not every scene read. A production with 6 scenes, where 2 have costs, shows "Synced costs from 2 scenes." This keeps the message accurate and matches the nothing-found rule (no scene with a cost means C1c). If the Product Owner prefers counting every scene read, C1a and C1b wording still holds; only the number changes.

⚠️ Assumption: the nothing-found toast uses `info` rather than `warning`. A production with no costs entered yet is a normal state, not a problem. ux-ui or the Product Owner can switch it to `warning` without changing the words.

❓ Gap: `index.html` also defines a fallback `window.showToast` that shows color only, with no icon. The words in C1a to C1c say what happened on their own, so they stay clear whichever toast renders. Which implementation is live is a build check, not a copy question.

Note for the fold: Business Rule 9 in `ticket.md` still says the message wording is unchanged. Per the 2026-12-11 override, this copy replaces it.

## C2: Sync costs, production data can't be read
- **Where:** Production Budget, Overview tab, toast when the sync cannot read the production's data (unreadable or corrupted stored data, Business Rule 11 as changed by D7). Shown after clicking **Sync Costs**. Recommended to also show after the automatic sync on opening the budget (see below)
- **Reused snippet:** New. "Error, save failed" was checked and not reused: its next step (export a backup, then try again) does not fit. Retrying cannot fix unreadable stored data, and from the code (read only, 2026-12-11) a full backup reads productions through a method `productionsService` does not appear to define, so it would not preserve this production's data
- **Limit:** One sentence plus one short fact. Wraps to two lines in the toast at most
- **Presentation:** `error` toast
- **Text:**
  > Couldn't read this production's scenes, so no costs were synced. Budget figures are unchanged.
- **Placeholders:** None
- **Why:** Says what failed and what it means for the numbers on screen, the user's real question. No "try again" because retrying will not fix unreadable data. No next step is offered because none is reliably true today: there is no support channel in the app, the backup does not help here, and adding costs by hand as line items would double count once the data is readable again. The wording does not name the click, so the same line works for the automatic sync on open.

**Automatic sync on open: recommend showing C2 there too.** The silent sync on opening the budget can hit the same failure. If it stays silent, the Spent figures look current when they are not, which is the silent failure D7 ruled out. C2 is written so it reads correctly whether or not the user clicked anything. This changes Business Rule 10 (open stays silent) for the failure case only; success and nothing-found stay silent on open. The Product Owner decides.

⚠️ Assumption: "Budget figures are unchanged" is only true if the sync stops before writing anything to the budget when the production read fails. Today the production read is the first step and happens before any budget write, so it holds. The brief must keep that order and must not show C2 for any failure after a budget write has started. If the build cannot guarantee that, drop the second sentence.

⚠️ Assumption: C2 covers failure to read the production's data only. A production that cannot be found at all (deleted in another tab) keeps today's behavior: figures are left as they are, no message. If the Product Owner wants C2 there too, the wording still holds.

❓ Gap (data safety, out of this ticket's copy scope): if the stored budget data itself (`showsuite_production_budgets`) is unreadable, `loadBudgets` returns an empty object and the sync then saves a fresh default budget over it, replacing every production's budget. In that case figures do change, so C2 must not be shown. Candidate for its own Bug ticket; for product-manager to route.

❓ Gap: the Settings, Data Management full backup calls `productionsService.loadProductions()`, which `productionsService.js` does not define. From reading the code it would fail rather than export. Not verified in the browser. Candidate for its own Bug ticket.

❓ Gap: on the live fallback toast the error dismisses after 3 seconds and is not announced (accepted under D6). C2 is 14 words. The toast accessibility ticket should cover error toasts staying up until dismissed.

## C3: Sync costs, saved budget data can't be read
- **Where:** Production Budget, Overview tab, toast when the sync cannot read or parse the saved budget data (D9). Shown after clicking **Sync Costs** and after the automatic sync on opening the budget (D8)
- **Reused snippet:** Follows the pattern of C2 (proposed "Error, stored data unreadable"). "Error, save failed" checked and not reused: nothing failed to save, and its backup and retry steps do not help here
- **Limit:** One sentence plus one short fact. Wraps to two lines in the toast at most
- **Presentation:** `error` toast
- **Text:**
  > Couldn't read the saved budget data, so no costs were synced. Nothing was changed.
- **Placeholders:** None
- **Why:** Names a different thing that failed than C2 (budget data, not this production's scenes), so the two are easy to tell apart and support can tell which one a user saw. "Nothing was changed" is the truthful promise D9 makes and is what the user most needs to know. It says "the saved budget data" rather than "this production's budget" because the stored budgets for every production share one record, so the whole record is unreadable, not one production's part of it. No "try again": retrying reads the same unreadable data. No next step: none is reliably true today. The full backup appears broken (see C2 gaps), there is no support channel in the app, and advising "add line items" would be harmful (see gap below). It does not name the click, so it reads correctly on the automatic sync at open.

⚠️ Assumption: "Nothing was changed" holds only if no budget write happens anywhere on this path once the read fails, including the open path. From the code (read only, 2026-12-11), opening the budget can also save a fresh default budget through `getProductionBudget` when the read returns empty, separate from `syncDepartmentCosts`. The brief must guard every budget write reachable on open and on **Sync Costs**, not only the sync's own write. If the build cannot guarantee that, use this wording instead, which stays true either way:
  > Couldn't read the saved budget data, so no costs were synced.

⚠️ Assumption: C3 takes priority when both reads fail. If the production's scenes and the saved budget data are both unreadable, show C3 only. The budget data is the bigger risk to the user's work, and two stacked error toasts for one action add noise.

⚠️ Assumption: while the saved budget data is unreadable, the figures on screen may not be the user's real ones (they may render as defaults, such as $0). C3 deliberately does not say "Budget figures are unchanged" (as C2 does), because the figures shown may not match what was saved. How the screen looks in this state is for ux-ui to confirm.

❓ Gap (data safety, for product-manager to route): other budget writes outside the sync also call the same read and save its empty result over the whole record: adding, editing or deleting a line item, and editing a department budget. A user who sees C3 and then adds a line item by hand could replace every production's saved budget. D9 covers the sync only. Candidate for the brief's guard or its own Bug ticket.

## C4: Budget save refused, saved budget data can't be read
- **Where:** Production Budget, toast when a save is refused (Business Rules 17 and 18; D10, D12, D15, D17, D18). Replaces these success messages in that case only:
  - **Save & Close**: "Budget saved" (and the parent screens' "Budget saved" or "Budget updated")
  - **⚡ Auto Allocate ▾** template menu, any template: `Applied "{template}" template` (D15). This menu is the only Auto Allocate a user can click. One C4 per template click, even though it saves several departments
  - Departments tab, **+ Add Item**, after saving the item: "Budget item added" (D17)
  - Departments tab, deleting a line item after confirming: "Budget item deleted" (D17)
- **Reused snippet:** Follows C3 (proposed "Error, saved data unreadable, nothing written"): same opening clause, same closing fact. "Save failed, input kept" checked and not reused: the user's input is not kept (see below), so "Your changes are still here" would be false, and its "Try again" cannot help. "Error, save failed" checked and not reused: its storage-full cause and backup step do not fit
- **Limit:** One line. 14 words, the same length as C3
- **Presentation:** `error` toast. No emoji
- **Text:**
  > Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.
- **Placeholders:** None
- **When each line shows (D18):** the main line shows whenever the guard recorded a failed read of the saved budget data when the action ran, whether or not the action got as far as saving. The fallback line shows only when the saved budget data could be read but a save by the template menu, **+ Add Item** or deleting a line item was refused because browser storage is full.
- **Fallback text:**
  > Couldn't save your budget changes. Nothing was changed.
- **Why:** Names the same failure as C3, so a user who saw C3 on open connects the two. "Your changes weren't saved" is the honest answer to the user's real question. From the code (read only, 2026-12-11), the edits are not kept anywhere: every field edit in this state was already refused by the guard, and **Save & Close** then closes the budget. "Nothing was changed" is the guard's byte-for-byte promise, worded as in C3. "Changes" rather than "edits" so the line also fits a deletion and a template the system applied. It does not name the button, so one line serves every action. No "try again" and no next step: retrying reads the same unreadable data, and no next step is reliably true today (same reasons as C3).

**Checked for add, delete and template (read only, 2026-12-11): C4 reused unchanged, main line and fallback.** No new line needed. Both sentences hold for all three:

- **Add line item:** `addBudgetItem` reads the unreadable record as empty, builds the item onto a default budget and calls `saveBudgets`, which the guard refuses. The item is not stored and is gone after a reload. "Your changes weren't saved" and "Nothing was changed" are true.
- **Delete line item:** `deleteBudgetItem` reads the record as empty, finds no budget for the production and returns before any save. The item is not removed from storage. Both sentences are true. "Changes" fits a deletion.
- **Template menu:** each template calls `updateDepartmentBudget` once per unlocked department; the guard refuses each save. Nothing is stored. Both sentences are true. The template path does not reload the budget, so no sync message can follow it.
- **Fallback:** true for all three when the saved budget data could be read and the save was refused because browser storage is full, since add, delete and each template department save go through `saveBudgets`.

Per D18 (Business Rule 17), the main line is triggered by the guard's recorded failed read, not by `saveBudgets()` returning false. Under the guard, delete returns before it ever calls `saveBudgets()`, so a check on the save result alone would miss it and leave "Budget item deleted" showing. The same rule applies to **+ Add Item**, the template menu and **Save & Close**.

After C4 on **+ Add Item**, deleting a line item or the template menu, the Production Budget refreshes its figures from the stored budget data (Business Rule 18), so no unsaved item or allocation stays on screen next to "Nothing was changed."

While the saved budget data cannot be read, the Departments and Revenue tabs keep rendering after a total is entered (Business Rule 19), so the template menu, **+ Add Item** and delete stay reachable and can show C4.

⚠️ Assumption (this ticket would otherwise ship a false result): both screens that open the Production Budget pass an `onSave` that shows its own success toast. `ProductionsView.jsx` line 432 shows "✅ Budget saved" and `ProductionBudgetsFinancialView.jsx` line 174 shows "✅ Budget updated". If **Save & Close** shows C4 and still calls `onSave`, the user sees an error and a success message for the same click. The brief must make sure no success toast from either parent shows when the save was refused (for example, close through `onClose` instead of `onSave` in that case). C4 reads correctly whether the budget closes or stays open.

`saveBudgets()` also returns false when browser storage is full, and then "Couldn't read" would be false. That is why the storage-full case uses the fallback line only (D18). Noted for "Unreadable budget data may be overwritten with a blank budget": the storage-full case on **Save & Close** still shows "Budget saved" today.

⚠️ Assumption: **Save & Close** writes nothing itself; field edits save as they are made. C4 on **Save & Close** therefore depends on the guard's recorded failed read, not on a write in the click handler. How the screen learns this is a build detail for the brief.

⚠️ Assumption (for "Unreadable budget data may be overwritten with a blank budget"): if the saved budget data became unreadable partway through a session (for example, changed in another tab), edits made before that point were saved, and "your changes weren't saved" slightly overstates. Rare; accepted for this ticket.

With a total budget of $0, the template menu keeps today's "Set a total budget first" warning and saves nothing; C4 does not replace it (Business Rule 17). While the saved budget data cannot be read, the total shows the $0 default, so C4 on the template menu appears only after the user types a total first. No copy change needed.

## Proposed snippets
- **Name:** Error, save refused, saved data unreadable
- **Use Case:** A save is refused because the saved record it would update cannot be read; say the user's changes were not saved and nothing was changed. No retry
- **Text:**
  > Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.

- **Name:** Error, stored data unreadable
- **Use Case:** An action can't read stored data and wrote nothing; say what failed and that existing figures are untouched. No retry
- **Text:**
  > Couldn't read this production's scenes, so no costs were synced. Budget figures are unchanged.

- **Name:** Error, saved data unreadable, nothing written
- **Use Case:** An action can't read a saved record it would update and wrote nothing; name the record, say the action did not run, and say nothing changed. No retry
- **Text:**
  > Couldn't read the saved budget data, so no costs were synced. Nothing was changed.

- **Name:** Confirmation, sync with count
- **Use Case:** An action pulls data from scenes and something was found; state the count, singular and plural
- **Text:**
  > Synced costs from {count} scenes.
  > Synced costs from 1 scene.

- **Name:** Info, nothing found to sync
- **Use Case:** An action that pulls from scene data finds nothing; say what's missing, where to add it, and to rerun the action. Shown as info, never as success
- **Text:**
  > No scene costs found. Add costs in a department, such as Props or Lighting, then sync again.

## Proposed glossary entries
```
Term or Concept: Where item costs are entered
Preferred: "in a department" (Props, Lighting, Sound, Wardrobe, Set)
Avoid: "in Scene Builder" when talking about costs
Context: Scene Builder has no cost fields. Costs are entered per scene in the department views and pulled into the Production Budget.
```
