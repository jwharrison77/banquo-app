Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-11.

# Board Dashboard over-budget colour reads only the flat scene list

**Type:** Bug
**Lane:** 🚨 pending (proposed: Bug, see D1)
**Severity:** 🚨 pending (proposed: Medium, see D1)

## Summary

The Board Dashboard's Active Productions list is meant to show each production's budget, in green when it's on budget and red when it's over. It doesn't match the Production Budget in three ways (checked on main 2026-12-23):

1. It adds up only Props and Wardrobe costs, and only from the older flat scene list. Productions built in Scene Builder keep their scenes inside acts, so their spending reads as $0.
2. It compares that against a production "overall budget" figure that no screen in Banquo sets today. The Production Budget's Total Budget is a different figure. So for productions made in the current app, the budget line doesn't show at all.
3. When it does show, over or under budget is told by colour alone (red or green text).

Who it affects: board members, and admins who use the Board Dashboard to report to the board.

## Steps to Reproduce

1. Sign in as Admin. Open a production, go to Production Budget, set a Total Budget (for example $1,000), allocate it across departments, and add costs in Props, Lighting and Set Design that add up to more than the allocations.
2. Open the Production Budget again and confirm it shows the production as over budget.
3. Switch to the Board Member role and open the Board Dashboard.
4. Find the production in Active Productions.

## Expected Behavior

- The production shows the same budget figure as its Production Budget.
- It shows "Over budget" (or on budget) by the same rule the Production Budget and the dashboard budget widget use, with a text label or icon as well as colour.

## Actual Behavior

- No budget figure shows for the production.
- For an older production that still has the old overall budget figure, the colour is worked out from Props and Wardrobe costs in the flat scene list only, so it can say green while the Production Budget says over budget.

## Acceptance Criteria

- [ ] A production with a Total Budget set in its Production Budget shows that figure in Active Productions.
- [ ] Spending counts every department the Production Budget counts, from scenes inside acts, falling back to the flat scene list only for productions that have no scenes inside acts.
- [ ] A production the Production Budget calls over budget shows as over budget on the Board Dashboard, and one it calls on budget shows as on budget.
- [ ] Over and on budget each have a visible text label or icon, not colour alone, and the text meets 4.5:1 contrast in both themes.
- [ ] A production with no budget set shows no budget line, as today.
- [ ] Opening the Board Dashboard never creates or changes any saved budget or production data.
- [ ] With damaged saved budget data, the Board Dashboard doesn't show a false on-budget status (⚠️ Assumption: it shows no budget line for that production).

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified. Same roles see the Board Dashboard as today.
- **Data and reporting:** Display only. What the board sees as each production's budget status changes to match the Production Budget. Nothing stored changes.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: "over budget" means total spent is more than the total allocated across departments. That's the rule the Production Budget's summary and the dashboard budget widget already use (with an "Over Budget" label). D2 confirms which figure the line shows.
- ⚠️ Assumption: the old overall budget figure on older productions is left in storage untouched and no longer used here.
- Money on this line follows "Money displays without two decimal places" when that ships.

## Open Items

🚨 DECISION REQUIRED (D1)
Question: Confirm the lane and severity.
Option A: Bug, Medium. Board members see no budget status, or a wrong one, for current productions.
Option B: Bug, Low.
Recommendation: Option A. The Board Dashboard exists for this kind of at-a-glance status.
Needs input from: Product Owner and Stakeholder
Blocks: Gate

🚨 DECISION REQUIRED (D2)
Question: Which figure should the Budget line show next to each production?
Option A: The Production Budget's Total Budget, with over budget meaning spent is more than the total allocated (matches the budget widget).
Option B: The total allocated across departments, with over budget meaning spent is more than that.
Recommendation: Option A. Total Budget is the number people type in and recognize; the over-budget rule stays the same as the widget's.
Needs input from: Product Owner
Blocks: UX, Gate

## Revision Log
2026-12-23 | All | Ticket written from source note; checked against main (also found the overall budget figure is never set, and status is colour only) | Jeremy asked for the write-up
