Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-11.

# Set Design view fills empty set data only on the flat scene list

**Type:** Bug
**Lane:** 🚨 pending (proposed: Bug, see D1)
**Severity:** 🚨 pending (proposed: Low, see D1)

## Summary

When the Set Design view opens, it checks each scene for missing set data and, if any is missing, saves the whole production with empty set data filled in. It only looks at the older flat scene list. Checked on main 2026-12-23: still true.

What that means today:

- For productions built in Scene Builder (scenes inside acts), it does nothing. Nothing on screen breaks, because every part of Set Design already treats missing set data as empty.
- For an older production that still carries a flat scene list, just opening Set Design saves the production, writing to the flat list. The data contract says to write only the scenes inside acts, and a save nobody asked for is a risk on its own.

Who it affects: Set Design users (set department, admins) on older productions. No visible symptom for Scene Builder productions.

## Steps to Reproduce

Do this only in a test browser profile.

1. Sign in as Admin and open a production built in Scene Builder that has a few scenes, none with set pieces yet.
2. Open the developer console (in Chrome: View > Developer > JavaScript Console) and copy the saved productions with `copy(localStorage.getItem('showsuite_productions'))`, so you can compare later.
3. Open the production's Set Design view, then run the same command again and compare: nothing changed.
4. Now give a test production an older flat scene list, with a scene that has no set data, alongside its acts (the QA plan will include a helper for this). Reload.
5. Open that production's Set Design view without touching anything, and compare the saved productions again.

## Expected Behavior

Opening Set Design writes nothing to the flat scene list. What it does on open follows D2.

## Actual Behavior

Step 5: the production was saved just by opening Set Design, with set data added to the flat scene list. Step 3: nothing is filled in on scenes inside acts.

## Acceptance Criteria

- [ ] Opening Set Design never writes to the flat scene list.
- [ ] Opening Set Design on any production behaves as decided in D2.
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

## Open Items

🚨 DECISION REQUIRED (D1)
Question: Confirm the lane and severity.
Option A: Bug, Low. It breaks the data contract's write rule, but nobody sees a symptom.
Option B: Backlog Candidate (parked). Valid, but not worth a slot while bigger items wait.
Recommendation: Option A, kept last in the order. It's a small change, and it removes a save nobody asked for.
Needs input from: Product Owner and Stakeholder
Blocks: Gate

🚨 DECISION REQUIRED (D2)
Question: What should Set Design do on open when a scene has no set data?
Option A: Nothing. Don't save on open; the screens already treat missing set data as empty.
Option B: Fill in empty set data on scenes inside acts and save, as the current code means to.
Recommendation: Option A. No save on open means no surprise writes, and nothing on screen needs the filled-in data.
Needs input from: Product Owner (Tech Lead for boundary cases)
Blocks: Gate

## Revision Log
2026-12-23 | All | Ticket written from source note; checked against main (still true; no visible symptom for Scene Builder productions) | Jeremy asked for the write-up
