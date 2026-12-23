# Build notes: batch 1 (Financial page)

Branch: `ticket/money-two-decimals-rest`, off main f369932.

- `FinancialOverview.jsx`, `DonationsView.jsx`, `DonorsView.jsx` and `CampaignsView.jsx` each had their own formatter that dropped cents. Each now calls `window.formatMoney`, so every amount on those tabs changes at once (about 25 amounts).
- Donors tab: the top donor card showed a bare "$0" when there were no donors; it now shows $0.00.
- `FinancialCharts.jsx`: the three money hover labels use the helper. The whole dollar formatter stays for the chart edges only.
- Not compiled locally (the Babel tools aren't installed in this workspace). Browser QA will catch any typo.
