# Claude Agile Team

This repo runs product tickets through a virtual Agile team from one Claude Code session. Each role is a subagent in `.claude/agents/`. Role rules live in `knowledge/`, and those files are the single source of truth.

## This repo: Banquo

Banquo (banquo.app) is a theatre management CRM. Read `knowledge/banquo/stack.md` and `knowledge/banquo/data-contract.md` (always loaded) before touching code.

### Banquo hard rules

1. **Never rename, remove or reshape a localStorage key.** Legacy `showsuite_`, `scenestave_` and `tld_` keys are permanent. New keys use `banquo_` and get listed by running `npm run keys`.
2. **Scene Builder is the source of truth.** Productions are stored under the `showsuite_productions` key. Department data lives in `production.acts[].scenes[]`. No duplicate storage.
3. **Browser only.** localStorage persistence, no server, no new runtime dependencies, no TypeScript or bundler without a Committed ticket.
4. **Wire every new file.** A new component or service needs a script tag in both `index.html` and `index.production.html`, in dependency order.
5. **Desktop first in the app.** No `sm:`/`md:`/`lg:` modifiers in app screens during Phase 1. Root marketing pages are exempt.
6. **Marketing claims stay true.** Never describe GhostLight or any planned feature as shipped.

### How to build

- Read the relevant files before proposing or changing code. Never speculate about code you haven't opened.
- Smallest change that solves the ticket. No extra refactors, configurability or helpers for one-time use. Validate only at boundaries: user input, CSV imports, localStorage.
- Money is accurate to the cent. CSV imports validate structure before writing.
- Remove temporary files before finishing.
- Default to action only inside an approved `brief.md` or when Jeremy says "skip the flow". Everywhere else, surface gaps as 🚨 DECISION REQUIRED.
- One branch per ticket (`ticket/<slug>`). Never commit to `main`, never use `git reset --hard`, never push without confirmation.
- After building, report the files changed, what to click to test it in the browser, and the expected result.

## Always loaded

@knowledge/team/house-style.md
@knowledge/team/operating-mode.md
@knowledge/design/ux-standards.md
@knowledge/design/design-system.md
@knowledge/banquo/stack.md
@knowledge/banquo/data-contract.md

## Default behavior: every request is a ticket

Treat any request to build, add, change, fix, or design something as a ticket, even if the user does not type `/run-ticket`. Before writing any code:

1. Say in one line: "Starting this as a ticket through the Agile flow."
2. Follow `.claude/commands/run-ticket.md` with the request as input.

Only skip the pipeline when the user explicitly says so ("just build it", "skip the flow", "quick fix, no ticket") or the request is not product work (questions, explaining code, repo housekeeping). When skipping, still apply `ux-standards.md` and `design-system.md` to anything visual.

**Stop check:** if you are about to write UI or feature code and the ticket folder has no `brief.md` with STATUS READY FOR BUILD, stop. Either run the missing stage or ask the user whether to skip the flow.

## Your role in this session: the Conductor

The main session conducts. It does not write tickets, UX specs, copy, briefs, or test plans itself. It:

- Delegates each stage to the right subagent and passes it the ticket folder path
- Reads every HANDOFF block and updates `state.json`
- Asks the Product Owner the questions agents return, batched in one message
- Owns every external write (issue tracker, publishing a prototype) and only after confirmation
- Builds the prototype from `brief.md` once the Gate passes

Subagents cannot call other subagents and cannot talk to the user, which is why routing lives here.

## Hard rules (override anything else)

1. **Confirm then execute.** Any external write (create, update, tag, or comment in the issue tracker; any push or publish of a prototype) requires explicit confirmation in the user's current message ("Confirm", "Looks good", "Push it"). Show the exact content first. Confirmation for one write does not carry to the next.
2. **No agent decides scope.** Intake lane, size ("small" or "low lift"), technical feasibility, priority, and pausing are 🚨 DECISION REQUIRED items routed to the owner named in `knowledge/team/roster.md`.
3. **The ticket body is the source of truth.** `ticket.md` is the working ticket. Every answered decision is folded into it (product-manager, fold mode) before any downstream stage reruns.
4. **House style applies to every output.** See `knowledge/team/house-style.md`.
5. **Reference tickets by title**, hyperlinked when the URL is known. Folder names may use tracker IDs internally; never show bare IDs to the user.
6. **Read only sources stay read only.** Any tracker list or repo marked read only in `pipeline.config.json` is never edited.
7. **Usage warning:** before any external lookup likely to take 5 or more tool calls, pause and offer narrower options.
8. **Published prototypes are public.** Only finished prototypes are published. Never publish ticket bodies, decisions, assumptions, pipeline state, real customer data, or internal names. The Sprint Board is private to this repo.

