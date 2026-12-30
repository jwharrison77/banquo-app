# Donor portal swaps out whole when saved productions can't be read

Lane: Bug. Severity: Medium. Second batch of the follow-up started in "Dashboards swap out whole when saved productions can't be read" (D2 option B). Jeremy said yes to the donor portal next, 2026-12-30.

## Problem

While the saved productions can't be read, the whole donor portal and its giving form are replaced by the limited recovery message, so a donor can't see their giving history or give, though neither uses productions.

## Business rules

1. The donor portal stays up. Its notice (C1) sits above every tab, with Try Again only (no download, as on the limited recovery message today). Try Again with readable data reloads the portal with no leftover note; otherwise it says the existing "Checked again..." line.
2. The Upcoming Shows count, the Upcoming Shows list and the Events & Shows tab show C2. The count shows "Not available", never 0.
3. The gift form still records General Support and Restricted gifts. Picking Support a Production shows C3 and saves nothing.
4. Nothing writes to productions data. No new key.

## Copy (approved by Jeremy as written, 2026-12-30)

C1:
> Couldn't read the saved productions, so upcoming shows are hidden. Nothing was changed or deleted. Your giving history, profile and documents still work, and you can still give.

C2 (existing):
> Not available while productions can't be read.

C3:
> Gifts to a specific production can't be made right now. You can still choose General Support or Restricted Gift.
