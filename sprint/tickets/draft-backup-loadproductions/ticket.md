Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Data Management full backup calls an undefined productions method

**Type:** Bug
**Lane:** Bug (⚠️ Assumption: Jeremy filed it as a bug on 2026-12-11 and said "Build it" on 2026-12-23)
**Severity:** High (⚠️ Assumption: the backup fails every time for every user, and users lean on it before risky changes)

## Summary

Settings > Data Management > Download Full Backup always fails with "Failed to create backup. Please try again." and no file downloads. The same screen never shows its numbers card (contacts, donations, storage, productions).

## Steps to Reproduce

1. Open Banquo as Admin with sample data.
2. Go to Settings > Data Management.
3. Click **Download Full Backup**.

## Expected Behavior

A `Banquo_Backup_<date>.json` file downloads and the screen says "✓ Backup created." The numbers card shows at the top.

## Actual Behavior

A pop-up says "Failed to create backup. Please try again." Nothing downloads. The numbers card is missing.

## Cause

`src/components/settings/DataManagementSettings.jsx` calls `window.productionsService.loadProductions()`, which `productionsService.js` does not define (it offers `getAll()` and `isReadable()`). The call throws in both the backup and the numbers card.

## Acceptance Criteria

- [ ] With readable productions, Download Full Backup downloads a file that holds every production, and says:
  > ✓ Backup created.
- [ ] With no productions saved yet, the backup still works and holds an empty productions list.
- [ ] While the saved productions can't be read, the backup still downloads with everything else, leaves productions out of the file, writes nothing to the saved productions, and says:
  > ✓ Backup created without your productions, because the saved productions couldn't be read. Everything else is in the file.
- [ ] The numbers card shows at the top of Data Management. Under Storage Used it says "N productions", or while the saved productions can't be read:
  > Productions couldn't be read
- [ ] Restoring a backup made without productions leaves the saved productions as they were.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified.
- **Data and reporting:** Reads only. No localStorage key or shape changes. Restore is unchanged.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: when productions can't be read, a partial backup with a clear message is safer than refusing the whole backup, since contacts and donations are still worth saving. The recovery screen already offers a raw download of the damaged productions data.
- ❓ Gap (separate ticket): the "full" backup leaves out budgets, volunteers, calendar and other keys.
- ❓ Gap (separate ticket): `DonationHistoryItem.jsx` and `DonationModal.jsx` check `window.ProductionsService` (capital P, never defined), so production names never show there.

## Open Items

None.

## Revision Log
2026-12-23 | All | Ticket written from source note, bug confirmed on main | Jeremy said "Build it"
