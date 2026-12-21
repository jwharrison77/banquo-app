# Build notes

Branch `ticket/actor-calendar-refresh`, off main at f697cfb (PR 16 merge).

## Cause
The Refresh button bumped `refreshKey`, the same signal the background `actorCalendarUpdated` event uses. The effect treats any `refreshKey` change as a background refresh and, while data is unreadable, returns early without a message.

## Change
`ActorPersonalCalendar.jsx`: new `handleRefresh`. If productions are unreadable it calls `refuseProductions('display')`; otherwise it bumps `refreshKey` as before. The button now calls `handleRefresh`. Comment in the effect updated.

## Checks (cloud, not in repo)
- Babel compiles the file.
- jsdom test with React 18 UMD, AppRecovery and the calendar: healthy render, healthy Refresh, damaged background update keeps the calendar, damaged Refresh shows "Couldn't read the saved productions" with Try Again focused. 6 pass on the branch; the 3 damaged Refresh checks fail on main, as expected.

## Differences from the brief
None.
