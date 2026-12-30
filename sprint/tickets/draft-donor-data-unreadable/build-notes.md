# Build notes

Files: `src/services/contactsService.js`, `donationsService.js`, `campaignsService.js`, `donorLevelsService.js` (isReadable, write refusal, no seeding over damage), `src/components/AppRecovery.jsx` (SavedDataNotice, unreadableSavedData), `src/app/App.jsx` (safe reads, notice above routed content, Try Again redraws the screen), `src/components/settings/DataManagementSettings.jsx` (backup and Delete Donor Data).

Differs from the brief: three short status lines added (download done, download failed, still unreadable), listed in ticket.md.

Download file: `banquo-unreadable-data-YYYY-MM-DD-HHMM.txt`, each damaged key name on its own line with its stored text under it, exactly as stored.

Existing caller messages stay: the Add Donation form also shows its own "Failed to save donation" alert, and Contacts shows "Error creating contact", next to the new toast.
