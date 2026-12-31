# Decision Log

Every answered 🚨 DECISION REQUIRED, recorded once so it is never relitigated. The delivery-orchestrator checks this file before assembling any brief. Newest at the bottom.

```
Ticket: [title]
Question: [exact question]
Decision: [what was decided]
Decided by: [name or role]
Date: [date]
```

---

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Confirm the lane for this ticket. (D1)
Decision: Bug.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Should this ticket also fix the other places that read only the flat scene list, or are they separate tickets? (D2)
Decision: This ticket covers the Production Budget cost sync only. The Board Dashboard over-budget colour and the Set Design view flat-list write become two separate Bug tickets, with the Board Dashboard ticket first.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Is changing the Sync Costs success message in scope? (overrides the PM assumption in Business Rule 9 that the wording stays unchanged)
Decision: In scope. A false success message is part of the bug. The Sync Costs message must report what the sync found. Copy is in progress with the copywriter.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Which scene list does the cost sync read when a production may hold scenes inside acts, in the older flat list, or both? (makes Business Rule 2 explicit)
Decision: Read scenes under production.acts[].scenes[]. If a production has no scenes there, fall back to the flat production.scenes[] list so older productions keep their totals.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Confirm the severity for this ticket.
Decision: High.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Accept the copywriter's wording for the Sync Costs messages, including the nothing-found message? (D3)
Decision: Accepted as written, including "Add costs in a department, such as Props or Lighting" in place of "Add costs in Scene Builder" (Scene Builder has no cost fields).
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Accept the three copy assumptions: what {count} counts, which toast type the nothing-found message uses, and whether the message text carries an emoji? (D4)
Decision: All three accepted. {count} is the number of scenes with at least one cost above $0.00. The nothing-found message uses the info toast. No emoji in the message text.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: The fallback window.showToast signals type by colour alone and is not announced. Should this ticket change the shared toast? (D5)
Decision: No toast changes in this ticket. The build confirms which toast actually runs and notes it in build-notes.md. The toast fix is split to a new Accessibility & Polish ticket, "Toast messages signal type by colour alone and are not announced": a visible icon or text label per type, plus a role="status" live region.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Accept the fallback toast's 3.30:1 success contrast and 3-second timeout for this ticket, or fix them here? (D6)
Decision: Accepted for this ticket. Both move to "Toast messages signal type by colour alone and are not announced", along with three UX follow-ups: the warning toast's 3.18:1 contrast, emoji in other budget messages, and the refresh emoji being read as part of the Sync Costs button's accessible name.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: When the sync fails because production data can't be read, should it stay silent or show an error message? (D7, overrides the assumption in Business Rule 11)
Decision: Show an error message instead of staying silent, matching design principle 5 (errors are visible, recoverable and never silent). Copy goes to the copywriter; the message must not suggest retrying where retrying can't help.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Cross-ticket (not tied to one ticket)
Question: How should agents treat production build drift (index.production.html behind index.html)?
Decision: Backlog Candidate. index.production.html is not deployed; GitHub Pages serves index.html. Agents must not flag production build drift as a risk on future tickets unless the hosting changes.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Should the C2 error (production scenes unreadable) also show when the automatic sync on opening the Production Budget fails? (D8, changes Business Rule 10 for failures only)
Decision: Yes. A failed automatic sync on opening the Production Budget shows the C2 error. Successful and nothing-found syncs on open stay silent.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: This fix makes the sync reach its budget write path for every Scene Builder production, raising the existing risk of overwriting unreadable budget data. Guard it in this ticket? (D9, new scope)
Decision: Yes, guard added in this ticket. If showsuite_production_budgets cannot be read or parsed, write nothing and show an error (copy C3, with the copywriter). The brief must state the read-before-write order.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Cross-ticket (not tied to one ticket)
Question: Which issues found during "Budget cost totals empty when scenes live under acts" become separate tickets?
Decision: Two new Bug tickets. "Unreadable budget data may be overwritten with a blank budget": verify the wipe path in the browser and check other writers to showsuite_production_budgets. "Data Management full backup calls an undefined productions method".
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Cross-ticket (not tied to one ticket)
Question: What is the priority order after "Budget cost totals empty when scenes live under acts"?
Decision: (1) "Data Management full backup calls an undefined productions method", (2) the Board Dashboard over-budget colour ticket, (3) "Toast messages signal type by colour alone and are not announced", (4) the Set Design view flat scene list ticket.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Toast messages signal type by colour alone and are not announced
Question: Does the toast accessibility scope cover how long error toasts stay and how they are announced?
Decision: Added to scope. Error toasts stay until dismissed and are announced right away.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Does the D9 guard also block the default budget save when the budget opens (getProductionBudget), and do line item and department edits stay with "Unreadable budget data may be overwritten with a blank budget"? This decides the long or short form of C3. (D10)
Decision: Option C, but done once at the storage layer instead of in each caller. In budgetService.js, loadBudgets() records when a load fails, and while that is set saveBudgets() refuses to write: it returns false and leaves the stored value byte-for-byte untouched. This covers the sync, the save on open, line items, department edits and any writer not yet found. C3 keeps its full line, including "Nothing was changed". This replaces the D9 sync-only guard.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Accept the C3 copy defaults: only C3 shows if both reads fail, and C3 omits "Budget figures are unchanged"? (D11)
Decision: Both defaults accepted. If both the production's scenes and the saved budget data are unreadable, only C3 shows. C3 omits "Budget figures are unchanged".
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Cross-ticket (not tied to one ticket)
Question: What does "Unreadable budget data may be overwritten with a blank budget" cover now that the storage-layer guard ships in "Budget cost totals empty when scenes live under acts" (D10)?
Decision: Rescoped. It now covers verifying the corruption path in the browser and showing a clear message when an edit can't be saved because saving is blocked. The guard itself ships in the parent ticket.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Cross-ticket (not tied to one ticket)
Question: What is the priority order across the open tickets? (supersedes the earlier 2026-12-11 priority order above)
Decision: (1) "Budget cost totals empty when scenes live under acts", (2) "Data Management full backup calls an undefined productions method", (3) "Unreadable budget data may be overwritten with a blank budget", (4) "Board Dashboard over-budget colour reads only the flat scene list", (5) "Toast messages signal type by colour alone and are not announced", (6) "Set Design view fills empty set data only on the flat scene list".
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: When saving is blocked (saveBudgets() returns false), should this ticket show a toast-only error, a persistent on-screen notice, or neither? (D12)
Decision: Neither option as offered. Only the two false success messages come into this ticket: when saveBudgets() returns false, Save & Close and Auto Allocate show an error (copy C4) instead of "Budget saved" or "Budget split evenly". The persistent notice and the wrong "Last updated" time stay in "Unreadable budget data may be overwritten with a blank budget".
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Accept the two ux-ui assumptions: what counts as the sync "on open", and how the sync reports its outcome to the screen? (D13)
Decision: Both accepted. Only the mount-time sync counts as "on open", so the reload after Auto Allocate stays silent. The sync returns its outcome to the screen; how it does so is a brief detail.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: How should agents handle further findings on this ticket? (D14)
Decision: Scope is frozen. Agents log further findings as ⚠️ Assumptions on the related follow-up ticket, not as new decisions, unless the finding means this ticket would ship a false or harmful result.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Which Auto Allocate do Business Rules 17 and 18 mean: the visible template menu on the Departments tab, or the unused auto-allocate function? (D15, raised by QA under the D14 false-result exception)
Decision: Option A. The visible "⚡ Auto Allocate ▾" template menu on the Departments tab is the Auto Allocate in Business Rules 17 and 18. When a save is refused it shows C4 instead of `Applied "{template}" template`. The unused auto-allocate function is left alone.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: How should QA findings G8 and M9 be handled? (D16)
Decision: Both go into the brief as must-not-happen requirements. G8: the Departments or Revenue tab must not go blank after entering a total while the save guard is active. M9: a production with no scenes must not show the previous production's Spent figures in the same session.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Should the "Budget item added" and "Budget item deleted" messages also stop reporting success when the save is refused? (D17, pulled in under the D14 false-result exception)
Decision: Yes. When saveBudgets() returns false, "Budget item added" and "Budget item deleted" show C4 instead. Reuse C4 if it fits; otherwise the copywriter writes one line. This removes them from "Unreadable budget data may be overwritten with a blank budget".
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Cross-ticket (not tied to one ticket)
Question: Money sometimes displays without two decimal places (for example "$39.5"). Fix here or as a separate ticket?
Decision: New ticket, "Money displays without two decimal places": show currency with two decimals everywhere. Proposed lane Maintenance; lane still to be confirmed by the lane owner.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: Should C4 for item add, delete and the template menu be triggered by the save result or by the guard's recorded failed read? (D18)
Decision: By the guard's recorded failed read. Deleting an item returns before saving while the guard is active, so the save result would miss it.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Budget cost totals empty when scenes live under acts
Question: After a refused save, the unsaved item or allocations can stay visible on screen beside C4's "Nothing was changed". Bring this into the ticket? (D19)
Decision: Yes, under the D14 exception. After any refused save (add, delete, template, Save & Close) the screen reloads its budget state from the service, silently, so it shows only what is stored. No new copy. This comes out of "Unreadable budget data may be overwritten with a blank budget".
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Money displays without two decimal places
Question: Confirm the lane for this ticket.
Decision: Maintenance.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Cross-ticket (not tied to one ticket)
Question: Follow-up order after "Budget cost totals empty when scenes live under acts", now that "Money displays without two decimal places" exists.
Decision: (1) Data Management full backup calls an undefined productions method, (2) Unreadable budget data may be overwritten with a blank budget, (3) Board Dashboard over-budget colour reads only the flat scene list, (4) Money displays without two decimal places, (5) Toast messages signal type by colour alone and are not announced, (6) Set Design view fills empty set data only on the flat scene list. Supersedes the earlier order.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: Cross-ticket (not tied to one ticket)
Question: + Add Item and Delete in the Production Budget don't check canEditBudget. Open a ticket?
Decision: Backlog Candidate, parked as "Budget Add Item and Delete skip the edit permission check". Today every role that can open the budget can already edit it, so no role is affected. Revisit when roles change.
Decided by: Jeremy (Product Owner)
Date: 2026-12-11
```

```
Ticket: App goes to a black screen when saved productions can't be read
Question: How much of the app should this ticket fix? About 40 places read productions directly. (D2)
Decision: Option A, app-level fix only: the App's own productions read, an app-wide recovery surface that shows the productions message when productions are the cause, and the shared productions save refuses to write while the data is unreadable. The ~40 direct reads become one follow-up ticket.
Decided by: Jeremy (Product Owner)
Date: 2026-12-14
```

```
Ticket: App goes to a black screen when saved productions can't be read
Question: What should the user be able to do from the "couldn't load your productions" message? (D3)
Decision: Option B: the message, Try again and a pointer to restore a backup, plus a download of the damaged productions data that writes nothing. No "start fresh" action and no new saved key.
Decided by: Jeremy (Product Owner)
Date: 2026-12-14
```

```
Ticket: App goes to a black screen when saved productions can't be read
Question: Confirm the lane and severity for this ticket. (D1)
Decision: Lane Bug, severity High.
Decided by: Jeremy (Product Owner and Stakeholder)
Date: 2026-12-14
```

```
Ticket: App goes to a black screen when saved productions can't be read
Question: Who should get Download Productions Data and the restore pointer on the "couldn't read the saved productions" message? (D4)
Decision: Option B. Only staff roles see Download Productions Data and the restore pointer. Actors and donors see C3 in place of the download paragraph, with Try Again as the only button. The limited version shows when the user is signed in as an actor, or on the actor portal or donor portal pages.
Decided by: Jeremy (Product Owner)
Date: 2026-12-14
```

```
Ticket: App goes to a black screen when saved productions can't be read
Question: Approve the new copy (C1, C1a, C1b, C2, C3, C4, C5 and the downloaded file name format) and accept the copywriter's and ux-ui's assumptions? (D5)
Decision: All copy approved as written. The copywriter's and ux-ui's assumptions are accepted and folded into the ticket as rules.
Decided by: Jeremy (Product Owner)
Date: 2026-12-14
```

```
Ticket: App goes to a black screen when saved productions can't be read
Question: QA row A2 failed: after pressing Enter on a sidebar link, keyboard focus jumps to the start of the page instead of staying on the link. It happens with healthy data too, because the sidebar redraws on every page change. Fix it in this ticket, or log it separately? (D6)
Decision: Log it separately as its own Accessibility & Polish candidate. This ticket passes QA with A2 accepted as an existing issue.
Decided by: Jeremy (Product Owner)
Date: 2026-12-15
```

```
Ticket: Screens that read saved productions on their own don't handle unreadable data
Question: How much to fix? (D2) A: safety only. B: A plus inline messages on the dashboards, donation forms and portals. C: B plus the remaining screens.
Decision: Option A, safety only. Every save refuses on purpose and never looks saved, spots that show a false "nothing" show the recovery message instead, clicks that fail say so, and screens that already show the full recovery message stay as they are. C2, C3 and C4 copy are dropped.
Decided by: Jeremy (Product Owner)
Date: 2026-12-15
```

```
Ticket: Screens that read saved productions on their own don't handle unreadable data
Question: Confirm the lane and severity for this ticket. (D1)
Decision: Lane Bug, severity Medium. Offered as the default with D2 ("Just say if you'd rather have High"); Jeremy answered D2 and kept the default.
Decided by: Jeremy (Product Owner and Stakeholder)
Date: 2026-12-15
```

```
Ticket: Screens that read saved productions on their own don't handle unreadable data
Question: Approve the refused save message (C1) as written? (D3)
Decision: Approved as written: "Couldn't save your change because the saved productions couldn't be read. Nothing was changed." Shown as an error toast and in the recovery surface's status line. The reload variant is not used.
Decided by: Jeremy (Product Owner)
Date: 2026-12-15
```

```
Ticket: Screens that read saved productions on their own don't handle unreadable data
Question: Props, Set Design and Wardrobe save through the shared productions save in click and blur handlers and can show an edit as saved when it was refused. Include them in this ticket or log a follow-up? (D4)
Decision: Include them in this ticket, with the same refused save pattern and no new copy.
Decided by: Jeremy (Product Owner)
Date: 2026-12-15
```

```
Ticket: Set Design view fills empty set data only on the flat scene list
Question: Confirm the lane and severity. (D1)
Decision: Bug, Low.
Decided by: Jeremy (Product Owner and Stakeholder)
Date: 2026-12-23
```

```
Ticket: Set Design view fills empty set data only on the flat scene list
Question: What should Set Design do on open when a scene has no set data? (D2)
Decision: Option A, nothing on open. Also stop the tools, supplies and rentals lists from saving on open; they save only when changed.
Decided by: Jeremy (Product Owner)
Date: 2026-12-23
```

```
Ticket: Dashboards swap out whole when saved productions can't be read
Question: Which screens should stay usable first when productions can't be read: dashboards, donor portal or actor portal? (D2)
Decision: Dashboards (main dashboard, Board Dashboard and the Add Donation form).
Decided by: Jeremy (Product Owner)
Date: 2026-12-30
```

```
Ticket: Dashboards swap out whole when saved productions can't be read
Question: Approve the dashboard notice, the "Not available" note and the Add Donation note as written?
Decision: Approved as written.
Decided by: Jeremy (Product Owner)
Date: 2026-12-30
```

```
Ticket: Donor portal swaps out whole when saved productions can't be read
Question: Approve the donor portal notice and the Support a Production note as written?
Decision: Approved as written.
Decided by: Jeremy (Product Owner)
Date: 2026-12-30
```

```
Ticket: Actor portal swaps out whole when saved productions can't be read
Question: Approve the actor portal notice as written?
Decision: Approved as written.
Decided by: Jeremy (Product Owner)
Date: 2026-12-30
```

```
Ticket: Department dashboard swaps out whole when saved productions can't be read
Question: Approve the department dashboard notice as written?
Decision: Approved as written.
Decided by: Jeremy (Product Owner)
Date: 2026-12-30
```

```
Ticket: Staff can sign in to a cloud account with an emailed code
Question: Which cloud service, and should cloud saving start now?
Decision: Supabase. Cloud saving is a Committed initiative, starting with step 1 (staff sign in).
Decided by: Jeremy (Product Owner)
Date: 2026-12-30
```

```
Ticket: The theatre's data is copied to the cloud while staff work
Question: Start cloud saving step 2?
Decision: Yes, start step 2.
Decided by: Jeremy (Product Owner)
Date: 2026-12-30
```
