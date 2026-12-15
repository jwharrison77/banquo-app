# Drift check: App goes to a black screen when saved productions can't be read

Checked 2026-12-14 against answers in `state.json`, `copy.md` and the Conductor's fold request, all dated 2026-12-14 (same day as the draft header line).

| Date | Author | Decision | Reflected in body? | Proposed body edit |
|---|---|---|---|---|
| 2026-12-14 | Jeremy (Product Owner) | D2: App-level fix only (App read, app-wide recovery surface showing C1 when productions are the cause, shared productions save refuses while unreadable); the ~40 direct reads become one follow-up ticket | Yes | None. Scope paragraph added to Summary; Business Rules 4 to 6 and Out of Scope and Related updated; D2 block removed |
| 2026-12-14 | Jeremy (Product Owner) | D3: Message, Try Again and a restore pointer, plus a download of the damaged data that writes nothing | Yes | None. Business Rules 6, 10 and 12, Acceptance Criteria (Recovery), Impact Checks and Dependencies updated; D3 block removed |
| 2026-12-14 | copywriter | C1, C1a, C1b, downloaded file name and C2 | Yes | None. Pasted under Copy; copywriter assumptions and gaps added to Open Items for the Product Owner to accept |
| 2026-12-14 | product-manager | D4 raised: who gets the download and restore pointer (permission impact created by D3) | Yes | None. 🚨 D4 block added to Open Items; Business Rule 11 and Impact Checks (Permissions) point to it |
| 2026-12-14 | Jeremy (Product Owner and Stakeholder) | D1: Lane Bug, severity High | Yes | None. Header lane and severity lines confirmed; D1 block and severity assumption removed |
| 2026-12-14 | ux-ui | Spec assumptions: Financial dashboard uses the shared surface, C1a and C1b also in a status line, Try Again status lines, restore pointer as plain text, no-sidebar variants for signed-in actors, download kept when storage is blocked, first-frame flash, Settings sub-screen case, existing button styles | Yes | None. Folded as rules in Business Rules 3, 10 and 11, Edge Cases and Out of Scope and Related (accepted under D5) |
| 2026-12-14 | copywriter | C3, C4 and C5 | Yes | None. Pasted under Copy with their variants and notes |
| 2026-12-14 | Jeremy (Product Owner) | D4: Option B. Only staff see Download Productions Data and the restore pointer; actors and donors see C3 with Try Again only (limited version when signed in as an actor, or on the actor portal or donor portal) | Yes | None. Business Rules 10 and 11, Summary, Expected Behavior, Acceptance Criteria (Recovery) and Impact Checks (Permissions) updated; D4 block removed |
| 2026-12-14 | Jeremy (Product Owner) | D5: All copy (C1, C1a, C1b, C2, C3, C4, C5, file name format) approved as written; copywriter and ux-ui assumptions accepted | Yes | None. Copy section marked approved; accepted assumptions turned into rules and removed from Open Items |

Body aligned through 2026-12-14. No open decisions. ux-spec.md still describes D4 as open; the ticket body (option B) is the source of truth.
