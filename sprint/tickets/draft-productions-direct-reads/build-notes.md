# Build Notes: Screens that read saved productions on their own don't handle unreadable data

Built from `brief.md` on branch `ticket/productions-direct-reads` (off main at 0492e57). Prototype skipped; this is the real fix.

## How it works

- **Hand-off from a click, change or blur:** `window.useProductionsRefusal()` (new, in `AppRecovery.jsx`) returns a function. Calling it with `'save'` or `'display'` throws from a state updater, which runs during render, so the nearest `AppErrorBoundary` catches it. Errors thrown straight from a handler never reach a boundary, which is why these spots failed silently before.
- **Refused save kind:** the boundary keeps the error kind from `getDerivedStateFromError(error)`. `ProductionsSaveRefusedError` shows productions mode with C1 in the status line and one C1 error toast. A `'display'` hand-off shows productions mode with no C1 and no toast.
- **Every save checks first:** each handler listed in the brief calls `window.productionsService.isReadable()` before it changes anything on screen or in storage. When the check fails, it hands off and returns. Nothing is written.
- **Display spots:** Scene Builder cast list, Board Dashboard, `breakEvenService.getStatusForProduction`, `breakEvenService.getAllAtRisk` and `actorsService.getActorStats` now throw `ProductionsUnreadableError` while unreadable, so the nearest boundary shows the recovery message instead of an empty list, zero count or missing warning.
- **Focus rule:** the boundary wraps its content and the surface in `display: contents` divs. `getSnapshotBeforeUpdate` records whether focus was inside the content; if so, focus moves to the surface's first button.

## Files changed

| File | Change |
|---|---|
| `src/components/AppRecovery.jsx` | C1 copy, refused-save kind, `useProductionsRefusal`, toast once on mount, focus rule, reset on a new `resetKey` before render |
| `src/app/App.jsx` | Actor portal: productions list throws on first load, keeps the last list for re-renders the actor didn't start, navigation and the Productions toggle hand off when unreadable |
| `src/components/production/ProductionsView.jsx` | Guard on production save and cast update |
| `src/components/production/SceneBuilder.jsx` | Guard on every save handler (acts, scenes, drag and drop, duplicate, production save); cast list reads through the service |
| `src/components/production/departments/ProductionImagesManager.jsx` | Guard on image save |
| `src/components/production/departments/PropsView.jsx` | Guard on add, field edit, blur save, delete, bulk delete and file import |
| `src/components/production/departments/WardrobeView.jsx` | Same as Props |
| `src/components/production/departments/SetDesignView.jsx` | Guard on field edit, blur save, add, delete and bulk delete |
| `src/components/budget/ProductionBudgetManager.jsx` | Guard on break-even and royalty saves; break-even form only updates after a successful save |
| `src/components/budget/ProductionBudgetsFinancialView.jsx` | **Manage** hands off (display) when unreadable |
| `src/services/breakEvenService.js` | `saveSettings`, `getStatusForProduction`, `getAllAtRisk` throw when unreadable instead of returning "not found" or an empty list |
| `src/services/actorsService.js` | `getActorStats` reads through the service, so it throws when unreadable |
| `src/components/actor-portal/ActorPersonalCalendar.jsx` | Opening the calendar or changing the production filter hands off; a background refresh keeps the events already shown |
| `src/components/ContactsHub.jsx` | Recovery boundary around the Actors tab panel |
| `src/components/BoardDashboard.jsx` | Reads through the service |
| `src/components/MessagesView.jsx` | Audition accept skips the productions clean-up on purpose while unreadable, no message |

No new files, no new storage keys (`npm run keys` gives the same key list), no `sm:`/`md:`/`lg:` modifiers, no new dependencies.

## Differences from the brief

- ⚠️ **Boundary reset moved earlier.** Shipped code cleared the surface in `componentDidUpdate` after a new `resetKey`, which rendered the old surface once more with the new key. With the refused-save toast that would have fired the toast a second time when the user moved to another screen. The reset now happens in `getDerivedStateFromProps`, before render. Same behavior otherwise (checked: failed retry still keeps focus on Try Again with C5, successful retry and navigation still render the screen).
- ⚠️ **Focus when a save runs as you leave a field.** The QA plan found that a refused blur save runs while focus is between elements (on the page body), so the plain check missed it. The boundary now also counts a blur from inside its content in the last half second as focus inside, so focus still lands on the first recovery button.
- ⚠️ **Royalties first load left as is.** When `ProductionBudgetManager` opens, its royalty read is already in try/catch and falls back to the production it was opened with, so it shows real values, not an empty form. Only the saves needed the guard. The window can't open while unreadable anyway: **Manage** now hands off, and the production page shows the recovery message.
- ⚠️ **Financial Manage** keeps its own list lookup after the readability check passes; the check is what decides the hand-off.

## Checks run in the cloud

- Every changed file compiles with the production Babel settings.
- Node and jsdom test (React 18, not committed) with the real `productionsService`, `AppRecovery`, `breakEvenService` and `actorsService`: 47 checks passed. Covers missing, empty, `[]`, `{broken`, `{}`, `42` and healthy data; refused save shows C1 in the status line and exactly one error toast; focus moves to the first surface button, also when the save runs as focus leaves a field, and stays put when focus was outside; stored text stays byte for byte; a display hand-off shows no toast; Try Again recovers once readable; shipped screen-mode retry behavior unchanged.
- Not run: a real browser click-through. That is the QA plan.
