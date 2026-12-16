# Build Notes: Keyboard focus jumps to the top of the page after choosing a sidebar link

Branch: `ticket/sidebar-focus-jump`, off `main` at 0492e57.

## What changed

- `src/app/App.jsx`: `NavLink` was a component defined inside `App`, so it was a new component type on every render and React rebuilt every sidebar link on each page change. It is now a plain render helper, `renderNavLink(item)`, called directly. Same markup, same classes, same keys. One file, 6 lines in, 5 out.

## How it was checked

- In a cloud workspace without a browser. JSX compiles with Babel's React preset.
- A small stand-in test (React 18, React Router 5.3.4 HashRouter, jsdom) of the old and new pattern: with the old pattern, focus ends on the page body after navigating; with the new one, focus stays on the same link node. Not committed.
- Not yet run in a real browser. That is the QA plan.

## Process note

The product-manager, ux-ui and delivery-orchestrator agents were not run for this ticket, because this work was done in a cloud session where the repo's agents aren't available. The ticket, brief and QA plan were written directly from QA row A2 and decision D6. No new UI, copy or data.

## Differences from the brief

None.

## Known limits

- Sidebar links still use the browser's default focus outline, not the design system's gold ring. Unchanged, logged in the ticket.

## QA results (2026-12-16)

Run by Jeremy on his Mac in the Banquo QA Chrome profile at http://localhost:8080, branch `ticket/sidebar-focus-jump` at 34d5d5f (includes the dark and light mode contrast fix from main).

- All 12 rows passed: H1 to H5, E1, E2, A1, A2 and the three regression checks (mouse clicks, collapse and expand, highlight after reload).
- A2 from "App goes to a black screen when saved productions can't be read" now passes too.
- QA plan note, no code change: the plan's helper lines left a `qa_backup` copy in that browser's storage. Harmless; remove it with `localStorage.removeItem('qa_backup')`.
