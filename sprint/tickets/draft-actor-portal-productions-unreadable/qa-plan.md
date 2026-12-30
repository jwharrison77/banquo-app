# QA plan

Save the test data first and restore it after. Open the actor portal as a sample actor, then damage productions with `{}` and `not json`, reload.

1. Portal loads with sidebar, notice C1 with Try Again only. Dashboard: rehearsal notes and profile completion show; My Productions shows C2.
2. Sidebar Productions expands and shows C2. Calendar page shows C2. Messages, Resources and Rehearsal Notes open.
3. Try Again while damaged says "Checked again..."; after restoring productions, Try Again shows the real productions with no leftover note.
4. Healthy data: portal looks and behaves as before, productions list and calendar work.
