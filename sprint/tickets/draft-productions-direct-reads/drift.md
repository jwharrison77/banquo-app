# Drift check: Screens that read saved productions on their own don't handle unreadable data

Checked 2026-12-15 against the answers recorded in sprint/decision-log.md, the copy in copy.md and the assumptions and gaps in ux-spec.md, all newer than the previous header line.

| Date | Author | Decision | Reflected in body? | Proposed body edit |
|---|---|---|---|---|
| 2026-12-15 | Jeremy (Product Owner and Stakeholder) | D1: lane Bug, severity Medium | Yes | Done: header Lane and Severity, D1 block removed |
| 2026-12-15 | Jeremy (Product Owner) | D2: option A, safety only; C2, C3, C4 dropped | Yes | Done: Summary, Steps, Expected, Actual, Business Rules 4, 6, 7, 9, Acceptance Criteria, Impact Checks, Business Impact, Edge Cases and Dependencies narrowed; options B and C moved to Out of Scope and Related as follow-up candidates; D2 block and C2 to C4 removed |
| 2026-12-15 | copywriter (copy.md) | C1 text and variant, with surface assumptions | Yes | Done: main text in User Facing Copy; variant and copywriter's assumptions removed once settled by D3 and ux-spec |
| 2026-12-15 | Jeremy (Product Owner) | D3: C1 approved as written, shown as an error toast and in the recovery message's status line; reload variant not used | Yes | Done: User Facing Copy marked approved, variant removed, Business Rule 3 states the two surfaces, C1 approval gap removed from Open Items |
| 2026-12-15 | Jeremy (Product Owner) | D4: include Props, Set Design and Wardrobe saves, same pattern, no new copy | Yes | Done: Summary, Steps 6, Actual, Business Rule 2 (with ⚠️ Assumption that file imports count), Acceptance Criteria, Impact Checks, Business Impact, Evidence, Edge Cases; Related "Set Design view fills empty set data only on the flat scene list" added |
| 2026-12-15 | ux-ui (ux-spec.md) | Assumptions confirming the PM's open assumptions: C1 surfaces, screen replaced after a refusal, once per refusal, Messages clean-up exception, Manage with no C1, actor portal on load and sidebar choice with open pages kept, Actors tab panel only, Board Dashboard and Financial on any display, calendar filter, break-even "not found" unchanged | Yes | Done: folded as Business Rules 1, 2, 3, 5, 6 and 8; matching ⚠️ Assumptions removed from Open Items |
| 2026-12-15 | ux-ui (ux-spec.md) | Focus rule when the recovery message replaces content | Yes | Done: new Business Rule 12 and Accessibility acceptance criteria |
| 2026-12-15 | ux-ui (ux-spec.md) | Non-blocking gaps: Create New Production "try again" text; actor portal sidebar not keyboard reachable | Yes | Done: both under Out of Scope and Related as follow-up candidates |

Body aligned through 2026-12-15.
