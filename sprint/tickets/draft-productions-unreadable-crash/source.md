Request (Jeremy, 2026-12-14, in the budget totals fix thread): "lets create a task for that"

"That" is the crash found during QA of "Budget cost totals empty when scenes live under acts" (qa-plan.md step P1, run 2026-12-14 in the Banquo QA Chrome profile):

- The QA helper broke the saved productions data on purpose: `qa.corruptP('{broken')`, which writes invalid JSON to the `showsuite_productions` localStorage key.
- On the next refresh the whole Banquo app went to a black screen. The console showed an unprotected `JSON.parse` of `showsuite_productions` in App.jsx (reported at line 1142 of the compiled script), right after the "Loaded app data" log.
- The budget fix's own guards worked (qa.check PASS, no toasts). The crash is in the main app, outside that ticket, and already exists on the live site (banquo.app).

Goal stated by the coordinator from that thread: the app should show a clear "couldn't load your productions" message with a way to recover instead of crashing, without overwriting the damaged data.

Facts found by code reading on 2026-12-14 (main at e56ccc3), not yet verified in a browser:

1. `src/app/App.jsx` line 902: the `/messages` route passes `productions: JSON.parse(localStorage.getItem('showsuite_productions') || '[]')` as a child expression. JSX children are evaluated on every render of App, whatever the current route, so invalid JSON in that key throws during App's render on every page. This is very likely the black screen.
2. There is no app-level Error Boundary. The only one is inside `FinancialDashboard.jsx`. Any render error blanks the whole app.
3. `productionsService.getAll()` (`src/services/productionsService.js`) does `JSON.parse` with no try/catch. Its write methods (create, update, delete) read through getAll first.
4. About 40 other places parse `showsuite_productions` directly without try/catch (for example `SceneBuilder.jsx`, `ProductionsView.jsx`, `BoardDashboard.jsx`, `DepartmentDashboard.jsx`, `breakEvenService.js`, `MessagesView.jsx`). Several read then write the key back. `actorsService.js` and `App.jsx` line 93 already use a safe read.
5. Related draft ticket already in the folder: "draft-backup-loadproductions" (Settings full backup calls a productionsService.loadProductions() that does not seem to exist).
