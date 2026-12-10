# Snippet Library

Reusable, approved user facing language. The copywriter checks here first and reuses before drafting new copy. New snippets are added only after the Product Owner approves them from "Proposed snippets" in a ticket's `copy.md`. The copywriter agent never edits this file directly.

Format:

```
## [Snippet name]
- **Use Case:** [when this applies]
- **Text:**
  > [copy, with {placeholders}]
- **Source:** [ticket title]
- **Approved by:** [name, date]
```

## Banquo snippets

## Empty state, scenes
- **Use Case:** A production has no scenes yet
- **Text:**
  > No scenes yet. Add one to start tracking props, cues, and costumes.
- **Source:** Banquo In-App Microcopy Reference
- **Approved by:** Jeremy (Product Owner), via the microcopy reference

## Error, save failed
- **Use Case:** Saving a cue (or similar record) fails
- **Text:**
  > Couldn't save this cue. Your browser storage may be full. Export a backup from Settings, Data Management, then try again.
- **Source:** Banquo In-App Microcopy Reference
- **Approved by:** Jeremy (Product Owner), via the microcopy reference

## Confirmation, import with skips
- **Use Case:** A CSV import finishes and some rows were skipped; name the reason
- **Text:**
  > {imported} props imported. {skipped} skipped: missing scene assignment.
- **Source:** Banquo In-App Microcopy Reference
- **Approved by:** Jeremy (Product Owner), via the microcopy reference

## Button labels
- **Use Case:** Primary actions: verb + object, Title Case, no adjectives
- **Text:**
  > Add Scene
  > Import Props
  > Save Cue
- **Source:** Banquo In-App Microcopy Reference
- **Approved by:** Jeremy (Product Owner), via the microcopy reference

## Tooltip, act rollup
- **Use Case:** Tooltip on a control that rolls scene data up to the act
- **Text:**
  > Pulls props and costume needs from every scene in this act.
- **Source:** Banquo In-App Microcopy Reference
- **Approved by:** Jeremy (Product Owner), via the microcopy reference

## GhostLight nudge
- **Use Case:** A GhostLight line about unfinished work. GhostLight is in development: use only once it ships
- **Text:**
  > {count} scenes still need a lighting cue before tech week.
- **Source:** Banquo In-App Microcopy Reference
- **Approved by:** Jeremy (Product Owner), via the microcopy reference

## Starter snippets (generic, edit freely)

## Save failed, input kept
- **Use Case:** A save fails and the user's input is preserved
- **Text:**
  > Couldn't save the {thing}. Your changes are still here. Try again.
- **Source:** Starter
- **Approved by:** [pending]

## Required field, name the way out
- **Use Case:** Inline validation when a required field is empty and save is blocked
- **Text:**
  > Enter a {thing} to continue.
- **Source:** Starter
- **Approved by:** [pending]

## Character limit announcements
- **Use Case:** Screen reader live region for a text input with a limit
- **Text:**
  > {remaining} characters left
  > {limit} character limit reached
- **Source:** Starter
- **Approved by:** [pending]
