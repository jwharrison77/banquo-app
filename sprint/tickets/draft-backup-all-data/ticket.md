Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Full backup leaves out budgets, volunteers, calendars and other saved data

**Type:** Bug
**Lane:** Bug (⚠️ Assumption: the button promises "a complete backup of all Banquo data" and doesn't deliver it; Jeremy asked for the task on 2026-12-23)
**Severity:** High (⚠️ Assumption: someone who backs up before a risky change and restores later loses their budgets, calendars and volunteer records with no warning)

## Summary

Settings > Data Management > Download Full Backup only saves contacts, donations, donor levels, campaigns, import logs, mapping presets, acknowledgment templates, org info and productions. Everything else Banquo keeps in the browser is missing from the file, so Restore from Backup can't bring it back.

## Missing today

- Budgets: production budgets, allocation mode, locked departments
- Calendars: each production's calendar, each actor's personal calendar, the volunteer calendar
- Volunteers: volunteer records, opportunities, shifts, applications, email templates
- Set design lists per production: tools, consumables, rentals
- Actors, user accounts, venues
- Organization settings, branding, runway, user preferences, theme and button theme
- Cue sheets, scene custom field values, messages, notifications, report history
- The older donor levels copy (`showsuite_donorLevels`) the demo data writes

## Left out on purpose

- Sign-in sessions and the access check (staff, actor, donor and volunteer sessions, current role)
- Screen layout memory (collapsed panels, list views, tabs, filters, active production, last department tab, scene sections)
- Import progress and the last backup time
- Keys used only by parked files in `src/components/_disabled/`

## Expected Behavior

The backup file holds every area under Missing today, copied exactly as stored, and Restore from Backup puts each one back.

## Acceptance Criteria

- [ ] Download Full Backup saves every area under Missing today, exactly as stored, and still says:
  > ✓ Backup created.
- [ ] Nothing under Left out on purpose is in the file.
- [ ] While the saved productions can't be read, the file still holds every other area, and the existing message shows.
- [ ] Restore from Backup with a new file puts every area back exactly.
- [ ] Restore from Backup with a backup made before this change still works as it does today.
- [ ] Restore never writes a key outside the backup list, or a value that isn't text, even if the file was edited.
- [ ] A file whose saved data section is the wrong shape is refused with the existing "Failed to restore backup" message, and nothing is written.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified. Data Management is already admin only.
- **Data and reporting:** No key renamed, removed or reshaped. The backup file gains a `savedKeys` section and its version goes from 1.0.0 to 1.1.0. Restore writes the same keys the app already uses.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: user accounts are included so a restore on a new browser keeps staff logins. Invited users' temporary passwords are part of that data, so the backup file should be kept private.
- ⚠️ Assumption: Restore keeps today's behavior of leaving alone any saved data the file doesn't have (for example a production calendar made after the backup). It does not delete extra data.
- ⚠️ Assumption: theme and button theme count as settings worth keeping, not screen layout.
- ❓ Gap (separate ticket): Storage Used, Storage Details and Delete All Data only count `showsuite_` keys, so they miss volunteer, calendar and set design data.

## Open Items

None.

## Revision Log
2026-12-23 | All | Ticket written from source note; every saved key checked against the generated key list | Jeremy asked for the task
