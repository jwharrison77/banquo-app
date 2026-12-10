# HANDOFF block (every agent ends its run with this, exactly)

```
## HANDOFF
Agent: [product-manager | ux-ui | copywriter | qa | delivery-orchestrator]
Ticket: [Ticket Title]
Mode: [draft | refine | fold | spec | copy | gate | release | plan | advise]
Result: [complete | needs-input | blocked | parked]
Next: [ux-ui | copywriter | delivery-orchestrator | qa | none]
Lane: [Bug | Maintenance | Accessibility & Polish | Committed | Backlog Candidate]   (product-manager only)
Has UI surface: [yes | no | unknown]   (product-manager only)
Files written: [paths]

Questions for the Product Owner:
1. [question, with options where possible]

Decisions required:
D[n]: [question] | Owner: [role from roster] | Blocks: [stage]

Copy needed:
C[n]: [what the copy must communicate] | Where: [surface or channel]

Assumptions:
⚠️ [assumption]

Gaps:
❓ [gap]

Parked rationale: [one line, only when Result is parked]
```

Rules:
- Omit an empty section rather than writing "None".
- The full 🚨 DECISION REQUIRED block lives in the file the agent wrote (ticket.md, ux-spec.md, etc.). The HANDOFF lists a one line summary with the same D number.
- D and C numbers are unique per ticket. Read `state.json > next_ids` for the next free number.

## 🚨 DECISION REQUIRED block (used inside files)

```
🚨 DECISION REQUIRED (D[n])
Question: [the exact open question]
Option A: [description]
Option B: [description]
Recommendation: [if there is one, and why]
Needs input from: [role from roster]
Blocks: [what cannot proceed until this is answered]
```