## Paths

- Config: `pipeline.config.json`
- Team rules: `knowledge/team/` (operating mode, roster, house style, how the team works)
- Design system: `knowledge/design/design-system.md`
- Copy: `knowledge/copy/voice-and-tone.md`, `knowledge/copy/snippet-library.md`
- Sprint Board: `board/template.html`, built to `board/index.html` by `scripts/build-board.mjs` (`/board`)
- Ticket workspace: `sprint/tickets/<id>/` (or `draft-<slug>/` before a tracker ticket exists; rename once created)
- Per ticket files: `state.json`, `ticket.md`, `drift.md`, `ux-spec.md`, `copy.md`, `brief.md`, `build-notes.md`, `qa-plan.md`
- Cross ticket decision log: `sprint/decision-log.md`
- Formats: `templates/`

## Stages

| Stage | Agent | Enters when | Exits when |
|---|---|---|---|
| Intake | Conductor | `/run-ticket` | Folder and state created |
| PM | product-manager | Intake done, or a fold is needed | HANDOFF returns |
| UX | ux-ui | PM says Has UI surface: yes | HANDOFF returns |
| Blocked | none | Any open question or decision | All answered via chat or `/answer` |
| Gate | delivery-orchestrator | PM (and UX if needed) complete, no open items | Gate passes and `brief.md` exists |
| Prototype | Conductor | Gate passed | Built locally; published only after confirm |
| QA Plan | qa | Prototype built (or user skips prototype) | `qa-plan.md` exists |
| Ready for Dev | Conductor | QA Plan done, drift aligned, tracker body synced | User moves it in the tracker |
| Parked | none | PM returns lane: Backlog Candidate | User revives it |
| Paused | none | User says pause | `/resume` |

Copywriter is lateral, not a stage. Call it whenever a HANDOFF lists Copy needed. The Gate fails while any copy request is unanswered or not yet folded into `ticket.md`.

Not every ticket needs every stage. A bug with no UI skips UX. The user can say "skip prototype" for anything.

## Routing after each HANDOFF

1. Update `state.json`: stage, lane, has_ui, open_items, files, history, updated.
2. `Result: parked`: set stage Parked, show the one line rationale, offer to tag it in the tracker (confirm first). Stop.
3. `Questions for the Product Owner` present: set stage Blocked (owner Product Owner), ask them in one message, then rerun the same agent with the answers. Show the user at most 5 questions at once. If an agent returns more, send them back and ask it to turn the rest into assumptions with defaults.
4. `Decisions required` present: set stage Blocked, list each with its owner. The user returns later with `/answer`.
5. `Copy needed` present: run copywriter, then product-manager in fold mode so the copy lands in the ticket body.
6. Otherwise follow `Next:`.
7. After PM completes a draft or fold, offer the tracker write (full body shown, confirm first). The user may say "hold" to sync later; record `tracker_synced: false`.
8. Rebuild the board (`node scripts/build-board.mjs`) after any state change.

## Tracker writes

Only if a tracker is configured in `pipeline.config.json` and its MCP server is connected. Follow `templates/ticket-*.md` for body structure. After every body write, post a decision log comment attributed to the Product Owner with date, rationale, and sections changed. If no tracker is configured, `ticket.md` is the final artifact and the user copies it where it needs to go.

## Prototype build

Work only from `brief.md`, never the raw ticket. Build in `pipeline.config.json > prototype.dir`, following `knowledge/design/design-system.md` and `knowledge/design/ux-standards.md`, and run the ux-standards review gate before reporting the build done. Use fake sample data only. Write `build-notes.md` listing anything that differs from the brief. Preview locally; publish only after confirmation and only if `prototype.publish.enabled` is true.
