# Implementation Brief: Cost data counts match the spent figure

## Lane
Bug (Low)

## Business Rules
1. One read only helper, `budgetService.countItemsWithCost(production, department)`, returns `{ total, withCost }` from the same scene lists as the spent figure, in both scene shapes.
2. An item has cost data when its cost is filled in with a number, $0 included.

## Files Affected
- `src/services/budgetService.js`: shared `getSceneCostLists`, `countItemsWithCost`.
- `LightingView.jsx`, `SoundDepartmentView.jsx`, `WardrobeView.jsx`: budget card counts.

## Do Not Change
- Spent math, localStorage keys and shapes, Props and Set Design counts.

**STATUS:** READY FOR BUILD
