# Build Notes: Recovery message switches to the general wording when the productions data comes back

Branch: `ticket/recovery-message-wording`, off `main` at f697cfb (PR 16 merged).

## What changed

- `src/components/AppRecovery.jsx`: `AppErrorBoundary` now records which message to show (`productionsMode`) in `getDerivedStateFromError`, when the screen fails, and `render()` reads that instead of re-checking the data on every redraw. One file, 5 lines in, 2 out.

## How it was checked

- In a cloud workspace without a browser: React 18 in jsdom with the real `AppRecovery.jsx`, 13 checks (productions failure then data back then redraw; refused save then data back then redraw; Try Again while still damaged; general failure, failed retry, good retry; general failure then data breaks then retry). The old file fails 3 of them (the reported bug), the new one passes all 13. Test not committed.
- Not yet run in a real browser. That is the QA plan.

## Process note

The repo's product-manager, ux-ui and delivery-orchestrator agents were not run, because this was done in a cloud session where they aren't available. Ticket, brief and QA plan were written directly from the QA follow-up note. No new UI, copy or data.

## Differences from the brief

None.

## File overlap

The Actor calendar Refresh follow-up is being fixed separately. This branch touches only `src/components/AppRecovery.jsx`.
