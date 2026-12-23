# Implementation Brief: Toast messages signal type by colour alone and are not announced

## Feature
Toast messages signal type by colour alone and are not announced

## Lane
Accessibility & Polish

## Product Objective
Every pop-up message can be seen, read and heard by everyone, and errors stay until the user is done with them.

## Business Rules
1. The fix goes in the running toast in `index.html`. `ToastNotification.jsx` stays switched off.
2. Each message shows an icon and a word for its type (copy C1), not just colour.
3. Success, info and warning messages are announced politely; errors are announced right away.
4. Errors stay until dismissed. Others stay at least 6 seconds, longer for long messages, and pause while hovered or focused.
5. Every message has a keyboard dismiss button (copy C2). Opening a message never moves focus.
6. Emoji at the start of any message are dropped by the toast itself. Message text in the code doesn't change.
7. Save & Close shows one success message: the page that opened the budget shows it.
8. The Sync Costs emoji is hidden from screen readers.

## Acceptance Criteria
See `ticket.md`.

## Files or Areas Likely Affected
- `index.html` (toast script)
- `src/components/budget/ProductionBudgetManager.jsx` (Save & Close)
- `src/components/budget/BudgetOverview.jsx` (Sync Costs button)

## Do Not Change
- localStorage keys and data.
- The wording of any message.
- `gate.html` and the access check in `index.html`.

## Open Decisions
None.

## Definition of Done
- [ ] Every acceptance criterion passes
- [ ] No new files, no new dependencies

**STATUS:** READY FOR BUILD
