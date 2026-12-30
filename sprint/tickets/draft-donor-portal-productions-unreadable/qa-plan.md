# QA plan

Save the test data first and restore it after. Sign in to the donor portal as a sample donor, then damage productions with `{}` and `not json`, reload.

1. Donor portal Dashboard: notice C1 with Try Again only. Upcoming Shows count "Not available", Upcoming Shows list shows C2. Giving totals and Recent Donations real.
2. Events & Shows tab shows C2. My Profile, Donation History and Documents work.
3. Send a Donation: General Support gift saves and shows. Support a Production shows C3 and Submit saves nothing. Productions data unchanged.
4. Try Again while damaged says "Checked again..."; after restoring productions, Try Again brings shows back with no leftover note.
5. Healthy data: portal looks and behaves as before.
