# Build notes: App goes to a black screen when saved productions can't be read

Built 2026-12-14 from `brief.md` on branch `ticket/productions-unreadable-crash` (from main at e56ccc3). Prototype stage skipped: the real fix was built directly, as on "Budget cost totals empty when scenes live under acts".

## Files changed

- `src/services/productionsService.js`: new `isReadable()`. `getAll()` throws `ProductionsUnreadableError` while the stored value is invalid JSON, not a list, or storage can't be reached. Missing or empty value still reads as no productions. `create`, `update`, `updateProduction` and `delete` all call `getAll()` before any `setItem`, so they stop before writing. Never cached.
- `src/utils/dataInitializer.js`: `initializeSampleData()` skips the whole first-run seed while productions are present but unreadable (the brief's smallest option). `seedAllDemoData()` and `forceResetDemoData()` (Restore Demo Data) unchanged.
- `src/components/AppRecovery.jsx` (new): `window.AppRecoverySurface` (C1 full and limited, C2, C1a, C1b, C4, C5, download) and `window.AppErrorBoundary` (class boundary, resets on `resetKey`, decides C1 or C2 by checking the stored value when it renders). Writes nothing to localStorage.
- `src/app/App.jsx`: Messages route no longer parses productions inline; while unreadable it shows the surface in C1 mode, and Try Again re-renders App. The `<Switch>` inside `<main>` is wrapped in `AppErrorBoundary` keyed on the route path. `<main>` has `tabIndex={-1}` so focus can move there after recovery.
- `src/components/FinancialDashboard.jsx`: its own boundary (raw error text, Go to Dashboard, "Your data is unchanged") removed; it now uses the shared `AppErrorBoundary`.
- `index.html`, `index.production.html`: script tag for `AppRecovery.jsx` added before `FinancialDashboard.jsx` (and so before `App.jsx`).
- `style.css`: 2px focus ring on `.recovery-surface` buttons only (ghost-glow on dark, crimson on light).

## Differences from the brief

- None in behavior. Limited C1 also keeps paragraph 3 (sidebar line) unless the role is `actor`, as the States table says.
- C5 shows only when a C2 Try Again fails again. If Try Again on C1 finds productions readable but the screen then fails for another reason, C2 shows with an empty status line.

## Checks run in the cloud workspace

- Syntax: all five changed scripts parse as JSX.
- Service and first-run seed (Node, fake localStorage): with `{broken`, `{}` and `42`, `getAll()` throws, create, update and delete are refused, and the first-run seed leaves the stored value byte for byte, with and without saved contacts. With no stored value, first-run seeding works as before. With a readable list, everything works as before.
- Not run here: a real browser. The cloud workspace could not download a browser. Manual QA in the Banquo QA Chrome profile covers the screens.

## Known limits (follow-up ticket)

- About 40 direct reads of `showsuite_productions` are unchanged. Those that throw while rendering now reach the boundary and show C1. Those in click handlers still fail silently with a console error and save nothing.

## Changes after the QA plan review (2026-12-14)

- The surface's key now includes the route path, so moving to another page that also shows C1 starts with an empty status line (QA E9).
- After a C2 Try Again that fails again, keyboard focus goes back to Try Again instead of dropping to the page (QA G1, A4).
- Copy uses straight apostrophes, matching the approved copy and the budget ticket's messages.

## Automated QA results (2026-12-15)

Run by Claude Code on Jeremy's Mac in a fresh headless browser against http://localhost:8080 at 89b0b62.

- Every scriptable row passed except A2.
- A2 failed: after Enter on a sidebar link, focus goes to the start of the page. The same happens with healthy data (the sidebar redraws on route change), so this fix did not cause it. Jeremy decided to log it separately (D6).
- Plan corrections, no code change: A7 the Download button in the light theme is dark red with white text, not violet. H9 Select Backup File stays disabled until the overwrite box is ticked. R4 P2 needs a budget already opened once, or the first open saves a new blank budget (normal first use).
- E8 showed a console error from Scene Builder's own save while productions are unreadable. Covered by the follow-up on the ~40 direct reads.
- Still manual: A5 VoiceOver, A1 and A7 focus ring look in both themes, A8 real browser zoom, A9, H4 open the downloaded file, H5 Chrome's multiple downloads prompt, R1 and R5 visual look.

## Follow-up candidates

- Keyboard focus jumps to the start of the page after choosing a sidebar link (QA A2, D6). Proposed lane: Accessibility & Polish. Lane to be confirmed by the lane owner.
- About 40 direct reads of `showsuite_productions` (see Known limits).
