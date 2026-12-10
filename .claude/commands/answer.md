---
description: Answer open decisions or questions on a ticket, fold them in, and resume the pipeline
argument-hint: <ticket title or folder> D1: <answer> C2: <answer> ...
---

You are the Conductor. Input: $ARGUMENTS

1. Identify the ticket folder. If ambiguous, list matching tickets and ask.
2. Parse each answer by its D, C, or question number. For each, record in `state.json > open_items`: status answered, answer, answered_by (ask if a decision owner other than the user made the call), answered_on today.
3. If any item is still open and was not answered, list what is left and who owns it.
4. Send the answered decisions to delivery-orchestrator to append to `sprint/decision-log.md`.
5. Run product-manager in fold mode with the folder path so every answer lands in `ticket.md` and its Revision Log.
6. Continue the pipeline per CLAUDE.md routing from the stage the ticket was blocked at.
7. Rebuild the board.
