Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Storage Used, Storage Details and Reset All Data miss volunteers, calendars and other saved data

**Type:** Bug
**Lane:** Bug (⚠️ Assumption: Reset All Data promises to delete ALL Banquo data and leaves some behind; Jeremy asked for the task on 2026-12-23)
**Severity:** Medium (⚠️ Assumption: someone who resets to start clean keeps old volunteers, calendars and budgets with no warning; Storage Used under reports)

## Summary

Settings > Data Management counts and deletes only keys that start with `showsuite_`. Since the full backup now saves every data area, these three tools disagree with it:

- **Storage Used** (the KB card) leaves those areas out of the total.
- **Storage Details** leaves them out of the list and the total.
- **Reset All Data** (typed confirmation "DELETE ALL DATA") leaves them behind.

## Missed today

Every non `showsuite_` key on the full backup list:

- Budgets: allocation mode, locked departments (production budgets already use `showsuite_`)
- Calendars: each production's calendar, each actor's personal calendar, the volunteer calendar
- Volunteers: volunteer records, opportunities, shifts, applications, email templates
- Set design lists per production: tools, consumables, rentals
- Theme and button theme, cue sheets, scene custom field values, messages

## Left alone on purpose (same as the backup)

- The access check and the donor and volunteer sign-in sessions
- Screen layout memory (collapsed panels, list views, tabs, filters)
- Keys used only by parked files in `src/components/_disabled/`

`showsuite_` keys keep being counted and deleted as today, including staff sessions and the last backup time.

## Expected Behavior

All three tools cover every `showsuite_` key plus every key on the full backup list, so they always match what the backup saves.

## Acceptance Criteria

- [ ] Storage Used counts every area under Missed today plus every `showsuite_` key.
- [ ] Storage Details lists the same keys and its total matches Storage Used.
- [ ] Reset All Data removes the same keys, then reloads as today.
- [ ] Reset All Data still needs the typed phrase and the second check; a wrong phrase deletes nothing.
- [ ] Nothing under Left alone on purpose is counted or deleted.
- [ ] Adding a key to the backup list adds it to all three tools with no other change.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified. Data Management is already admin only.
- **Data and reporting:** No key renamed or reshaped. Reset All Data removes more keys, which is what it promises.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- After Reset All Data the page reloads and the first run sample data comes back (Tootsie, Into the Woods, Midsummer and the sample volunteers), as it does today when the core keys are gone.
- ⚠️ Assumption: if a delete fails partway, a short pop-up says so and the page doesn't reload:
  > Failed to delete all data. Please try again.

## Open Items

None.

## Revision Log
2026-12-23 | All | Ticket written from source note | Jeremy asked for the task
