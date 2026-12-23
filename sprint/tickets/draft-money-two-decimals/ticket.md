Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-11.

# Money displays without two decimal places

**Type:** Enhancement
**Lane:** Maintenance (confirmed by Jeremy on 2026-12-11)

## Summary

Money amounts with cents show only the digits that aren't zero, so $39.50 reads as "$39.5". Found by QA on the Production Budget header and Departments tab. Checked on main 2026-12-23: still true, and not just there. About 120 places in the app format money on their own, in at least four different ways, across budgets, financials, donors, campaigns, dashboards and messages.

## User Story

As anyone reading money in Banquo (admins, board members, accounting managers, donors in the donor portal), I want every amount shown with two decimal places, so that figures look right and match what was entered to the cent.

## Business Rules

1. Every money amount shown on screen has exactly two decimal places: $39.50, $1,250.00, $0.00.
2. Amounts keep their thousands separators: $1,250.00, not $1250.00.
3. Negative amounts keep however each screen shows them today (a minus sign or "in the red" wording), with two decimals.
4. Money typed into a field is not reformatted while typing.
5. Display only. Stored amounts don't change.

## Acceptance Criteria

- [ ] In the Production Budget (Overview, Departments and Revenue tabs), an item costing $39.50 shows as $39.50 everywhere it appears, including totals.
- [ ] A whole amount shows as $1,250.00, not $1,250.
- [ ] Every screen in the agreed scope (D1) shows two decimals for every amount.
- [ ] Messages that include an amount (for example after recording a donation) show two decimals.
- [ ] No stored amount changes. Exported files are unchanged.

## Impact Checks
- **Notifications and communications:** In-app messages that include an amount change format. No outside messages identified.
- **Permissions:** No impact identified.
- **Data and reporting:** Display only on screen. Exports and stored data unchanged (⚠️ Assumption, see below).
- **Integrations:** No impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: chart axis labels (the numbers along the side of a chart) keep whole dollars so they stay readable; chart hover labels show two decimals.
- ⚠️ Assumption: CSV and spreadsheet exports keep the raw numbers they export today. Changing export formats is a separate change.
- ⚠️ Assumption: big headline totals on dashboards also show cents (Business Rule 1 says every amount). Say so if you'd rather headline cards round to whole dollars.
- ❓ Gap: Settings > Preferences has a currency choice (USD, EUR, GBP, CAD) with a preview, but almost no screen uses it. Out of scope here; worth its own ticket if anyone relies on it.
- "May not be small" signal: this spans several workflows (about 120 places). See D1.

## Open Items

🚨 DECISION REQUIRED (D1)
Question: How much of the app does this ticket cover? It touches about 120 places across many screens, which is a lot to retest at once.
Option A: Everywhere, as first written: budgets, board, financials, donors, campaigns, settings, portals and messages in one ticket.
Option B: Budget and board screens in this ticket (Production Budget, budget widget, Financial production budgets list, Board Dashboard), and a second Maintenance ticket for the rest.
Recommendation: Option B. It fixes the screens where it was found, keeps one QA run short, and the second ticket can reuse the same approach.
Needs input from: Product Owner and Stakeholder
Blocks: Gate

## Revision Log
2026-12-23 | All | Ticket written from source note; checked against main (still true, far wider than the budget screens) | Jeremy asked for the write-up
