Requirements current as of 2026-12-30. Reflects all decisions through 2026-12-30.

# Sample data can replace real shows at start up

**Type:** Bug
**Lane:** Bug (from the Banquo backlog, item 1)
**Severity:** High

## Summary

On every page load Banquo runs a first-run check that loads sample data. On main at 9d4aa35 it loads sample data over everything (productions, contacts, donations, actors, donor levels, campaigns) whenever either saved contacts or saved productions are missing. So someone with real shows and no saved contacts key, or real contacts and no saved productions key, loses that work on the next load. The volunteer sample data has the same gap: if saved volunteers exist but volunteer opportunities don't, it replaces the volunteers, shifts and applications.

Who it affects: anyone with real saved work where one of those keys is missing (for example after a partial restore or a storage error).

## Steps to Reproduce

1. In a browser with real data, keep `showsuite_productions` and remove `showsuite_contacts`.
2. Reload Banquo.

## Expected Behavior

- Real productions stay. No sample data is added.

## Actual Behavior

- Productions are replaced by the three sample shows, and sample contacts, donations, actors, levels and campaigns are written.

## Acceptance Criteria

- [ ] Sample data loads only in a browser with no saved work at all (a true first visit, or after Delete All Data, same as today).
- [ ] If any saved work exists (productions, contacts, donations, actors, donor levels, budgets, venues, users, volunteers, shifts, applications, calendar events, cue sheets, messages), start up writes no sample data.
- [ ] Volunteer sample data loads only in that same first run, and never over saved volunteer data.
- [ ] If storage can't be read, nothing is seeded and the page doesn't crash.
- [ ] Restore Demo Data in Settings still works as before.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified.
- **Data:** No keys renamed or reshaped. Only fewer writes.
