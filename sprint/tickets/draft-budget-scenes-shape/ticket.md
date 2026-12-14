Requirements current as of 2026-12-11. Reflects all decisions through 2026-12-11.

# Budget cost totals empty when scenes live under acts

**Type:** Bug
**Lane:** Bug
**Severity:** High

## Summary

The Production Budget never picks up item costs entered in department tools (Lighting, Sound, Wardrobe, Props, Set) for any production built in Scene Builder. Scene Builder saves scenes inside acts, but the budget's cost sync only looks for scenes stored the older, flat way. For those productions the sync finds nothing, the department "Spent" figures stay at $0 (or show only manually entered line items), and the **Sync Costs** button still reports success. The false success message is part of this bug.

Because the fix makes the sync save budget figures for every Scene Builder production, this ticket also guards the saved budget data: if it cannot be read, nothing in the app may overwrite it, and the sync says so instead of failing silently. When the guard refuses a save, **Save & Close**, the **⚡ Auto Allocate ▾** template menu, **+ Add Item** and deleting a line item say so too, instead of reporting success, and the screen then shows only what is actually stored. The budget screen must also stay usable in that state and must never show one production's figures on another.

Affects every role that can open the Production Budget: super admin, venue manager, admin, client admin, board member and accounting manager. Indirectly affects department heads who see their department's spent figure in their department view, and anyone reading the Financial production budgets list or the budget dashboard widget.

## Steps to Reproduce

1. Sign in with a role that sees the **Budget** button on production cards (for example Admin).
2. Create a new production, open it in Scene Builder, and add one act with one scene.
3. Open the Props department for that production and add a prop to that scene with a cost of $25.00.
4. Open the Lighting department and add a fixture to the same scene with a cost of $14.50.
5. Go back to Productions and click **Budget** on that production's card.
6. Look at the **Spent** figure in the header, then open the **Departments** tab and look at Props and Lighting.
7. On the **Overview** tab, click **Sync Costs**.
8. Look at the message that appears and at the Spent figures again.

## Expected Behavior

- Opening the Production Budget shows Spent of $39.50 in the header, Props spent $25.00 and Lighting spent $14.50 on the Departments tab.
- Clicking **Sync Costs** keeps those figures (or updates them if scene costs changed since the budget was opened) and shows a success message saying how many scenes had costs. In this example:

> Synced costs from 1 scene.

## Actual Behavior

- Header Spent shows $0. Props and Lighting spent show $0 on the Departments tab.
- Clicking **Sync Costs** shows this success message and the figures stay at $0:

> ✅ Synced costs from scene data

## Business Rules

