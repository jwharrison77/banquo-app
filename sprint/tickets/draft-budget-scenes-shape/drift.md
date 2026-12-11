# Drift check: Budget cost totals empty when scenes live under acts

Checked 2026-12-11 against decisions in `sprint/decision-log.md` and answers in `state.json` newer than the previous header line (2026-12-10).

| Date | Author | Decision | Reflected in body? | Proposed body edit |
|---|---|---|---|---|
| 2026-12-11 | Jeremy (Product Owner) | D1: Lane is Bug | Yes | None. Lane line updated, D1 block removed |
| 2026-12-11 | Jeremy (Product Owner) | D2: Production Budget cost sync only; Board Dashboard and Set Design are separate Bug tickets, Board Dashboard first | Yes | None. Out of Scope and Related section added, D2 block removed |
| 2026-12-11 | Jeremy (Product Owner) | Sync Costs message fix in scope (overrides former Business Rule 9) | Yes | None. Business Rules 9 to 11, Approved Copy, Acceptance Criteria and Impact Checks updated |
| 2026-12-11 | Jeremy (Product Owner) | Acts first, flat-list fallback when no scenes in acts (Business Rule 2 explicit) | Yes | None. Business Rules 1 and 2 and Acceptance Criteria updated |
| 2026-12-11 | Jeremy (Product Owner) | Severity High | Yes | None. Assumption removed |
| 2026-12-11 | copywriter | C1 copy (C1a, C1b, C1c) | Yes | None. Pasted under Approved Copy |
| 2026-12-11 | Jeremy (Product Owner) | D3: C1c wording accepted, including "Add costs in a department, such as Props or Lighting" | Yes | None. Copy assumption removed from Approved Copy and Open Items |
| 2026-12-11 | Jeremy (Product Owner) | D4: {count} is scenes with at least one cost above $0.00; nothing found uses the info message type; no emoji in message text | Yes | None. Firm in Business Rule 9 (info type now named explicitly) and Acceptance Criteria |
| 2026-12-11 | Jeremy (Product Owner) | D5: No toast component changes in this ticket; build confirms which toast renders and records it in build notes; toast fix is a separate Accessibility & Polish ticket | Yes | None. Fallback toast gap removed from Open Items; decision and related ticket "Toast messages signal type by colour alone and are not announced" added to Out of Scope and Related |
| 2026-12-11 | Jeremy (Product Owner) | D6: Fallback toast 3.30:1 success contrast and 3s timeout accepted; moved to the toast ticket with warning 3.18:1, emoji in other budget messages, 🔄 in the Sync Costs button name, and error toasts staying until dismissed and announced right away | Yes | None. Listed under the toast ticket in Out of Scope and Related |
| 2026-12-11 | Jeremy (Product Owner) | D7: A failed production read shows the C2 error (replaces Business Rule 11's silent assumption) | Yes | None. Business Rule 11 rewritten; silent assumption removed |
| 2026-12-11 | Jeremy (Product Owner) | D8: C2 and C3 also show on the automatic sync at open; success and nothing found stay silent on open | Yes | None. Business Rule 10 rewritten; Acceptance Criteria and Impact Checks updated |
| 2026-12-11 | Jeremy (Product Owner) | D9 and D10: Saved budget data guard covering every writer; stored value byte-for-byte untouched; read before write order | Yes | None. Business Rules 12 and 13 added, reflected by behavioral outcome; implementation detail (guard placed where every budget save passes) stays in the decision for the brief |
| 2026-12-11 | Jeremy (Product Owner) | D11: C3 only when both reads fail; C3 omits "Budget figures are unchanged" | Yes | None. Business Rules 14 and 15 added |
| 2026-12-11 | copywriter | C2 and C3 copy | Yes | None. Pasted under Approved Copy |
| 2026-12-11 | Jeremy (Product Owner) | Related tickets: "Unreadable budget data may be overwritten with a blank budget" (rescoped to browser verification plus a blocked-edit message) and "Data Management full backup calls an undefined productions method" | Yes | None. Added to Out of Scope and Related |
| 2026-12-11 | Jeremy (Product Owner) | D12: when a save is refused, Save & Close and Auto Allocate show C4 instead of "Budget saved" / "Budget split evenly", and neither parent screen shows "Budget saved" or "Budget updated" with it; C4 fallback line when a guard refusal can't be told from storage full; persistent notice and wrong "Last updated" time stay in the budget-wipe ticket | Yes | None. Business Rules 17 and 18 added, Business Rule 13 assumption narrowed, Acceptance Criteria, Impact Checks, Edge Cases and Out of Scope and Related updated |
| 2026-12-11 | Jeremy (Product Owner) | D13: only the mount-time sync counts as "on open" (Auto Allocate reload silent); each sync returns its outcome to the screen | Yes | None. Firm sub-rule under Business Rule 10; Business Rule 16 added, stated by behavioral outcome |
| 2026-12-11 | Jeremy (Product Owner) | D14: scope frozen | Yes | None. Line added at the top of Out of Scope and Related; later findings carried as ⚠️ Assumptions on the budget-wipe ticket |
| 2026-12-11 | copywriter | C4 copy with fallback line | Yes | None. Pasted under Approved Copy; copywriter's assumptions folded into Business Rule 17, Evidence and the budget-wipe ticket entry |

Body aligned through 2026-12-11.

Notes for the Conductor (outside the ticket body):

- `ux-spec.md` was not edited (per instruction) and is now behind the body: its D12 block is still shown as open, its Gap about the "Budget saved" and "Budget split evenly" toasts is now in this ticket (Business Rules 17 and 18), its two assumptions are now firm (D13), and its Scope, Screens and States, and Copy Slots lack C4.
- One new finding from reading the code is recorded as ⚠️ Unverified in Evidence and as an assumption on the budget-wipe ticket, not raised as a decision (D14): after a refused Auto Allocate, the reloaded figures may still show the split allocations rather than $0 defaults. C4 stays true, so this ticket does not ship a false result.
