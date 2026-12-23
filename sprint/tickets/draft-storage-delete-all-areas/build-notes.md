# Build notes

Branch: `ticket/storage-delete-all-areas` (off main at 8fe3041). One file changed: `src/components/settings/DataManagementSettings.jsx`.

- `isBanquoDataKey` and `getBanquoDataKeys` next to `isBackupKey`.
- `calculateStorageUsed`, `handleShowStorageDetails` and `handleResetAllData` use them in place of the `showsuite_` loops. The old loops removed keys while walking localStorage; the new list is collected first.

Checked in a node harness that runs the real component with a fake browser: 20 of 20 checks pass (Storage Used total, Storage Details lists every area, access check, sessions and layout left out, wrong phrase deletes nothing, reset leaves only the access check, sessions and layout, one reload).

Differs from the brief: nothing.
