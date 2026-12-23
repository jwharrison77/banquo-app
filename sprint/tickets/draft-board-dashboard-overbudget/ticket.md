Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Board Dashboard over-budget colour reads only the flat scene list

**Type:** Bug
**Lane:** Bug
**Severity:** Medium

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
- It shows the same status as the Financial page's Status column (Over Budget, Warning or On Track), with a text label and icon as well as colour.

## Actual Behavior

- No budget figure shows for the production.
- For an older production that still has the old overall budget figure, the colour is worked out from Props and Wardrobe costs in the flat scene list only, so it can say green while the Production Budget says over budget.

## Acceptance Criteria

- [ ] A production with a Total Budget set in its Production Budget shows that figure in Active Productions.
- [ ] Spending counts every department the Production Budget counts, from scenes inside acts, falling back to the flat scene list only for productions that have no scenes inside acts.
- [ ] Status follows the Financial page: Over Budget when spent is more than the total allocated across departments, Warning when more than 90% of it is spent, otherwise On Track. It matches what the Production Budget shows after its cost sync.
- [ ] Each status has a visible text label and icon, not colour alone, and the text meets 4.5:1 contrast in both themes.
- [ ] A production with no budget set shows no budget line, as today.
- [ ] Opening the Board Dashboard never creates or changes any saved budget or production data.
- [ ] With damaged saved budget data, the Board Dashboard doesn't show a false on-budget status (⚠️ Assumption: it shows no budget line for that production).

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified. Same roles see the Board Dashboard as today.
- **Data and reporting:** Display only. What the board sees as each production's budget status changes to match the Production Budget. Nothing stored changes.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- Over budget means total spent is more than the total allocated across departments (D2). Same rule as the Financial page and the dashboard budget widget.
- ⚠️ Assumption: the old overall budget figure on older productions is left in storage untouched and no longer used here.
- Money on this line follows "Money displays without two decimal places" when that ships.

## Resolved Decisions

- D1 (2026-12-23, Jeremy): Bug, Medium. Proposed in the thread; he didn't change it.
- D2 (2026-12-23, Jeremy, "Match Financial page"): the line shows the Production Budget's Total Budget, with the Financial page's status (Over Budget / Warning / On Track).

## Revision Log
2026-12-23 | All | Ticket written from source note; checked against main (also found the overall budget figure is never set, and status is colour only) | Jeremy asked for the write-up
2026-12-23 | Lane, Expected Behavior, Acceptance Criteria, Edge Cases, Open Items | Folded D1 (Bug, Medium) and D2 (match the Financial page status) | Jeremy picked in the thread
