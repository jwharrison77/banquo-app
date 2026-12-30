# QA plan

Save the test data first and restore it after. Damage productions with localStorage.setItem('showsuite_productions', '{}') (also try 'not json'), reload.

1. Admin, Dashboard: notice C1 at top with Download Productions Data and Try Again. Active Productions tile says Not available. Upcoming Events and Production Budgets show C2. Donations, donors, actor roster and Quick Actions show real data.
2. Log Donation: Unrestricted gift with an amount saves and shows in Recent Donations. Pick Production-Specific: C3 shows, Save does nothing. Productions data unchanged.
3. Download Productions Data downloads the stored text with the success toast.
4. Try Again while still damaged: status says C4. Restore data, Try Again: notice gone, real productions, budget widget figures back.
5. Board member role, Board Dashboard: notice with board sentence; runway, KPIs except Active Productions, Financial Summary, Board Members work; Productions at Risk, Active Productions and Upcoming Shows show C2. Runway Update numbers saves.
6. Healthy data: both dashboards and Add Donation look and behave exactly as before.
7. Keyboard: Tab reaches both notice buttons with visible focus.
