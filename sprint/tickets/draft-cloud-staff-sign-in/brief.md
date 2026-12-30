# Implementation Brief: Staff cloud sign in with an emailed code

## Lane
Committed (Cloud saving with Supabase, step 1 of 5)

## Business Rules
1. Sign in uses Supabase `signInWithOtp` then `verifyOtp` (type `email`). Emails are trimmed and lowercased. Codes are 6 to 10 digits.
2. The Supabase client is created only when `cloudConfig.js` has an https project address and a publishable key, with `storageKey: 'banquo_cloud_session'` and `detectSessionInUrl: false`.
3. Opening `#/settings/cloud-account` saves `banquo_cloud_preview = 'on'`; the sidebar item shows only when that is set.
4. Every error is turned into a plain sentence and shown next to the field with `role="alert"`.
5. No other localStorage key is touched.

## Files Affected
- `src/services/cloudConfig.js` (new): public Supabase settings, blank by default.
- `src/services/cloudAuthService.js` (new): `window.cloudAuthService`.
- `src/components/settings/CloudAccountSettings.jsx` (new): the Cloud Account section.
- `src/components/Settings.jsx`: sidebar item, valid section, render.
- `index.html`, `index.production.html`: Supabase CDN tag (2.121.0, pinned), two service tags, component tag before `Settings.jsx`.
- `style.css`: focus ring for the section.
- `knowledge/banquo/storage-keys.generated.md` (regenerated), `knowledge/team/operating-mode.md`, `knowledge/banquo/stack.md`.

## Do Not Change
- `authService`, `usersService`, actor and donor sign in, any saved data, `gate.html` and the access check.

**STATUS:** READY FOR BUILD
