# Build Notes: Toast messages signal type by colour alone and are not announced

Branch `ticket/toast-a11y`, built directly in the app (no separate prototype).

## What changed
- `index.html`: the toast script is rewritten. Messages stack top right (newest on top), on a dark card (velvet `#1c1413`, parchment text, gold-dim border) in both themes, with a coloured left edge, an icon and a type word. Two hidden live regions (polite and assertive) carry the announcements. Errors stay until dismissed; others stay 6 to 15 seconds by length (never less than a duration a caller passes) and pause on hover or focus. Each has a 28 by 28px dismiss button with the ghost-glow focus ring. Reduced motion removes the fade. Leading emoji are stripped.
- `ProductionBudgetManager.jsx`: Save & Close no longer shows its own "Budget saved"; the opening page's message is the only one.
- `BudgetOverview.jsx`: the 🔄 on Sync Costs is `aria-hidden`.

## Differs from the brief or ticket
- Escape dismisses the newest message only when focus is in a message or on the page itself, so pressing Escape inside a dialog closes the dialog and not a message too.
- Status colours not in `design-system.md`: success `#6fcf8e` (9.49:1 on velvet), error `#f08a8a` (7.51:1), info `#8ab4f8` (8.60:1). Warning uses brand gold `#c9a14a` (7.49:1).
- Each announcement goes in as its own line in the live region (found in QA: several messages shown together only announced the last one).
- `index.production.html` has no toast script at all (known drift, not deployed), so nothing was added there.

## QA results (2026-12-23, Jeremy's test profile Chrome, sample show, data saved and restored)
- H1 pass: Sync Costs shows "Done: Synced costs from 2 scenes." with a check icon; focus stays on the button.
- H2 pass: all four types show their own icon and word, stacked, newest on top (dark and light theme).
- H3 pass: an error stayed over a minute until dismissed.
- H4 pass: short message 6.3s, long message 10.3s, a caller's 2s request still gets 6s.
- H5 pass: hovered message stayed 9s+, left about 6s after the mouse moved off.
- H6 pass: Save & Close on the Productions page shows one "Done: Budget saved". (Financial page path not run; same code.)
- E1 pass: leading emoji dropped; "3 props imported" kept its number.
- E2 fixed in QA: two messages at once were announced as one. Now each gets its own line (checked in the browser).
- A4 pass: Tab reaches the X with a gold focus ring; Enter dismisses.
- A5 pass: Escape on a focused X closes that message and moves focus to the next one; Escape inside the budget dialog leaves messages alone.
- Not run by me: VoiceOver listening (A1 to A3), reduced motion (A6), 200% zoom (A7). The Sync Costs emoji is aria-hidden in the code.
- Seen, not changed: the budget dialog doesn't close on Escape or trap focus (existing behavior). A stack of messages can cover the dialog's top right X until dismissed.
