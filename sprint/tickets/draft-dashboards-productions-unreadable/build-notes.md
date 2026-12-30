# Build notes

Branch: claude/project-thread-p8d04c, off main at PR 44.

Files changed:
- src/components/AppRecovery.jsx: new ProductionsDashboardNotice (C1 with Download Productions Data for staff and Try Again, warning border plus icon) and ProductionsSpotUnavailable (C2). Copy added to COPY, exposed as window.productionsRecoveryCopy.
- src/components/SuperAdminDashboard.jsx: reads through productionsService; notice at top; Active Productions tile shows Not available; Upcoming Events shows C2; budget widget reloads after a successful Try Again.
- src/components/budget/BudgetDashboardWidget.jsx: shows its heading with C2 while unreadable; reads through productionsService.
- src/components/BoardDashboard.jsx: no longer throws; notice at top; Productions at Risk card with C2; Active Productions KPI Not available; Active Productions and Upcoming Shows show C2.
- src/components/AddDonationModal.jsx: reads through productionsService; C3 under Donation Type when Production-Specific is picked; submit stops without a production.

Differs from the brief: none. The Board Dashboard adds a small "Productions at Risk" card with C2 while unreadable, so the board never reads a missing risk list as all clear.
Checked: all five files compile with Babel. No browser in this cloud session; QA runs in Jeremy's test Chrome.

## QA results (2026-12-30, Jeremy's test Chrome, Browser 2627, local server 8080)

Test data saved before and restored after (all 21 keys matched).
1. Pass. Admin dashboard with `{}`: notice with both buttons, Active Productions "Not available", Upcoming Events and Production Budgets show the note, donations, donors, roster and Quick Actions real.
2. Pass. Production-Specific shows the note, Add Donation saves nothing and focuses Donation Type. Unrestricted $25 gift saved; productions data stayed `{}`.
3. Not clicked (would save a file to Jeremy's Downloads). Uses the same download code as the full recovery message.
4. Pass. Try Again while damaged says "Checked again and still couldn't read...". After restoring productions, Try Again brings back real productions and budget widget, no leftover note.
5. Pass. Board member with `not json`: board sentence, Productions at Risk, Active Productions and Upcoming Shows show the note, KPI "Not available"; runway numbers saved; Financial Summary and Board Members real. Try Again after restore clears it.
6. Pass. Healthy data looked as before on the admin dashboard.
7. Pass. Tab reaches Download Productions Data with a visible gold focus ring.

Found, left alone: a donation logged today shows yesterday's date in Recent Donations (date is saved as a UTC day). Existing behavior.
