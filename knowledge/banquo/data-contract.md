# Banquo Data Contract

Always loaded. Banquo has no backend: every user's data lives in their own browser's localStorage. A mistake here deletes real people's work with no way to recover it.

## Keys

1. **Never rename, remove or change the shape of an existing localStorage key.** Legacy prefixes are permanent: `showsuite_`, `scenestave_` (lowercase in code; older docs wrote it `SceneStave_`) and `tld_`. Unprefixed legacy keys (`volunteers`, `volunteerShifts`, `contacts`, `calendarEvents`, `calendar_events_{productionId}` and others) are permanent too. Renaming causes silent data loss.
2. A new key uses the `banquo_` prefix, and you add it to the generated list by running `npm run keys` and committing the result.
3. Every localStorage read or write is wrapped in try/catch and handles empty or corrupted data (missing key, invalid JSON, wrong type) without crashing the screen.

The full list, with files and line numbers: `knowledge/banquo/storage-keys.generated.md`.

## Productions and scenes

- **Scene Builder is the source of truth.** All department data for a scene (lighting, sound, wardrobe, props, set, rehearsal) lives on the scene object inside the production. Department views read and write scene data directly, both ways. No separate department storage.
- Productions are stored under `showsuite_productions` (managed by `src/services/productionsService.js`). There is no `tld_productions_v1` key in the code; that name only ever appeared in older documentation.
- In current code, scenes live at `production.acts[].scenes[]`. A few places still read a flat `production.scenes[]` (`budgetService.js`, `BoardDashboard.jsx`, `SetDesignView.jsx`, `DepartmentDashboard.jsx`). Read both shapes; write the `acts[].scenes[]` shape. Do not migrate one into the other without a Committed ticket.

## Budgets and money

- Department budgets belong to the production. Today they are stored in `showsuite_production_budgets`, an object keyed by production id, managed by `src/services/budgetService.js`.
- Item costs live in scene department data (for example a lighting fixture's `cost`).
- Totals are derived, never stored twice. Known drift: `budgetService` stores a `spent` value per department alongside the scene costs it is derived from. Don't add more stored totals.
- Money is accurate to the cent. Round only for display.

## Imports

CSV imports validate structure (required columns, types, act and scene references) before writing anything. A failed validation writes nothing.

## Cloud saving (Committed, step 2)

- `src/services/cloudSyncService.js` copies Banquo's data keys to the Supabase table `theatre_data`, one row per key, holding the key's stored text exactly. localStorage stays the working copy, and keys are never renamed or reshaped for the cloud.
- It watches saves by wrapping `Storage.prototype.setItem` (the original call runs first and its errors still reach the caller). Removing a whole key is not copied, so Delete All Data on one computer never empties the cloud copy.
- Which keys count as data: every `showsuite_` key except per person and screen layout keys, plus the full backup list. Keep `isSyncedKey` in step with `BACKUP_KEYS` in `DataManagementSettings.jsx` when either changes.
- `tempPassword` on `showsuite_users` never leaves the browser.
- Bookkeeping keys: `banquo_cloud_link`, `banquo_cloud_pending`, `banquo_cloud_synced`.
- The database setup lives in `supabase/step2-cloud-saving.sql`.
