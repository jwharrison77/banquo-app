# Source: follow-up from "App goes to a black screen when saved productions can't be read"

Requested 2026-12-15 by Jeremy (Product Owner): "Let's update the task list per your suggestion", adding the follow-up named in that ticket's Out of Scope and Related section:

> Follow-up (proposed, Bug): the other direct reads of productions (D2, decided 2026-12-14). Make each of the roughly 40 places that read productions directly handle the unreadable state on purpose: show C1 inline where the rest of the screen can still work (for example the main dashboard, department dashboard and Board Dashboard, which are a natural first slice), and refuse their own saves. Includes screens that already read safely but may show an empty list (Business Rule 5 assumption).

Also carried from that ticket: its Business Rule 1 assumption ("a list that reads correctly but holds a damaged entry ... goes to the follow-up ticket") and Business Rule 6 ("The other places that read and then save productions directly ... stop before saving today ... Making each of them handle the unreadable state on purpose is the follow-up ticket (D2)").

## Inventory (Conductor, read from main at 0492e57 on 2026-12-15)

"About 40" was a line count. There are 43 lines that mention the saved productions key in live code. After removing the service itself, the recovery surface's download, and the two deliberate replacements (Restore from Backup in Data Management, Restore Demo Data), there are 33 direct reads or writes in 20 files. All 20 files are wired into index.html (live).

Behavior today when the saved productions can't be read, observed from code (not run in a browser):

### A. Spots that read and then save (safe today only by accident)

| # | Where | What a user does | Today with damaged data |
|---|---|---|---|
| A1 | Productions page, save a production (ProductionsView.jsx 87/94) | Edit a production | Read crashes before saving, so nothing is written. Unreachable in practice: the page already shows C1. |
| A2 | Scene Builder, save (SceneBuilder.jsx 587/594) | Any Scene Builder edit | Screen shows the change first, then the read crashes before saving. Nothing written, no message. Only reachable if data breaks while the page is open. |
| A3 | Production images (ProductionImagesManager.jsx 45/49) | Add or remove an image | Same as A2: image list shows the change, save silently fails. |
| A4 | Budget, royalties (ProductionBudgetManager.jsx 74/78) | Change royalty settings | Fields show the new values, save fails silently (error swallowed), no "Saved" tick. |
| A5 | Budget, break-even settings (breakEvenService.js 25/31) | Change break-even settings | Save returns nothing, no "Saved" tick, no message. |
| A6 | Messages, accepting an audition invitation clean-up (MessagesView.jsx 249/255) | Actor accepts an invitation | Clean-up step skipped quietly; the rest of the accept works. Fine as is. |

None of these can overwrite damaged data today, because the read crashes first. That protection is an accident, the same as the main ticket described.

### B. Spots that quietly show "nothing" (a false empty or all clear)

| # | Where | Today with damaged data |
|---|---|---|
| B1 | Actor portal production list in the sidebar (App.jsx 93) | Actor sees no productions, as if not cast in anything |
| B2 | Actor personal calendar (ActorPersonalCalendar.jsx 42) | Actor sees an empty calendar |
| B3 | Actor stats on the Actors roster and actor profile (actorsService.js 310) | Shows 0 productions for every actor (for some kinds of damage); crashes the screen for others |
| B4 | Board Dashboard at-risk list (breakEvenService.js 109, 76) | Would say no productions are at risk (today hidden, because the Board Dashboard crashes first, see C3) |
| B5 | Financial view break-even warning icon (breakEvenService.js 76 via ProductionBudgetsFinancialView) | Warning icon missing (today hidden, the view crashes first) |
| B6 | Scene Builder cast list and its refresh (SceneBuilder.jsx 340, 482) | Empty cast picker; page already shows C1 in practice |
| B7 | Sound and Lighting refresh after a change (SoundDepartmentView.jsx 16, LightingView.jsx 14) | Keeps showing the last good data. Fine as is. |
| B8 | Audition confirmed toast title (MessagesView.jsx 301) | Toast leaves out the production title. Fine as is. |

### C. Spots that crash the whole screen (today the recovery surface catches them and shows C1 over everything)

| # | Where | Parts of the screen that don't need productions |
|---|---|---|
| C1 | Main dashboard (SuperAdminDashboard.jsx 65) and its budget widget (BudgetDashboardWidget.jsx 18, budgetService.js 252) | Donations, donors, actors, activity |
| C2 | Department dashboard (DepartmentDashboard.jsx 193) | Little; it is mostly productions |
| C3 | Board Dashboard (BoardDashboard.jsx 6) | Runway, donations, donor counts |
| C4 | Add Donation form (AddDonationModal.jsx 28) | The whole form; linking a production is optional |
| C5 | Financial dashboard, production budgets tab (ProductionBudgetsFinancialView.jsx via budgetService.js 252) | Other financial tabs |
| C6 | Actor portal dashboard (ActorSelfDashboard.jsx 224) | Profile, messages, notes |
| C7 | Donor portal (DonorPortal.jsx 27) and donor giving form (DonorDashboard.jsx 14) | Donation history, giving to a campaign |
| C8 | Scene Builder cast column (SceneBuilder.jsx 236) | Page already shows C1 |

### D. Clicks that fail with no message (error happens in a click or window event, so the recovery surface never sees it)

| # | Where | Today |
|---|---|---|
| D1 | Financial view "Manage" budget button (ProductionBudgetsFinancialView.jsx 135) | Button does nothing (only reachable if data breaks after the view opened) |
| D2 | Department dashboard refresh when the window regains focus (DepartmentDashboard.jsx 198) | Console error only |
| D3 | A1 to A3 above | Console error only |

### Already safe on purpose (no change)

- budgetService.syncDepartmentCosts (budgetService.js 280): from "Budget cost totals empty when scenes live under acts", reports production_unreadable and writes nothing.
- productionsService, AppRecovery download, dataInitializer guard.
- Deliberate replacements: Restore from Backup (DataManagementSettings.jsx 168), Restore Demo Data (dataInitializer.js 833).
