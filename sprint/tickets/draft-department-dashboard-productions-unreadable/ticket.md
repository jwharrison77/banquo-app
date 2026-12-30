# Department dashboard swaps out whole when saved productions can't be read

Lane: Bug. Severity: Medium. Last batch of the follow-up started in "Dashboards swap out whole when saved productions can't be read" (D2 option C part). Jeremy said yes, 2026-12-30.

## Problem

While the saved productions can't be read, the department dashboard is replaced in full by the recovery message when it opens.

## Business rules

1. The page stays up with its title and the staff name. A notice (C1) at the top has Download Productions Data and Try Again, as the full recovery message does for staff. Try Again with readable data loads the dashboard with no leftover note; otherwise it says the existing "Checked again..." line.
2. Every count shows "Not available"; the Budget, Alerts, Upcoming Events and My Productions panels show C2. Alerts never says "No alerts, everything looks good" and its title carries no count. The production and item count line under the title is hidden.
3. Data damaged while the dashboard is already open: a focus refresh keeps the data already shown (unchanged from the earlier ticket).
4. Nothing writes to productions data. No new key.

## Copy (approved by Jeremy as written, 2026-12-30)

C1:
> Couldn't read the saved productions, so this dashboard's items, budget, alerts and events are hidden. Nothing was changed or deleted. Other screens in the sidebar still work.

C2 (existing):
> Not available while productions can't be read.
