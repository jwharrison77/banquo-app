# Build notes: batch 1 (Financial page)

Branch: `ticket/money-two-decimals-rest`, off main f369932.

- `FinancialOverview.jsx`, `DonationsView.jsx`, `DonorsView.jsx` and `CampaignsView.jsx` each had their own formatter that dropped cents. Each now calls `window.formatMoney`, so every amount on those tabs changes at once (about 25 amounts).
- Donors tab: the top donor card showed a bare "$0" when there were no donors; it now shows $0.00.
- `FinancialCharts.jsx`: the three money hover labels use the helper. The whole dollar formatter stays for the chart edges only.
- Not compiled locally (the Babel tools aren't installed in this workspace). Browser QA will catch any typo.

## QA batch 1, 2026-12-30 (Browser 2627, localhost:8080, two sample donations of $250.50 and $1,250.25 added and then removed)
- Overview, Donations, Donors (cards and table) and Campaigns tabs: every amount on screen has two decimals and a comma ($250.50, $1,250.25, $22,050.75, $0.00). Pass.
- Campaign detail (Overview, Donors, Donations, Timeline) and donation detail: two decimals. Pass.
- Donation trend chart: hover label $1,250.25, edge label $1,250. Pass.
- The campaign comparison and recurring vs one-time charts aren't shown on any screen today, so their hover change can't be seen. Left as is.
- No console errors. His data restored identical (21 keys).

# Build notes: batch 2 (dashboard cards, donor portal, settings, messages)

Branch: `ticket/money-two-decimals-rest-batch2`, off main af09b70 (after PR 37).

- About 17 amounts across 8 files now use `window.formatMoney`.
- Settings Campaigns, Donor Levels and Data Management each had their own formatter that dropped cents; each now calls the helper.
- Donor portal history "Average Donation" used to round to whole dollars; it now shows cents like every other amount.
- The Donate button shows $0.00 before an amount is typed (was "$0").
- `donationsService.js` loads before `money.js`, so the allocation message falls back to a plain two decimal format if the helper isn't there. At runtime it always is.
- Left as is: the ✅ in the two donation pop-ups (separate from money), Data Management storage sizes in KB.

## QA batch 2, 2026-12-30 (Browser 2627, localhost:8080, sample donations of $250.50, $1,250.25, $1,250.50, $2,500.50 and $75.50, all removed after)
- Admin dashboard: Donations (YTD) $10,800.75, Total lifetime $22,050.75, recent donations $1,250.25 and $250.50. Pass. (The test profile's unreadable productions data stops this dashboard loading its numbers, so it was set to an empty list during the test and put back after.)
- Settings: Donor Levels table ($0.00, $249.00, $1,000.00), Campaigns & Funds cards ($10,450.75), Data Management "raised" line ($22,050.75). Pass.
- "Donation recorded" pop-up: "$1,250.50 donation from Margaret Henderson recorded". Pass.
- Allocation message: "Only $1,250.25 available. Already allocated: $0.00". Pass, nothing written.
- Donor portal: lifetime and this year totals, recent gifts, history totals, Average Donation $1,718.97. Pass. Donate button reads "Donate $0.00" when empty and "Donate $2,500.50" with 2500.5 typed; the typed field keeps 2500.5. Pass.
- Donor thank-you pop-up: can't be seen, because the portal reloads the page right after a gift (pre-existing). Same helper as the other pop-ups.
- No console errors. His data restored identical (21 keys).

# Build notes: batch 3 (department pages)

Branch: `ticket/money-two-decimals-rest-batch3`, off main a81de2c (after PR 38).

- 24 amounts across `PropsView.jsx`, `WardrobeView.jsx`, `LightingView.jsx`, `SoundDepartmentView.jsx` and `SetDesignView.jsx` now use `window.formatMoney`, so they get a comma: $1,250.00 instead of $1250.00.
- "Over budget" wording unchanged.
- Left as is: the "$" shown inside cost fields and the two decimal tidy-up when you leave a cost field (typed values, Business Rule 3).
