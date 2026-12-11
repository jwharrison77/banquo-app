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