1. When the Production Budget syncs costs from scene data (on opening the budget and on clicking **Sync Costs**), it reads the production's scenes as follows: it reads every scene inside the production's acts (the current Scene Builder shape). If the production has no scenes inside acts, it falls back to the older flat scene list, so older productions keep their totals.
2. Each scene's costs are counted exactly once. If a production has scenes both inside acts and in the flat list, only the scenes inside acts are read; the flat list is ignored.
3. The cost sources that count toward each department stay exactly as they are today (Lighting: fixtures, gels, cues; Sound: cues, music, equipment; Wardrobe: costumes, items; Props: items; Set: pieces, elements). This ticket changes which scenes are read, not which costs count.
4. How synced scene costs combine with manually entered budget line items stays as it is today: a department with line items shows line item actual costs plus scene costs; a department with no line items shows scene costs only.
5. Totals are accurate to the cent.
6. Productions with no scenes in either place keep today's figure behavior: the sync leaves the budget's own figures as they are (never another production's, Business Rule 20).
7. The sync never changes the production or its scenes. It only updates the budget's figures.
8. ⚠️ Assumption: when the sync runs is unchanged (on opening the Production Budget and on clicking **Sync Costs**). Other surfaces that show spent figures (department views, Financial production budgets list, budget dashboard widget) show corrected numbers once the budget has been synced for that production, as they do today.
9. When the sync completes, the message shown after clicking **Sync Costs** reports what the sync found. It never claims success when no costs were found.
   - A "scene with costs" is a scene that has at least one counted cost (Business Rule 3) above $0.00. Example: a production with 6 scenes, 2 of which have costs, reports 2.
   - Two or more scenes with costs: a success message with the count (C1a).
   - Exactly one scene with costs: a success message in the singular (C1b).
   - No scene with costs, including a production with no scenes at all: an informational message (the info message type), not a success message, not a warning and not an error (C1c). It must not use the success check mark icon or green success styling.
   - If the count cannot be worked out, the success message uses the C1a fallback wording.
   - The message text carries no emoji. The message's own icon shows its type, so the current "✅" in the text is removed.
10. The automatic sync when the Production Budget opens stays silent when it succeeds or finds nothing, as today. When it cannot read data, it shows the same error message that **Sync Costs** would show (C2 under Business Rule 11, C3 under Business Rule 14).
    - Only the sync that runs when the Production Budget first opens counts as "on open". No later refresh of the budget screen shows a sync message (C1a, C1b, C1c, C2 or C3). That includes the refresh after adding or deleting a line item, the refresh after applying a template, and the refresh after a refused save (Business Rule 18). Only two moments may show a sync message: the sync on open and a click on **Sync Costs**.
11. If the sync cannot read the production's data (the stored production data is unreadable or corrupted), it writes nothing to the budget, leaves the budget's figures as they were, and shows the C2 error message (error type). No success or informational message is shown. This applies after clicking **Sync Costs** and on the automatic sync when the budget opens.
    - ⚠️ Assumption: a production that cannot be found at all (for example, deleted in another tab) keeps today's behavior: figures are left as they are and no message is shown.
12. Read before write: the sync reads both the production's data and the saved budget data before it writes anything. It saves budget figures only after both reads succeed. If either read fails, nothing is written. C2's promise that budget figures are unchanged depends on this order.
13. Saved budget data guard: the saved budget data holds every production's budget in one record. If that record cannot be read or parsed, no part of the app may write to it until it can be read again. Every write attempt is refused and the stored value stays byte-for-byte as it was. This covers the sync, the default budget that is saved when the budget opens, adding, editing and deleting line items, editing department budgets, the total budget and revenue, the Auto Allocate template menu, and any other feature that saves budget data.
    - ⚠️ Assumption: no saved budget data at all (first use, nothing stored yet) is not a failure. Budgets are created and saved as today.
    - ⚠️ Assumption: saved budget data that can be parsed but is not a set of budgets (for example, a list or a plain number) counts as unreadable and triggers the guard.
    - ⚠️ Assumption: the guard lifts once a later read of the saved budget data succeeds, for example after the data is restored and the page is reloaded.
    - ⚠️ Assumption: a refused edit made field by field (total budget, a department's dollar amount or slider, revenue fields, or editing an existing line item) shows no new message in this ticket. The clear message for those belongs to the related ticket "Unreadable budget data may be overwritten with a blank budget". In this ticket, the warnings are C3 on opening the budget and C4 on the four actions in Business Rule 17.
14. If the sync cannot read or parse the saved budget data, it writes nothing and shows the C3 error message (error type), after clicking **Sync Costs** and on the automatic sync when the budget opens. No success or informational message is shown.
15. If both reads fail, only C3 is shown. Each sync shows at most one message. C3 does not say "Budget figures are unchanged", because while the saved budget data cannot be read, the figures on screen may not be the user's saved figures.
16. The message after a sync comes from that sync's own result: which read failed, or how many scenes had costs. The screen does not work the message out from a separate read of the stored data. How the result reaches the screen is a build detail.
17. Refused saves show C4 instead of success. These four actions show the C4 error message (error type) instead of their success messages when their save is refused:
    - **Save & Close**: C4 instead of "Budget saved". **Save & Close** does not save anything itself (edits save as they are made), so the refusal it reports is the guard in Business Rule 13.
    - The **⚡ Auto Allocate ▾** template menu on the Departments tab, for every template (Evenly, Play, Musical, Tech-Heavy, Marketing-Heavy, and any added later): C4 instead of `Applied "{template}" template`.
    - **+ Add Item** on the Departments tab: C4 instead of "Budget item added".
    - Deleting a line item, after confirming the "Delete this budget item?" prompt: C4 instead of "Budget item deleted". Cancelling the prompt shows no message, as today.
    - What shows C4's main line is that the saved budget data could not be read when the action ran, not whether the action got as far as saving. While the guard is active, deleting a line item stops before it tries to save, and it must still show C4, not "Budget item deleted". The same rule applies to **+ Add Item**, the template menu and **Save & Close**.
    - When the saved budget data can be read but a save by the template menu, **+ Add Item** or deleting a line item is refused because browser storage is full, that action shows C4's fallback line instead of its success message. The main line ("Couldn't read") would be false in that case.
    - The template menu with a total budget of $0 keeps today's "Set a total budget first" warning and saves nothing. C4 does not replace it.
    - ⚠️ Assumption: after showing C4, **Save & Close** still closes the Production Budget, the same as **Close**. C4 reads correctly whether the budget closes or stays open.
    - ⚠️ Assumption: apart from the message and the refresh in Business Rule 18, add and delete behave as today (for example, the add form closes after saving is attempted).
    - When nothing is refused, all four actions behave and message exactly as today.
18. After a refused save, no success message shows from anywhere, and the screen shows only what is stored.
    - Neither screen that opens the Production Budget (Productions, and the Financial production budgets list) may show its own success message ("Budget saved" or "Budget updated") alongside C4.
    - Each click shows one message: C4. The template menu shows one C4 per click even though it saves several departments.
    - After C4 on **+ Add Item**, deleting a line item or the template menu, the Production Budget refreshes its figures from the stored budget data. No unsaved line item or allocation stays visible. **Save & Close** closes the budget instead (Business Rule 17).
    - This refresh shows no sync message (Business Rule 10) and no other message.
19. While the saved budget data cannot be read, entering a total budget never leaves the Departments or Revenue tab blank or broken. Both tabs keep rendering and stay usable, so **+ Add Item**, deleting a line item and the **⚡ Auto Allocate ▾** template menu can still be reached (and show C4 under Business Rule 17).
20. A production's budget never shows another production's Spent figures or line items, on screen or in what is saved. This includes:
    - a production with no scenes opened next in the same session: it shows its own figures ($0.00 spent for a new budget, or its own saved figures);
    - any production opened after a refused **+ Add Item** or template on another production.

## Approved Copy

**C1a: Sync Costs, costs found (two or more scenes).** Success message.

> Synced costs from {count} scenes.

`{count}` is the number of scenes with costs (Business Rule 9). Fallback if the count cannot be worked out:

> Synced scene costs.

**C1b: Sync Costs, costs found (one scene).** Success message.

> Synced costs from 1 scene.

**C1c: Sync Costs, nothing found.** Informational message (not success, not error).

> No scene costs found. Add costs in a department, such as Props or Lighting, then sync again.

C1c points users to a department rather than Scene Builder because Scene Builder has no cost fields; costs are entered in the department views.

**C2: Sync, production data can't be read.** Error message. Shown after clicking **Sync Costs** and on the automatic sync when the budget opens (Business Rules 10 and 11).

> Couldn't read this production's scenes, so no costs were synced. Budget figures are unchanged.

No retry suggestion: retrying cannot fix unreadable stored data.

**C3: Sync, saved budget data can't be read.** Error message. Shown after clicking **Sync Costs** and on the automatic sync when the budget opens (Business Rules 10 and 14). Takes priority over C2 when both reads fail (Business Rule 15).

> Couldn't read the saved budget data, so no costs were synced. Nothing was changed.

"Nothing was changed" holds because of the guard in Business Rule 13. No retry suggestion and no next step: retrying reads the same unreadable data.

**C4: Budget save refused.** Error message. No emoji. Shown instead of these success messages when the save is refused (Business Rules 17 and 18):

- **Save & Close**: "Budget saved" (and the parent screens' "Budget saved" or "Budget updated")
- **⚡ Auto Allocate ▾** template menu, any template: `Applied "{template}" template`, one C4 per click
- **+ Add Item**: "Budget item added"
- Deleting a line item after confirming: "Budget item deleted"

> Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.

Fallback, used when the saved budget data could be read but a save was refused because browser storage is full (Business Rule 17):

> Couldn't save your budget changes. Nothing was changed.

C4 opens like C3 so a user who saw C3 on open connects the two. It does not name the button, so one line serves every action. "Changes" covers a deletion and a template the system applied. No retry suggestion and no next step, for the same reasons as C3.

## Acceptance Criteria

Figures in these checks are judged to the cent. Showing $39.50 as "$39.5" is today's formatting, covered by "Money displays without two decimal places", and is not a failure here. A wrong cent is.

Cost sync and Sync Costs messages:

- [ ] Following the Steps to Reproduce, opening the Production Budget shows header Spent $39.50, Props spent $25.00 and Lighting spent $14.50, with no need to click **Sync Costs**.
- [ ] Opening the Production Budget for a production whose sync succeeds or finds nothing shows no sync message.
- [ ] Following the Steps to Reproduce, clicking **Sync Costs** shows a success message reading exactly "Synced costs from 1 scene." with no emoji in the text.
- [ ] After changing the prop's cost to $30.00 in the Props department and clicking **Sync Costs**, Props spent shows $30.00 and header Spent shows $44.50.
- [ ] A production with two acts, each holding scenes with costs in Sound, Wardrobe and Set, shows each department's spent as the exact sum of the costs across all scenes in both acts.
- [ ] A production with 6 scenes across its acts, 3 of which have at least one cost above $0.00, shows "Synced costs from 3 scenes." after clicking **Sync Costs**.
- [ ] A production with scenes whose costs are all $0.00 or empty shows "No scene costs found. Add costs in a department, such as Props or Lighting, then sync again." as an informational message, with no success check mark icon and no green success styling.
- [ ] A production with no acts and no scenes opens the Production Budget without errors, its figures match what they were before opening it, and clicking **Sync Costs** shows the C1c informational message.
- [ ] A department with a manual line item (actual cost $100.00) plus $25.00 of scene costs shows spent $125.00 after **Sync Costs**.
- [ ] A production saved in the older flat scene shape with no acts (sample data) still shows its scene costs as spent, same as before the fix, and **Sync Costs** reports the number of flat-list scenes with costs.
- [ ] A production with $20.00 of costs in scenes inside acts and $50.00 of costs in its flat scene list shows $20.00 spent for that department; the flat-list $50.00 is not counted.
- [ ] A production whose acts contain no scenes, but which has a flat scene list with costs, shows the flat-list costs as spent.
- [ ] Costs with cents (for example $0.10 + $0.20) total exactly ($0.30), with no rounding drift in the displayed figures.
- [ ] After syncing, the Props department view's budget panel shows the same Props spent figure as the Production Budget.
- [ ] Opening the budget or clicking **Sync Costs** does not change any scene data: Scene Builder and the department views show the same items and costs before and after.

Figures never cross between productions (sample data only):

- [ ] In a fresh session, open the Steps to Reproduce production's budget (Spent $39.50), close it, then without reloading open the budget of a production with no scenes and no saved budget. It shows $0.00 spent in the header and on the Departments tab, and its saved budget shows $0.00 spent. No $14.50, $25.00 or $39.50 appears anywhere on it.
- [ ] With the saved budget data unreadable (setup below), a refused **+ Add Item** and a refused template on one production, followed by opening another production's budget without reloading, shows none of the first production's line items or allocations on the second.

Unreadable saved budget data (sample data only). Setup: in the browser's storage, replace the value of `showsuite_production_budgets` with text that cannot be parsed (for example `{broken`) and copy the exact stored value for comparison.

- [ ] Opening the Production Budget shows the C3 error message, "Couldn't read the saved budget data, so no costs were synced. Nothing was changed.", as an error message. The stored value is byte-for-byte unchanged afterwards.
- [ ] Clicking **Sync Costs** shows the C3 error message and no success or informational message. The stored value is byte-for-byte unchanged afterwards.
- [ ] Editing a line item and editing a department budget each leave the stored value byte-for-byte unchanged.
- [ ] Typing 1000 in the total budget and moving away from the field leaves the stored value byte-for-byte unchanged. The Departments tab and the Revenue tab each then render with no blank or white screen, and **+ Add Item** and the **⚡ Auto Allocate ▾** menu can be reached and used with a mouse and with the keyboard alone.
- [ ] Repeating the setup with a stored value that parses but is not a set of budgets (for example `[]` or `42`) gives the same results as above.
- [ ] After restoring the original valid value and reloading, opening the budget shows no error, and adding a line item saves normally (it is still there after a reload).
- [ ] With no saved budget data at all (the key removed), opening the Production Budget creates and saves the budget as today, with no error message.

Refused saves show C4 (same setup: unparseable `showsuite_production_budgets`, exact value copied). After every check, the stored value is byte-for-byte unchanged, exactly one message appeared for the click, and no sync message (C1a to C3) appeared.

- [ ] **Save & Close** shows C4, "Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.", as an error message. No "Budget saved" or "Budget updated" appears. The Production Budget closes. Checked from both entry points: the **Budget** button on a production card in Productions, and the Financial production budgets list.
- [ ] After typing a total of 1000, choosing "Evenly" from the **⚡ Auto Allocate ▾** menu shows C4 once as an error message, not `Applied "Evenly" template`. The Departments tab then shows the stored allocations (the defaults), not the even split. Repeated with "Musical": same result.
- [ ] With the total at $0, choosing any template shows today's "Set a total budget first" warning and no C4.
- [ ] **+ Add Item** on Props (description "QA guard item", actual cost $10.00) shows C4 once as an error message, not "Budget item added". The item does not appear on the Departments tab afterwards, and is not there after a reload.
- [ ] Open a budget with valid data that has a line item, then make the saved budget data unparseable without closing the budget. Deleting that line item and confirming the prompt shows C4 once as an error message, not "Budget item deleted". After restoring the original value and reloading, the item is still there.
- [ ] Cancelling the "Delete this budget item?" prompt shows no message.
- [ ] Repeating the Save & Close, template and add checks with a stored value that parses but is not a set of budgets (for example `[]`) gives the same results.
- [ ] With valid saved budget data and browser storage full (throwaway browser profile), **+ Add Item** and choosing a template each show C4's fallback line, "Couldn't save your budget changes. Nothing was changed.", as an error message, with no success message, and the screen then shows the figures that were stored before the click.
- [ ] With valid budget data, **Save & Close**, the template menu, **+ Add Item** and deleting a line item show the same success messages as before this ticket, and no sync message follows any of them.

Unreadable production data (sample data only):

- [ ] With the Production Budget open, replace the value of `showsuite_productions` with text that cannot be parsed and click **Sync Costs**. The C2 error message, "Couldn't read this production's scenes, so no costs were synced. Budget figures are unchanged.", shows as an error message, with no success or informational message. The value of `showsuite_production_budgets` is byte-for-byte unchanged and the figures on screen do not change.
- [ ] When the automatic sync on opening the Production Budget cannot read the production's data, C2 shows on open. (The QA plan defines a setup that reaches the budget screen in this state.)
- [ ] With both stored values unparseable, clicking **Sync Costs** shows only the C3 error message (one message), and both stored values are byte-for-byte unchanged.

## Impact Checks

- **Notifications and communications:** In-app messages on the Production Budget change. After clicking **Sync Costs**, the message now has three result versions: success with a scene count (plural), success for one scene, and an informational nothing-found message. Two new error messages are added: C2 (production data can't be read) and C3 (saved budget data can't be read). The automatic sync on opening the budget stays silent on success and nothing found, and now shows C2 or C3 when it cannot read data; later refreshes of the budget screen stay silent. When saving is refused, **Save & Close**, the **⚡ Auto Allocate ▾** template menu, **+ Add Item** and deleting a line item show the new C4 error (main line or fallback line) instead of "Budget saved", `Applied "{template}" template`, "Budget item added" or "Budget item deleted", and the Productions and Financial production budgets screens no longer show their "Budget saved" or "Budget updated" in that case. Success messages when nothing is refused are unchanged. No email, SMS, push or scheduled sends are affected.
- **Permissions:** No impact identified. Who can open the Production Budget and see **Sync Costs**, **Save & Close**, the template menu, **+ Add Item** and delete is unchanged. Roles that cannot see **Sync Costs** can still see C2 or C3 on opening the budget, because the automatic sync runs for every role that can open it. C4 on **Save & Close** and the template menu can only be reached by roles that can edit the budget, because only those roles see those controls today. **+ Add Item** and delete are not limited to roles that can edit the budget today, so any role that can open the Production Budget can reach C4 through adding or deleting a line item. This ticket does not change who can add or delete.
- **Data and reporting:** The stored per-department spent figures in the production budget change for affected productions the next time their budget is opened or synced. Any spent value saved under the current behavior will be replaced by the corrected total. For a production that holds scenes in both places, the figures now reflect only the scenes inside acts (Business Rule 2), which can lower a figure previously synced from the flat list. No production's saved figures may pick up another production's spent figures or line items (Business Rule 20). Downstream readers of those figures will show the corrected numbers: the department views' budget panels (Lighting, Sound, Wardrobe, Props, Set), the Financial production budgets list, the budget dashboard widget, and over-budget flags on the Production Budget. While the saved budget data cannot be read, no feature anywhere in the app can save budget changes for any production (Business Rule 13); edits made in that state are not kept, and after a refused add, delete or template the screen shows only what is stored (Business Rule 18). No production or scene data changes. No change to the shape of any stored data.
- **Integrations:** No impact identified.

## Evidence

Confirmed by reading the code on 2026-12-10 and 2026-12-11 (read only):

- ✅ Scene Builder saves scenes inside acts only. Adding, editing, duplicating and deleting scenes all write the act list.
- ✅ The budget cost sync looks only at the flat scene list. When that list is missing or empty, it stops and leaves the budget's figures as they were, so productions built in Scene Builder never get scene costs.
- ✅ The sync runs every time the Production Budget opens and again on **Sync Costs**. The **Sync Costs** success message appears whatever the sync found.
- ✅ Department views (Lighting, Sound, Wardrobe, Props, Set), the Financial production budgets list and the budget dashboard widget all show the stored spent figures, so they inherit the wrong numbers.
- ✅ Scene Builder has no cost fields; item costs are entered in the department views (basis for the C1c wording).
- ✅ In the sync today, reading the production comes before any budget write.
- ✅ **Save & Close** saves nothing itself: it reports success and hands back to the screen that opened the budget. Both of those screens (Productions, and the Financial production budgets list) then show their own success message, "✅ Budget saved" and "✅ Budget updated", so today a single click can show two success messages.
- ✅ The only Auto Allocate a user can click is the **⚡ Auto Allocate ▾** menu on the Departments tab. Each template saves each unlocked department in turn, then shows `Applied "{template}" template` whatever the saves did. With a total of $0 it shows "Set a total budget first" and saves nothing. A separate even-split function that shows "Budget split evenly" exists but no button calls it; it is left unchanged.
- ✅ **+ Add Item** shows "✅ Budget item added" and deleting (after the "Delete this budget item?" prompt) shows "✅ Budget item deleted", whatever happened to the save. While the saved budget data cannot be read, delete stops before it tries to save (copywriter's reading), which is why Business Rule 17 ties C4 to the failed read rather than to the save.
- ✅ The budget store's save already reports failure when browser storage is full, which is why C4 has a fallback line.
- ⚠️ Unverified (QA plan reading): while the guard is active, entering a total budget may leave the budget with no departments, and the Departments tab may then fail to render. Business Rule 19 forbids this outcome.
- ⚠️ Unverified (QA plan reading): a new budget is built from a shared default and the sync writes spent figures into it, so a production opened next in the same session may inherit the previous production's figures; refused adds and templates may do the same. Business Rule 20 forbids this outcome.
- ⚠️ Unverified in the browser: when the saved budget data cannot be read, the budget reads it as empty, and a later save would replace every production's saved budget. Business Rule 13 guards against this. Browser verification is the related ticket's job.

## Edge Cases and Notes

- Productions created before scenes moved inside acts may still hold a flat scene list. They keep working through the fallback (Business Rule 1).
- A production with acts that hold no scenes falls back to the flat list (Business Rule 1).
- A department figure that was previously synced from a flat scene list and whose production has since gained scenes inside acts will change on next sync. That is the intended correction.
- The Department Dashboard already reads scenes inside acts. No bug found there; the data contract's list of flat-list readers is out of date on this point.
- While the saved budget data cannot be read, the figures on screen are defaults (such as $0) rather than the user's saved figures, and the "Last updated" footer shows when those defaults were built, not a real save time. Decided 2026-12-11: this ticket adds no persistent on-screen notice and leaves the "Last updated" time as is; both belong to "Unreadable budget data may be overwritten with a blank budget". Here, C3 on open and C4 on a refused save are the signals.
- The template menu can only reach C4 after the user types a total, because the default total is $0 and the menu then shows "Set a total budget first". Business Rule 19 keeps the menu reachable after a total is typed. After a refused template, the refresh in Business Rule 18 returns the total to the stored default.
- ⚠️ Assumption: between adding a line item and the next sync, a department's spent shows line items only, without scene costs. That is today's behavior and unchanged here.

## Out of Scope and Related

Scope frozen 2026-12-11. Further findings are recorded as ⚠️ Assumptions on the related follow-up ticket, not as new decisions, unless this ticket would ship a false or harmful result.

Decided 2026-12-11: this ticket covers the Production Budget cost sync, its messages, the saved budget data guard, replacing the false success messages on **Save & Close**, the Auto Allocate template menu, **+ Add Item** and deleting a line item when saving is refused, showing only stored figures after a refused save, keeping the tabs usable in that state, and keeping figures from crossing between productions. These are separate tickets:

- Board Dashboard over-budget colour reads only the flat scene list (Bug): the over-budget colour on each production's budget figure in the Active Productions list adds up only Props and Wardrobe item costs from the flat scene list, and compares against a different budget number than the Production Budget does.
- Set Design view fills empty set data only on the flat scene list (Bug): on opening, it fills in empty set data on scenes, but only for the flat scene list. It is a data write, not a cost total.
- Toast messages signal type by colour alone and are not announced (Accessibility & Polish): no changes to the shared toast message component in this ticket. The C1 to C4 wording states the outcome on its own, so the messages stay clear whichever toast renders. The build confirms which toast actually renders on the Production Budget and records it in the build notes. Accepted for this ticket and moved to that ticket (2026-12-11): the fallback success toast's 3.30:1 contrast and its 3-second timeout, the warning toast's 3.18:1 contrast, emoji in other budget messages, the 🔄 being read as part of the **Sync Costs** button's name, and error toasts staying until dismissed and being announced right away. That ticket also covers a visible icon or text label per message type and announcing messages to assistive technology.
- Money displays without two decimal places (Maintenance, proposed; lane to be confirmed by the lane owner): show currency with two decimals everywhere. The Production Budget header, Departments cards and Financial list show "$39.5" where the department panels show "$39.50". This ticket does not change money formatting.
- Unreadable budget data may be overwritten with a blank budget (Bug), rescoped 2026-12-11: the guard itself is in this ticket (Business Rule 13), and so are the C4 messages on **Save & Close**, the template menu, **+ Add Item** and deleting a line item, and the refresh after a refused save (Business Rules 17 and 18). That ticket covers verifying the wipe path in the browser, a clear message when a total budget, department budget, revenue or existing line item edit is blocked, a persistent on-screen notice while the saved budget data cannot be read, and the wrong "Last updated" time in that state. Carried to that ticket as ⚠️ Assumptions:
  - ⚠️ Assumption: a save refused because browser storage is full, on an edit made before **Save & Close**, is not detected by **Save & Close**, which still shows its success message in that case.
  - ⚠️ Assumption: if the saved budget data becomes unreadable partway through a session (for example, changed in another tab), edits made before that point were saved, so C4's "your changes weren't saved" slightly overstates. Rare; accepted for this ticket.
  - ⚠️ Assumption: in that same mid-session case, after a refused delete the refresh in Business Rule 18 shows the defaults that can be read, so the line item disappears from view although it is still stored. C4 states nothing was changed and the item returns once the data is restored. Rare; accepted for this ticket.
  - ⚠️ Assumption: allocating a donation to a production while the guard is active saves the allocation on the donation but not the budget's donation revenue, so the two disagree once the budget data is restored.
  - ⚠️ Assumption: while the guard is active, the Props, Lighting and Set Design budget panels, the Financial production budgets list and the budget dashboard widget show $0 defaults.
- Data Management full backup calls an undefined productions method (Bug): from reading the code, the Settings full backup reads productions through a method that does not exist, so it would fail rather than export.

## Open Items

⚠️ Assumption: Business Rule 8 default (sync timing unchanged).
⚠️ Assumption: Business Rule 11 default (a production that cannot be found keeps today's behavior, no message).
⚠️ Assumption: Business Rule 13 defaults (no stored budget data is not a failure; parseable data of the wrong kind counts as unreadable; the guard lifts once a later read succeeds; a refused field-by-field edit shows no new message in this ticket).
⚠️ Assumption: Business Rule 17 defaults (**Save & Close** still closes the budget after C4; add and delete otherwise behave as today).
⚠️ Assumption: Edge Cases default (spent shows line items only between an add and the next sync, as today).
❓ Gap: Whether any real user data still holds productions with a flat scene list, or with both shapes. Non-blocking; the rules cover all cases.
❓ Gap: When this stopped working (regression date unknown). Non-blocking.

## Revision Log

2026-12-11 | Business Rule 10, Impact Checks (Permissions) | Correction of fact, no decision: **+ Add Item** and delete are not limited to roles that can edit the budget today, so any role that can open the budget can reach C4 through them; permissions unchanged. Business Rule 10 clarified (D13, D19) that only the sync on open and **Sync Costs** may show a sync message, naming the refresh after a template | Decided by no one: correction of fact from ux-ui code reading
2026-12-11 | Summary, Business Rules 6, 10, 13, 17 to 20, Approved Copy, Acceptance Criteria, Impact Checks, Evidence, Edge Cases, Out of Scope and Related, Open Items | Auto Allocate is the visible template menu, showing one C4 instead of its success message, and the unused even-split function is dropped from the rules (D15); tabs stay usable after entering a total under the guard and figures never cross between productions (D16); Add Item and delete show C4 instead of success (D17), triggered by the failed read rather than the save result, with the fallback line for storage-full refusals (D18); after a refused save the screen silently shows only stored figures, removing the item-stays-visible assumption (D19); C4 "Where" folded; "Money displays without two decimal places" added as related; add and delete removed from the budget-wipe ticket | Decided by Jeremy, Product Owner
2026-12-11 | Summary, Business Rules 10, 13, 16 to 18, Approved Copy, Acceptance Criteria, Impact Checks, Evidence, Edge Cases, Out of Scope and Related, Open Items | Refused saves on Save & Close and Auto Allocate show C4 instead of success, with no parent "Budget saved" or "Budget updated" message, and C4's fallback line when the cause can't be told from storage full; persistent notice and "Last updated" time stay in the budget-wipe ticket (D12); only the mount-time sync counts as on open and each sync reports its own outcome (D13); scope frozen (D14); C4 approved | Decided by Jeremy, Product Owner
2026-12-11 | Summary, Business Rules 12 to 15, Approved Copy, Acceptance Criteria, Impact Checks, Evidence, Edge Cases, Out of Scope and Related, Open Items | Saved budget data guard added: if it cannot be read or parsed, every budget write anywhere in the app is refused and the stored value stays byte-for-byte unchanged (D9, D10); read before write order stated; C3 shown on open and Sync Costs, C3 only when both reads fail and it omits "Budget figures are unchanged" (D11); C3 approved; wipe-path ticket rescoped and backup bug added as related | Decided by Jeremy, Product Owner
2026-12-11 | Business Rules 10, 11, Approved Copy, Acceptance Criteria, Impact Checks, Out of Scope and Related, Open Items | Fallback toast contrast and timeout accepted and moved to the toast ticket with the warning contrast, emoji, button name and error toast follow-ups (D6); failed production read shows the C2 error instead of staying silent (D7); C2 and C3 also show on the automatic sync at open while success and nothing found stay silent (D8); C2 approved | Decided by Jeremy, Product Owner
2026-12-11 | Business Rule 9, Approved Copy, Out of Scope and Related, Open Items | C1c wording accepted and its assumption removed (D3); scene count definition, info message type for nothing found, and no emoji confirmed as firm rules (D4); colour-only fallback toast gap closed with no toast changes in this ticket, build to confirm which toast renders, and the toast fix added as a related Accessibility & Polish ticket (D5) | Decided by Jeremy, Product Owner
2026-12-11 | Header, Lane, Severity, Summary, Expected Behavior, Business Rules 1, 2, 9, 10, 11, Approved Copy, Acceptance Criteria, Impact Checks, Evidence, Edge Cases, Out of Scope and Related, Open Items | Lane confirmed Bug (D1); scope limited to Production Budget cost sync with Board Dashboard and Set Design split into separate Bug tickets (D2); Sync Costs message fix brought into scope with approved C1 copy; acts first with flat-list fallback made explicit; severity High confirmed | Decided by Jeremy, Product Owner
