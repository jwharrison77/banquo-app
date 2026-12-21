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

## QA results (2026-12-21)

Run by Claude in Jeremy's Chrome ("Browser 2", the testing profile; he entered the access code) at http://localhost:8080, his Mac on `ticket/recovery-message-wording` at de1d64d. Sample productions only.

- W1 to W6 all passed. After the data came back, both a real click on the page and the window focus redraw left the productions message (and the refused save line) in place, with no extra pop-up. Try Again brought Dashboard and Productions back; the refused title change was not saved. Try Again while still damaged said "Checked again...".
- Regression: Dashboard, Productions, Contacts and Financial open normally with healthy data.
- Sample data put back exactly as before; the temporary backup key was removed.
