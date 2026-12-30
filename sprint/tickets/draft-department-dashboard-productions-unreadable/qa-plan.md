# QA plan

Save the test data first and restore it after. Open the department dashboard as a department role (for example Props), damage productions with `{}` and `not json`, reload.

1. Page loads with title, notice with Download Productions Data and Try Again; counts say "Not available"; every panel shows C2; Alerts doesn't say everything looks good.
2. Try Again while damaged says "Checked again..."; after restoring productions, Try Again shows the real counts and panels.
3. Healthy data: dashboard looks and behaves as before.
