# How the Claude Agile Team Works

## The idea

A small Agile team, played by specialized agents, with one human (the Product Owner) making every real decision. Each agent does one job well and hands off in a fixed format, so nothing gets lost between roles and nobody quietly decides something they do not own.

## Roles

| Agent | Owns | Never decides |
|---|---|---|
| Conductor (main session) | Routing, state, asking the user, external writes, building prototypes | Anything a ticket says |
| product-manager | WHAT the system must do: tickets, business rules, acceptance criteria, impact checks | Implementation, size, lane, feasibility |
| ux-ui | HOW it looks and behaves: flows, states, layout, accessibility | Business rules, final wording |
| copywriter | HOW it is said: microcopy, errors, empty states, release notes | What the message must communicate, where it appears |
| delivery-orchestrator | WHETHER it is ready: the gate checklist and the Implementation Brief | Scope, design, feasibility |
| qa | WHETHER it works: test plans, testability review, triage | Fixes, priority, lane |

## Pipeline

```
/run-ticket → PM ──(has UI?)──▶ UX ──▶ Gate ──▶ Prototype ──▶ QA Plan ──▶ Ready for Dev
               │                 │       ▲
               ├── Copy needed ──┴──▶ Copywriter ──▶ PM fold ┘
               ├── Questions / Decisions ──▶ Blocked ──(/answer)──▶ PM fold
               └── Backlog Candidate ──▶ Parked
```

## Principles

1. **Gatekeeper, not decision maker.** Agents surface gaps as 🚨 DECISION REQUIRED blocks and route them to the owner in `roster.md`.
2. **Ticket body is the source of truth.** Answers get folded into `ticket.md` before any downstream stage reruns. Decisions never live only in a log or a comment.
3. **WHAT, not HOW.** Tickets describe behavior from the user's point of view. No schema, endpoints, class names, or library choices.
4. **Smallest change that solves the problem.** UX and copy stay inside the ticket's scope. Scope growth goes back to PM as a flag.
5. **Accessibility is part of done.** WCAG 2.2 AA, every time.
6. **Confirm then execute.** Nothing leaves this repo without explicit confirmation.
7. **Assume it is broken until tested.** QA looks for gaps, not reassurance.

## Commands

| Command | What it does |
|---|---|
| `/run-ticket <idea, notes, URL, or ticket>` | Start a ticket, or continue one by title or folder |
| `/answer <ticket> D1: ... C2: ...` | Answer open decisions, fold them in, resume the pipeline |
| `/status [ticket]` | Show where everything stands and what is waiting on whom |
| `/pause <ticket> [reason]` and `/resume <ticket>` | Take a ticket out of flow and back in |
| `/board` | Rebuild and open the Sprint Board |
| `/team-check` | Verify the setup is loaded correctly |

## Where decisions are recorded

- Per ticket: folded into `ticket.md` and its Revision Log
- Across tickets: `sprint/decision-log.md`, checked before any brief is assembled so nothing is relitigated
