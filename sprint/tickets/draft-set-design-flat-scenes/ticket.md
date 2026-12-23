Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Set Design view fills empty set data only on the flat scene list

**Type:** Bug
**Lane:** Bug (D1)
**Severity:** Low (D1)

## Summary

When the Set Design view opens, it checks each scene for missing set data and, if any is missing, saves the whole production with empty set data filled in. It only looks at the older flat scene list. Checked on main 2026-12-23: still true.

What that means today:

- For productions built in Scene Builder (scenes inside acts), it does nothing. Nothing on screen breaks, because every part of Set Design already treats missing set data as empty.
- For an older production that still carries a flat scene list, just opening Set Design saves the production, writing to the flat list. The data contract says to write only the scenes inside acts, and a save nobody asked for is a risk on its own.

Found on 2026-12-23 while checking: opening Set Design also rewrites the production's tools, supplies and rentals lists (`tools_inventory_<id>`, `consumables_inventory_<id>`, `rentals_<id>`) every time, and creates them as empty lists if they were never saved. Folded in at Jeremy's yes (D2).

Who it affects: Set Design users (set department, admins) on older productions. No visible symptom for Scene Builder productions.

## Steps to Reproduce

Do this only in a test browser profile.

1. Sign in as Admin and open a production built in Scene Builder that has a few scenes, none with set pieces yet.
2. Open the developer console (in Chrome: View > Developer > JavaScript Console) and copy the saved productions with `copy(localStorage.getItem('showsuite_productions'))`, so you can compare later.
3. Open the production's Set Design view, then run the same command again and compare: nothing changed.
4. Now give a test production an older flat scene list, with a scene that has no set data, alongside its acts (the QA plan will include a helper for this). Reload.
5. Open that production's Set Design view without touching anything, and compare the saved productions again.

## Expected Behavior

Opening Set Design writes nothing at all. Set data, and the tools, supplies and rentals lists, save only when someone changes them.

## Actual Behavior

Step 5: the production was saved just by opening Set Design, with set data added to the flat scene list. Step 3: nothing is filled in on scenes inside acts.

## Acceptance Criteria

- [ ] Opening Set Design never writes to the flat scene list.
- [ ] Opening Set Design on any production saves nothing to the production (D2, Option A).
- [ ] Opening Set Design doesn't write or create the tools, supplies or rentals lists. Adding, changing or deleting an entry in one of them still saves it.
- [ ] If a list can't be saved (for example, storage full), an error message says so instead of the screen breaking:
  > Couldn't save this list. Your browser storage may be full. Export a backup from Settings, Data Management, then try again.
- [ ] Every Set Design screen (scene list, piece list, schedule, filters, cost summary) still works when a scene has no set data.
- [ ] While saved productions can't be read, opening Set Design writes nothing (as today since "Screens that read saved productions on their own don't handle unreadable data").

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified.
- **Data and reporting:** Removes or narrows a save that happens on open. No key renamed, removed or reshaped; existing flat lists are left as they are.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: older flat scene lists already in storage are left untouched. Moving them into acts needs a Committed ticket (data contract).
- This was split from "Budget cost totals empty when scenes live under acts" (D2) as a write path, so its risk differs from a read-only total. On a closer look the write only adds empty set data, so the risk is low.

## Decisions

- D1: Bug, Low. Decided by Jeremy, 2026-12-23.
- D2: Option A, nothing on open, including the tools, supplies and rentals lists. Decided by Jeremy, 2026-12-23.

## Revision Log
2026-12-23 | All | Ticket written from source note; checked against main (still true; no visible symptom for Scene Builder productions) | Jeremy asked for the write-up
2026-12-23 | Lane, Summary, Expected, Acceptance Criteria, Decisions | Folded D1 (Bug, Low) and D2 (nothing on open, shop lists included); error copy reuses the approved save failed snippet | Jeremy answered "Yes, go"
