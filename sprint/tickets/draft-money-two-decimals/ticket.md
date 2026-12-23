Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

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
- [ ] Every screen in scope shows two decimals for every amount. Scope (D1, Option B): Production Budget (all tabs), the budget widget, the Financial production budgets list and the Board Dashboard.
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
- Everything outside the budget and board screens moves to a second Maintenance ticket (D1).
- All screens use one shared helper, `window.formatMoney` in `src/utils/money.js`, rolled out in small PRs: first the Production Budget screen, then the budget widget and Financial production budgets list. The Board Dashboard already shows two decimals.

## Decisions

- D1 (2026-12-23, Jeremy): Option B. Budget and board screens in this ticket; a second Maintenance ticket for the rest.

## Revision Log
2026-12-23 | All | Ticket written from source note; checked against main (still true, far wider than the budget screens) | Jeremy asked for the write-up
2026-12-23 | Acceptance Criteria, Edge Cases, Decisions | D1 answered (Option B) and rollout plan folded in | Jeremy picked budget screens first
