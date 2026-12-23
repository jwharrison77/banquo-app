Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Money displays without two decimal places: rest of the app

**Type:** Enhancement
**Lane:** Maintenance (set by Jeremy on 2026-12-23 when he picked D1 Option B on "Money displays without two decimal places": "a second Maintenance ticket for the rest")

## Summary

The budget screens now show money with two decimals and a comma through one shared helper, `window.formatMoney` in `src/utils/money.js`. The rest of the app still formats money on its own. Checked on main 2026-12-23 (f369932): about 70 amounts in 19 files still read "$250.5" or "$1,250" (cents dropped), "$251" (chart hover labels round to whole dollars) or "$1250.00" (no comma).

## User Story

As anyone reading money in Banquo (admins, board members, accounting managers, donors in the donor portal), I want every amount shown with two decimal places and a comma, so that figures look right and match what was entered to the cent.

## Business Rules

1. Every amount on screen uses `window.formatMoney`: $39.50, $1,250.00, $0.00, -$12.00.
2. Screens that word a loss their own way ("Over by", "over budget") keep that wording, with two decimals.
3. Money typed into a field is not reformatted while typing.
4. Display only. Stored amounts don't change.

## Where it shows today (main, 2026-12-23)

- **Financial page** (`src/components/financial/`): Overview, Donations, Donors and Campaigns drop cents ("$250.5", "$1,250"). Chart hover labels round to whole dollars ("$251").
- **Admin dashboard donation cards** (`SuperAdminDashboard.jsx`): this year, lifetime and recent donations drop cents.
- **Settings**: Campaigns, Donor Levels and Data Management drop cents.
- **Donor portal** (`DonorDashboard.jsx`, `DonorDonationHistory.jsx`): totals, each donation, the Donate button and the thank-you pop-up drop cents.
- **Messages**: the "donation recorded" pop-up (`AddDonationModal.jsx`) drops cents. The "Only $X available" message when allocating a donation (`donationsService.js`) has no comma.
- **Department pages**: Props, Wardrobe, Lighting, Sound and Set Design show two decimals with no comma ("$1250.00").
- Already right, no change: Board Dashboard, Department Dashboard, Donation history rows, Import history, Import donors.

## Acceptance Criteria

- [ ] Every screen listed above shows $250.50 for 250.5 and $1,250.00 for 1250.
- [ ] Financial chart hover labels show two decimals; numbers along the chart edges stay whole dollars.
- [ ] Department pages show a comma for thousands.
- [ ] The "donation recorded" pop-up, the donor thank-you pop-up and the allocation message show two decimals with a comma.
- [ ] No stored amount changes. CSV, Excel and printed exports are unchanged.

## Impact Checks
- **Notifications and communications:** in-app pop-ups change format. Donor letters and receipts: see D1.
- **Permissions:** no impact identified.
- **Data and reporting:** display only; exports unchanged.
- **Integrations:** no impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: chart edge labels keep whole dollars; chart hover labels show two decimals (same as the budget screens).
- ⚠️ Assumption: exports stay as they are. That includes the Reports tab (every report there is a CSV download) and `financialExportService.js`.
- ⚠️ Assumption: Donation history rows, Import history and Import donors already show two decimals with a comma, so they aren't touched (smallest change).
- ⚠️ Assumption: roll out in small PRs by screen group, each tested on its own (see Rollout).
- ❓ Gap: the printed financial report and the Reports CSVs show "$250.5" today. Changing what leaves the app is a separate ticket if wanted.
- ❓ Gap: Settings > Preferences has a currency choice (USD, EUR, GBP, CAD) that almost no screen uses. Out of scope.
- `FinancialDashboard.jsx` defines a money formatter nothing calls. Left alone.
- "May not be small" signal: spans several workflows (about 70 amounts).

## Rollout

1. Financial page: Overview, Donations, Donors, Campaigns and chart hover labels.
2. Admin dashboard cards, donor portal, settings and the three messages.
3. Department pages: Props, Wardrobe, Lighting, Sound, Set Design.

## Open Items

🚨 DECISION REQUIRED (D1)
Question: Should donor thank-you letters and printed receipts change too? `acknowledgmentService.js` and `donorExport.js` already write two decimals with a comma, but they go to donors.
Option A: Leave them as they are (they already read right).
Option B: Switch them to the shared helper too, so every amount comes from one place.
Recommendation: Option A. They already read right, and anything donors receive deserves its own careful check.
Needs input from: Product Owner
Blocks: nothing in batches 1 to 3 (none of them touch letters or receipts)

## Revision Log
2026-12-23 | All | Ticket written as the second half of the money format split, checked against main f369932 | Jeremy said yes to writing it up
