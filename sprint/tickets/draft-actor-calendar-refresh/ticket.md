Requirements current as of 2026-12-21. Reflects all decisions through 2026-12-21.

# Actor calendar Refresh does nothing while saved productions can't be read

**Type:** Bug
**Lane:** Bug
**Severity:** Low

## Summary
In the actor portal, when the saved productions are damaged, pressing **🔄 Refresh** on the actor's calendar does nothing. The calendar keeps showing what it loaded earlier and no message appears, so the actor can believe the calendar is up to date when it isn't. Opening the calendar or changing its production filter already shows the recovery message; Refresh should too.

## Steps to Reproduce
1. Sign in to the actor portal and open **Calendar**.
2. Damage the saved productions (in testing: set `showsuite_productions` to `{broken`).
3. Press **🔄 Refresh**.

## Expected Behavior
The limited recovery message ("Couldn't read the saved productions") replaces the whole actor portal, as it does when the production filter changes. Focus moves to **Try Again**.

## Actual Behavior
Nothing visible happens. The old events stay on screen with no message.

## Acceptance Criteria
- [ ] With damaged data, pressing Refresh shows the limited recovery message over the actor portal.
- [ ] Focus lands on **Try Again** when Refresh had focus.
- [ ] With healthy data, Refresh reloads the calendar as before, with no message.
- [ ] A refresh the actor didn't start (the calendar update after accepting an invitation) still keeps the events already shown while data is damaged. No change there.
- [ ] Fixing the data and pressing **Try Again** brings the calendar back.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified.
- **Data and reporting:** Reads only. Nothing is written.
- **Integrations:** No impact identified.

## Regression Note
Not a regression. The earlier fix covered opening the calendar and changing the filter; Refresh shared the background refresh path, which keeps old events on purpose.

## Open Items
⚠️ Assumption: Lane Bug, severity Low (same lane as the parent fix; Refresh gives no sign that anything is wrong, but nothing is lost). The Product Owner can change either.

## Revision Log
2026-12-21 | All | Drafted from the parent ticket's QA note | Decided by Jeremy (asked for the task)
