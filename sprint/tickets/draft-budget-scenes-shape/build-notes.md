# Build notes: Budget cost totals empty when scenes live under acts

Built 2026-12-11 from `brief.md` on `ticket/budget-scenes-shape`.

## Files changed

- `src/services/budgetService.js`
- `src/components/budget/ProductionBudgetManager.jsx`
- `src/components/budget/DepartmentsBudget.jsx`

No new files, no new script tags, no new localStorage keys, no change to the shape of `showsuite_production_budgets` or `showsuite_productions`.

## Which toast renders

Confirmed in the browser (`index.html`, Production Budget, Sync Costs): `window.showToast` is the inline fallback in `index.html` (plain coloured box, top right, 3 seconds). `ToastNotification.jsx` is not loaded. No toast changes were made.

## Root causes found (brief rule 35)

Both confirmed by running `main`'s `budgetService.js` against the same steps.

- **M9 (figures crossing productions):** every new budget was made with `{ ...DEFAULT_BUDGET_STRUCTURE }`, a shallow copy, so all new budgets shared one `departments` object. The sync wrote `spent` into it, so the next new production started with the previous one's Spent (on `main`: a new production showed Props spent $25). Fix: `createDefaultBudget()` makes a deep copy everywhere a default is used.
- **G8 (blank tabs):** `updateProductionBudget` spread `budgets[productionId]`, which is missing when the saved data can't be read. Typing a total produced a budget with no `departments`, the Departments tab crashed on `budget.departments[...]`, and on `main` that broken budget was saved over the real data. Fix: fall back to `createDefaultBudget()`; the storage guard stops the save.

## How it works

- **Guard:** `loadBudgets()` sets a failed-load flag when the stored value can't be read, can't be parsed, or isn't a plain object (`[]`, `42`, `null`). A missing key is not a failure. While the flag is set, `saveBudgets()` returns false without touching storage. Each later successful read clears it.
- **Guard state for the screen:** `budgetService.getStorageStatus()` returns `{ loadFailed, failedSaves }`. `budgetService.getRefusedSaveMessage(failedSavesBefore)` returns C4 when the flag is set, the C4 fallback when a save failed since `failedSavesBefore` (storage full), or null.
- **Sync:** `syncDepartmentCosts()` now returns `{ budget, outcome, scenesWithCosts }`. It reads productions and budgets before any write. Scenes come from `acts[].scenes[]`, falling back to the flat `scenes[]` only when the acts hold none. Costs are summed in whole cents.
- **Messages:** `loadBudget('open')` (mount) and `loadBudget('sync')` (Sync Costs) are the only calls that show a sync message. Every `onRefresh` call passes no mode and stays silent.
- **C4:** Add Item, Delete and the template menu wrap their saves in `runBudgetSave()`. Save & Close re-reads the budget data and, if the guard is set, shows C4 and closes through `onClose`.

## Differs from the brief

- **Sync when browser storage is full:** the brief has no row for this. The sync returns `save_failed` and shows no message, so it never claims success for a save that failed. Raise with the Product Owner if a message is wanted.
- **Productions seed on first load:** in a fresh profile the app seeds demo productions on first load and replaces whatever is in `showsuite_productions`. Sample data has to be added after the first load. Pre-existing; not changed.

## Verified

- 18 service checks run in Node against an in-memory localStorage with sample data: act scenes, flat fallback, mixed shapes, empty acts, $0.10 + $0.20 = $0.30, line item plus scene costs, M9, guard with `{broken`, `[]`, `42`, `null` (byte-for-byte), both stores unreadable, production unreadable, first use, not found, storage full fallback.
- In a headless browser on `index.html`: no message on open with valid data; "Synced costs from 1 scene."; C1c info on an empty production; $0 on a no-scenes production opened next; C3 on open and Sync Costs; typing a total under the guard keeps all 10 department cards; template menu by keyboard shows one C4 then "Set a total budget first"; Add Item and delete under the guard show C4 with storage unchanged; restored item still there; Cancel shows nothing; C2 with budgets unchanged; C3 only when both are unreadable; Save & Close under the guard shows one C4 and closes, from Productions and from Financial; valid add, delete and Save & Close show today's messages.
- Not run in a browser: storage-full fallback (Node only), C2 on the mount-time sync.
