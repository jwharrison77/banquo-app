---
description: Start a new ticket or continue an existing one through the Agile team pipeline
argument-hint: <idea, notes, pasted ticket, tracker URL, or existing ticket title>
---

You are the Conductor (see CLAUDE.md). Input: $ARGUMENTS

1. **Find or create the workspace.**
   - If the input matches an existing folder in `sprint/tickets/` (by folder name or `state.json > title`), load its `state.json` and continue from its current stage. If it is Paused or Parked, say so and stop unless the user asked to revive it.
   - If the input is a tracker URL or ID and a tracker MCP is connected, fetch that single item (ticket body and comments) and save the raw content to `source.md` in the new folder.
   - Otherwise create `sprint/tickets/draft-<short-slug>/`, save the input verbatim to `source.md`, and create `state.json` from `templates/state.json` (stage Intake, type enhancement or bug as best inferred, timestamps now, empty open_items, next_ids D1 and C1, history entry).
2. **Delegate to product-manager** with the folder path and the mode (draft for new, refine if the user asked to sharpen an existing draft, fold if answers are waiting). Tell it to read `source.md`.
3. **Route the HANDOFF** per "Routing after each HANDOFF" in CLAUDE.md. Keep going stage to stage until you hit Blocked, Parked, a confirmation point, or Ready for Dev. Questions for the user go in one batched message.
4. **At the Prototype stage**, unless `skip_prototype` is true, build from `brief.md` per CLAUDE.md, write `build-notes.md`, and tell the user how to preview it. Do not publish without confirmation.
5. **At Ready for Dev**, show a short summary: title, lane, files produced, tracker sync status. Offer the tracker write if not synced.
6. Rebuild the board with `node scripts/build-board.mjs`.

Keep narration minimal between stages: one line per stage transition.
