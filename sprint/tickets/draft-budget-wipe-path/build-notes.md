# Build Notes: Budget edits that look saved but aren't

Branch: `ticket/budget-unsaved-notice` (off main 1ad95a1, after PR 24).

## Changed
- `src/components/budget/ProductionBudgetManager.jsx`
  - `budgetUnreadable` read from `budgetService.getStorageStatus().loadFailed` on each render (the summary call just before it re-reads saved budgets, so it is current).
  - Notice C1 under the header, `role="alert"`, ⚠ icon (hidden from screen readers) plus heading and body text, warning surface and a warning left border.
  - Footer shows "Last updated: not available" while unreadable.
  - `showSyncMessage`: new branch for outcome `save_failed` on Sync Costs only, using the existing storage-full line.

## Differs from the brief
Nothing.

## Notes
- Edited figures still show on screen until the budget is closed; the notice covers that, per the ticket's scope.
- Not tested in a browser here (no browser in the cloud session). JSX compiles with `@babel/preset-react`. QA runs in Jeremy's Chrome.
