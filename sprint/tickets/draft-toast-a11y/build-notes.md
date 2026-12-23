# Build Notes: Toast messages signal type by colour alone and are not announced

Branch `ticket/toast-a11y`, built directly in the app (no separate prototype).

## What changed
- `index.html`: the toast script is rewritten. Messages stack top right (newest on top), on a dark card (velvet `#1c1413`, parchment text, gold-dim border) in both themes, with a coloured left edge, an icon and a type word. Two hidden live regions (polite and assertive) carry the announcements. Errors stay until dismissed; others stay 6 to 15 seconds by length (never less than a duration a caller passes) and pause on hover or focus. Each has a 28 by 28px dismiss button with the ghost-glow focus ring. Reduced motion removes the fade. Leading emoji are stripped.
- `ProductionBudgetManager.jsx`: Save & Close no longer shows its own "Budget saved"; the opening page's message is the only one.
- `BudgetOverview.jsx`: the 🔄 on Sync Costs is `aria-hidden`.

## Differs from the brief or ticket
- Escape dismisses the newest message only when focus is in a message or on the page itself, so pressing Escape inside a dialog closes the dialog and not a message too.
- Status colours not in `design-system.md`: success `#6fcf8e` (9.49:1 on velvet), error `#f08a8a` (7.51:1), info `#8ab4f8` (8.60:1). Warning uses brand gold `#c9a14a` (7.49:1).
- `index.production.html` has no toast script at all (known drift, not deployed), so nothing was added there.
