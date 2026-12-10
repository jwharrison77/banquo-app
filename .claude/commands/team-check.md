---
description: Verify the Agile team setup is loaded and wired correctly
---

Run these checks and report each as Pass or Fail with a one line fix. Do not change anything.

1. **Launch folder:** the current working directory contains `CLAUDE.md`, `.claude/agents/`, and `.claude/commands/` at its top level (not in a subfolder). If they are in a subfolder, tell the user to restart Claude Code from that folder or move the contents up.
2. **Agents:** these five files exist in `.claude/agents/`: product-manager, ux-ui, copywriter, delivery-orchestrator, qa. Confirm each is available to you as a subagent.
3. **Always loaded files:** confirm you can see the contents of `house-style.md`, `operating-mode.md`, `ux-standards.md`, and `design-system.md` in your context (imported by CLAUDE.md). Quote the first heading of each.
4. **Hook:** `.claude/settings.json` has the UserPromptSubmit hook and `.claude/hooks/conductor-reminder.md` exists. Say whether you saw an "[Agile team reminder]" line with this message.
5. **Placeholders:** look for `[name]`, `[date]`, or `[number]` placeholders still in `knowledge/team/roster.md`, `knowledge/team/operating-mode.md`, and `knowledge/design/design-system.md`. If any remain, report this check as "Expected (template placeholder)", not Fail, and list them under a heading "Fill these in when you adopt the kit". Placeholders do not affect the overall verdict.
6. **Node:** run `node --version` (needs 18 or newer for the board).
7. **Tickets:** count folders in `sprint/tickets/` and list any whose stage is not consistent with the files present (for example, a Prototype stage with no `brief.md`).

End with an overall verdict: Ready, or the shortest list of fixes. Template placeholders from check 5 are never on that list.
