# Implementation Brief: Board Dashboard budget line

## Feature
Board Dashboard over-budget colour reads only the flat scene list

## Lane
Bug (Medium)

## Product Objective
Each active production on the Board Dashboard shows its Production Budget Total Budget and the same status the Financial page shows, in words, not colour alone.

## Business Rules
1. Figure shown: the Production Budget's Total Budget. No Total Budget (0 or missing) means no budget line, as today.
2. Spending per department is worked out the way the Production Budget shows it after its cost sync on open: scene costs from `acts[].scenes[]`, falling back to the flat `scenes[]` only when the acts hold none, plus the department's own line items; departments with no scene costs use their saved spent.
3. Status, same as the Financial page's Status column: Over Budget when spent is more than the total allocated; Warning when more than 90% is spent; otherwise On Track.
4. Read only: opening the Board Dashboard never creates or changes saved budget or production data.
5. Saved budget data that can't be read shows no budget line (no false status).
6. Status text uses the per-theme status tokens (`--color-danger`, `--color-warning`, `--color-success`), with an icon and the words.

## Acceptance Criteria
See `ticket.md`.

## Files or Areas Likely Affected
- `src/services/budgetService.js`: pull the scene cost sum out of `syncDepartmentCosts` into a shared helper (no behavior change), add read-only `getBudgetStatus(production)`.
- `src/components/BoardDashboard.jsx`: Active Productions budget line.

## Do Not Change
- localStorage keys and data shapes (`overallBudget` stays in storage, unused here).
- `syncDepartmentCosts` behavior, the Production Budget and the Financial page.
- The access check.

## Open Decisions
None.

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change

**STATUS:** READY FOR BUILD
