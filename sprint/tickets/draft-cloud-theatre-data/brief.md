# Implementation Brief: Cloud copy of the theatre's data

## Lane
Committed (Cloud saving with Supabase, step 2 of 5)

## Business Rules
1. Synced keys: every `showsuite_` key except the per person and layout list in `cloudSyncService.js`, plus the full backup list and prefixes.
2. `Storage.prototype.setItem` is wrapped: original first, then queue the key if synced, linked and changed since its last cloud fingerprint. Uploads go 1.5 seconds after the last save, batched under about 1.5 MB.
3. Resume (page load or a real sign in): pull rows newer than `lastPulledAt`, keep this browser's version of keys edited since their last cloud save, then upload pending, then reload once if anything changed.
4. `showsuite_users` loses `tempPassword` on the way up and keeps this browser's on the way down.
5. Start, Use Cloud Copy and Replace download a backup file first. Delete Cloud Copy confirms first.
6. `CloudSaveStatus` in the sidebar footer listens for `banquo-cloud-sync` and shows the status only while linked.

## Files Affected
- `supabase/step2-cloud-saving.sql` (new), `src/services/cloudSyncService.js` (new), `src/services/cloudAuthService.js` (exports `getClient`, passes the auth event), `src/components/settings/CloudAccountSettings.jsx` (Cloud Saving panel), `src/components/common/CloudSaveStatus.jsx` (new), `src/app/App.jsx` (footer), `style.css`, `index.html`, `index.production.html`, `privacy.html`, `terms.html`, `knowledge/banquo/data-contract.md`, `knowledge/banquo/storage-keys.generated.md`.

## Do Not Change
- Any existing key's name or shape, the full backup, Delete All Data, `gate.html` and the access check.

**STATUS:** READY FOR BUILD
