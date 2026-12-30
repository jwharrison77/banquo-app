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
