Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Financial page spent figure goes stale until the Production Budget is opened

**Type:** Bug
**Lane:** Bug (proposed, see D1)
**Severity:** Medium (proposed)

## Summary

The Financial page's All Production Budgets table shows each production's Spent, Net Income and Status from the spent figure saved in the budget data. That figure is only brought up to date with scene costs when someone opens that production's Production Budget (its cost sync on open) or presses Sync Costs. Adding, changing or deleting a budget line item also resets it to line items only, dropping scene costs. So the Financial page can say On Track with $0 spent while the Board Dashboard (which works spending out live) says Over Budget. Checked on main at 47ae440.

Who it affects: admins and anyone who reads the Financial page or the dashboard budget widget.

## Steps to Reproduce

1. As Admin, open a production's Production Budget, set a Total Budget of $1,000 and allocate $200 to Props. Close it.
2. In Scene Builder or Props, give a scene in that production $250 of prop costs. Don't reopen the Production Budget.
3. Open the Financial page.

## Expected Behavior

- Spent shows $250 and Status says Over Budget, the same as the Board Dashboard and what the Production Budget shows once opened.

## Actual Behavior

- Spent shows $0 (or the figure from the last sync) and Status says On Track until the Production Budget is opened.

## Acceptance Criteria

- [ ] The Financial page's Spent, Net Income and Status for each production match what the Production Budget shows after its cost sync, without opening the Production Budget first.
- [ ] They match the Board Dashboard's status for the same production.
- [ ] After adding a budget line item, the Financial page still counts scene costs.
- [ ] Opening the Financial page doesn't write any worked-out spent figure to saved data (no new writes compared with today).
- [ ] If saved productions can't be read, the page still works and falls back to the saved spent figure.
- [ ] Money is accurate to the cent.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified.
- **Data and reporting:** Display only. Spent, Net Income and Status on the Financial page, the dashboard budget widget and the Production Budget header now come from the live figure. Nothing stored changes.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: the saved `spent` field stays as it is (known drift in the data contract). It's still written by the Production Budget sync and by line item changes, and still read by the department pages' budget cards (Lighting, Sound, Wardrobe, Props, Set Design), which can also be stale. That's a separate follow-up if wanted.
- Opening the Financial page already creates an empty budget for any production that has none (existing behavior, unchanged here).

## Open Items

🚨 DECISION REQUIRED D1 (owner: Product Owner): confirm lane Bug, severity Medium.

## Revision Log
2026-12-23 | All | Ticket written from the Board Dashboard QA note; checked against main 47ae440 | Jeremy handed over the task
