# Actor portal swaps out whole when saved productions can't be read

Lane: Bug. Severity: Medium. Third batch of the follow-up started in "Dashboards swap out whole when saved productions can't be read" (D2 option B). Jeremy said yes to the actor portal next, 2026-12-30.

## Problem

While the saved productions can't be read, the whole actor portal (sidebar included) is replaced by the limited recovery message when it loads or the actor picks any sidebar item, so an actor can't read messages, rehearsal notes or resources, though none of those need productions.

## Business rules

1. The actor portal stays up, sidebar and Sign out included. A notice (C1) sits at the top of the content area with Try Again only (no download, as on the limited recovery message today). Try Again with readable data reloads with no leftover note; otherwise it says the existing "Checked again..." line.
2. The sidebar's Productions list, My Productions on the dashboard, the Calendar page and any production page show C2, never "No productions yet" or an empty calendar.
3. Messages, Rehearsal Notes, Resources, the wizards and Edit Profile work as today. Accepting an audition invitation works as today (the production calendar write is skipped, as decided in the earlier ticket).
4. Nothing writes to productions data. No new key. The admin setup preview of the actor portal is unchanged.

## Copy (approved by Jeremy as written, 2026-12-30)

C1:
> Couldn't read the saved productions, so your productions and calendar are hidden. Nothing was changed or deleted. Your messages, rehearsal notes, profile and resources still work.

C2 (existing):
> Not available while productions can't be read.
