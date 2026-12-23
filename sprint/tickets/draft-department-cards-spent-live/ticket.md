Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Department budget cards show a stale spent figure

**Type:** Bug
**Lane:** Bug (proposed, see D1)
**Severity:** Low (proposed)

## Summary

The budget card at the top of the Lighting, Sound, Wardrobe, Props and Set Design pages shows Spent from the figure saved in the budget data. That figure only catches up with scene costs when someone opens the production's Production Budget or presses Sync Costs, and adding or changing a budget line item resets it to line items only. Since "Financial page spent figure goes stale until the Production Budget is opened", the Financial page and the Board Dashboard work spent out live, so the cards can disagree with them. Checked on main at 1fb3f48.

Who it affects: anyone who uses a department page with a budget allocated.

## Steps to Reproduce

1. As Admin, open a production's Production Budget, set a Total Budget of $1,000 and allocate $200 to Props. Close it.
2. On the Props page, give a prop in a scene a cost of $250.
3. Look at the Props budget card.

## Expected Behavior

- The card says $250.00 of $200.00 allocated and Over budget, the same as the Financial page.

## Actual Behavior

- The card says $0.00 (or the last synced figure) until the Production Budget is opened.

## Acceptance Criteria

- [ ] Each department card's Spent, bar and Remaining or Over budget line match what the Production Budget shows after its cost sync, without opening the Production Budget first.
- [ ] They match the Financial page for the same production.
- [ ] The card updates as soon as a cost is changed on that page.
- [ ] After adding a budget line item, the card still counts scene costs.
- [ ] Opening a department page writes nothing new to saved data.
- [ ] Money is accurate to the cent.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified.
- **Data and reporting:** Display only. Nothing stored changes.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: the saved `spent` field stays as it is (known drift in the data contract).
- Opening a department page already creates an empty budget for a production that has none (existing behavior, unchanged).
- The Department Dashboard's budget widget reads a different allocated figure and already works spent out from scene costs. Not part of this ticket.

## Open Items

🚨 DECISION REQUIRED D1 (owner: Product Owner): confirm lane Bug, severity Low.

## Revision Log
2026-12-23 | All | Ticket written from the Financial page fix note; checked against main 1fb3f48 | Jeremy handed over the task
