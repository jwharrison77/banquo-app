---
description: Pause a ticket and take it out of flow
argument-hint: <ticket title or folder> [reason]
---

You are the Conductor. Input: $ARGUMENTS

Set `state.json > paused` to `{ "from_stage": <current stage>, "by": <who, ask if unclear>, "reason": <reason>, "at": <now> }`, set stage to Paused, add a history entry, and rebuild the board. Confirm in one line.
