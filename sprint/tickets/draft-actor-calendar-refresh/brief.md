STATUS: READY FOR BUILD

# Brief: Actor calendar Refresh on unreadable productions

## Goal
Pressing **🔄 Refresh** on the actor's calendar while saved productions can't be read shows the limited recovery surface, the same as changing the production filter.

## Rules
1. Refresh is a user action. While `productionsService.isReadable()` is false, it hands off through `useProductionsRefusal()('display')`, which the actor portal's existing AppErrorBoundary turns into the limited surface.
2. The `actorCalendarUpdated` background refresh is unchanged: it keeps the events already shown.
3. Healthy data: Refresh behaves exactly as today.
4. No new copy. No new storage keys. No layout change.

## Files
- `src/components/actor-portal/ActorPersonalCalendar.jsx` only.

## Out of scope
- The recovery message wording that briefly flips to "Couldn't show this screen" (separate ticket).
