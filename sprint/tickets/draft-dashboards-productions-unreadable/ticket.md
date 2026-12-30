# Dashboards swap out whole when saved productions can't be read

Lane: Bug. Severity: Medium (carried from the parent ticket, D1 2026-12-15).

Follow-up to "Screens that read saved productions on their own don't handle unreadable data" (its Out of Scope, D2 option B). Backlog To do item 1.

## Problem

While the saved productions can't be read, the main dashboard, the Board Dashboard and the Add Donation form are replaced in full by the productions recovery message. Staff can't log a donation from the dashboard and the board can't see donations or runway, though none of those use productions.

## Scope (D2, 2026-12-30: Jeremy picked dashboards first)

- Main dashboard (admin, super admin, venue manager)
- Board Dashboard (board member, accounting manager)
- Add Donation form opened from the main dashboard

Department dashboard, donor portal and actor portal stay as they are (later batches).

## Business rules

1. While productions can't be read, these screens stay up. Only their productions parts show a note. Donations, donors, actor roster, quick actions, runway, financial summary and board members work as today.
2. A notice at the top of each dashboard (C1) carries Download Productions Data and Try Again, same behavior as the full recovery message. Try Again with readable data reloads the dashboard with no leftover note; with unreadable data it says C4 (existing copy).
3. Every productions spot shows C2 in place of its content and never a false "none": Active Productions count, Upcoming Events (main), Production Budgets widget, Productions at Risk, Active Productions list and Upcoming Shows (Board). Count tiles show "Not available" instead of 0.
4. Add Donation: Unrestricted and Restricted gifts save as today. Picking Production-Specific shows C3 and the form won't save a production-specific gift.
5. Nothing writes to productions data. No new storage key.
6. Runway uses no productions data (checked in runwayService.js, 2026-12-30), so it keeps working.

## Copy (approved by Jeremy as written, 2026-12-30)

C1 (main dashboard):
> Couldn't read the saved productions, so the parts of this dashboard that use them are hidden. Nothing was changed or deleted. Donations, donors and quick actions still work.

C1 (Board Dashboard), last sentence:
> Donations, runway and board members still work.

C2:
> Not available while productions can't be read.

C3:
> Production-specific gifts need the saved productions, which can't be read right now. You can still record this gift as Unrestricted or Restricted.
