# Operating Mode

Edit this file to match what the team is accepting right now. Every agent reads it. If an agent's instructions and this file ever disagree, the agent flags the conflict instead of picking one.

Last updated: 2026-12-30

## Current focus

Desktop-first Phase 1. Finish the in-progress modules and pay down accessibility debt before starting new modules. Backend migration is Phase 2; mobile-first is Phase 3.

## Intake lanes

Every ticket carries exactly one lane. The product-manager agent proposes a lane; the lane owner in `roster.md` confirms it. No agent decides a lane on its own.

| Lane | Meaning | Gets a brief? |
|---|---|---|
| Bug | The product behaves differently than intended | Yes |
| Maintenance | A small improvement inside an existing workflow | Yes |
| Accessibility & Polish | Brings an existing screen up to WCAG 2.2 AA, the design system or the copy standards without changing behavior | Yes |
| Committed | A larger item the team has explicitly approved | Yes |
| Backlog Candidate | Valid, but not accepted right now | No, it is Parked |

### Committed initiatives (approved list)

- Props: enhanced CSV import
- Calendar: audition and rehearsal scheduling
- Board tools
- Cloud saving with Supabase: sign in and saved data that work on any device (approved by Jeremy, 2026-12-30). Built in steps; see `sprint/tickets/draft-cloud-staff-sign-in/`.

### Signals that an item may not be small

Agents flag these but never decide size: a new screen or module, a new integration, a new outbound communication type, pricing or billing logic changes, permission model changes, or work that spans several workflows.

## Capacity

Developers available: 1 (Jeremy, building with Claude Code)

When capacity is small, agents weigh retest burden heavily and the orchestrator calls out when the in flight queue is overloaded.

## In flight work

Tickets already in development stay in play unless the pause owner in `roster.md` pauses them. Agents do not re-gate in flight work.
