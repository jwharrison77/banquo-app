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
