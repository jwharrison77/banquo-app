# Implementation Brief: Money shows two decimals across the rest of the app (batch 1, Financial page)

STATUS: READY FOR BUILD

## Feature
The Financial page uses the shared money helper, `window.formatMoney` in `src/utils/money.js` (added by "Money displays without two decimal places").

## Lane
Maintenance

## Product Objective
Every amount on the Financial page reads like $250.50 or $1,250.00, never $250.5, $1,250 or $251.

## Business Rules
1. Amounts use `window.formatMoney`: US dollars, a comma for thousands, exactly two decimals, -$12.00 for a negative, $0.00 for a missing amount.
2. Chart hover labels use the helper. Numbers along chart edges stay whole dollars.
3. Display only. Stored amounts, typed values and exports don't change.

## Batch 1 scope
- Overview tab: stat cards, revenue by type, recent donations, top donors, campaign progress
- Donations tab: stat cards, the table and the donation detail
- Donors tab: stat cards (top donor, average lifetime value), donor cards and the table
- Campaigns tab: stat cards, campaign cards, campaign detail (raised, goal, average gift, top donors, recent donations, by type)
- Hover labels on the donation trend, campaign comparison and recurring vs one-time charts

## Files or Areas Likely Affected
- `src/components/financial/FinancialOverview.jsx`, `DonationsView.jsx`, `DonorsView.jsx`, `CampaignsView.jsx`, `FinancialCharts.jsx`

## Do Not Change
- localStorage keys and shapes
- How amounts are calculated or rounded before saving
- Reports tab (every report there is a CSV download) and `financialExportService.js`
- Chart edge labels, donor counts and percentages

## Batch 2 scope (2026-12-30)
- Admin dashboard donation cards: this year, lifetime and recent donations (`SuperAdminDashboard.jsx`)
- Donor portal: dashboard totals, recent gifts, the Donate button and the thank-you pop-up (`DonorDashboard.jsx`); history totals, average and each gift (`DonorDonationHistory.jsx`)
- Settings: Campaigns cards, Donor Levels table, Data Management "raised" line
- Messages: the "donation recorded" pop-up (`AddDonationModal.jsx`) and the "Only $X available" allocation message (`donationsService.js`)

## Batch 3 scope (2026-12-30)
- Department pages: Props, Wardrobe, Lighting, Sound and Set Design budget cards (spent, allocated, remaining), scene cost totals, each item's cost, and Set Design's built, rental and deposit totals
- Do not change: the "$" signs inside cost fields, or how a typed cost is tidied when you leave the field
