Split from "Budget cost totals empty when scenes live under acts" (2026-12-11, Jeremy). Proposed lane: Accessibility & Polish (lane owner to confirm). window.showToast (fallback defined in index.html) signals toast type by colour alone and has no role="status", so screen readers do not announce it. Fix it with a visible icon or text label per type, plus a live region.

Added 2026-12-11 (Jeremy, D6 on the budget ticket):
- Fallback success toast contrast is 3.30:1, below 4.5:1.
- Fallback toast dismisses after 3 seconds, short for longer messages.
- Fallback warning toast contrast is 3.18:1.
- Other budget messages still have emoji in their text.
- The 🔄 emoji is read as part of the Sync Costs button accessible name.

Added 2026-12-11 (Jeremy): error toasts stay until dismissed and are announced right away.

⚠️ Assumption logged 2026-12-11 (Jeremy, from the budget build): Save & Close with valid data shows two "✅ Budget saved" toasts for one save (the Production Budget's own toast plus the Productions view's onSave toast).
