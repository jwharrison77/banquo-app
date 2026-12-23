# Implementation Brief: Set Design saves on open

## Feature
Set Design view fills empty set data only on the flat scene list

## Lane
Bug (Low)

## Product Objective
Opening Set Design writes nothing. It saves only when someone changes something.

## Business Rules
1. No save to the production when the page opens (D2, Option A). Every Set Design screen already treats missing set data as empty.
2. The tools, supplies and rentals lists save only when they differ from what is stored. An empty list with no saved key stays unsaved.
3. List saves are in try/catch; a failed save shows the approved save failed message as an error toast.
4. Existing flat scene lists stay as they are (no migration).

## Files or Areas Likely Affected
- `src/components/production/departments/SetDesignView.jsx`: remove the mount effect that fills `production.scenes[]` and saves; guard the three list save effects.

## Do Not Change
- localStorage keys and shapes (`showsuite_productions`, `tools_inventory_<id>`, `consumables_inventory_<id>`, `rentals_<id>`).
- Every save on a real edit (pieces, construction, lists).
- Layout and wording, apart from the new error toast.

## Copy
> Couldn't save this list. Your browser storage may be full. Export a backup from Settings, Data Management, then try again.

(From the approved "Error, save failed" snippet, with "cue" changed to "list".)

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change

**STATUS:** READY FOR BUILD
