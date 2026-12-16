# Implementation Brief: Keyboard focus jumps to the top of the page after choosing a sidebar link

## Feature
Keyboard focus jumps to the top of the page after choosing a sidebar link

## Lane
Accessibility & Polish

## Product Objective
Keyboard users keep their place in the sidebar after choosing a page.

## Business Rules
1. After a sidebar link is chosen, focus stays on that link. No new focus moves are added.
2. Nothing else about the sidebar changes: links, order, labels, highlight, collapse behavior.

## Acceptance Criteria
See `ticket.md`.

## Files or Areas Likely Affected
- `src/app/App.jsx`, the `NavLink` component defined inside `App`.

## Do Not Change
- localStorage keys and data.
- The recovery surface's own focus handling in `src/components/AppRecovery.jsx`.

## Open Decisions
None.

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] Smallest change: the links stop being rebuilt on every page change

**STATUS:** READY FOR BUILD
