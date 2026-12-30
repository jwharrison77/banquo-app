Requirements current as of 2026-12-30. Reflects all decisions through 2026-12-30.

# Staff can sign in to a cloud account with an emailed code

**Type:** Enhancement
**Lane:** Committed (Cloud saving with Supabase, step 1 of 5)

## Summary

Banquo saves everything in one browser and has no real staff sign in. This first step adds a cloud account: a staff member enters their email, gets a code from Supabase, and signs in. Nothing about saved data changes yet. Step 2 copies the theatre's data to the cloud.

## Acceptance Criteria

- [ ] Settings shows a Cloud Account section under System once someone opens `#/settings/cloud-account`. It stays hidden for everyone else.
- [ ] With no Supabase settings in `cloudConfig.js`, the section says sign in isn't set up, and nothing else changes.
- [ ] If the Supabase library didn't load, the section says so and offers Reload Page.
- [ ] Entering an email and pressing Send Code asks Supabase to email a code. A bad email shows an error next to the field.
- [ ] Entering the code and pressing Sign In signs the person in and shows "Signed in as" their email, with a toast.
- [ ] A wrong or expired code, too many requests, an email Supabase won't send to, and no internet each show a plain error next to the field.
- [ ] Sign Out signs out and goes back to the email step.
- [ ] Sign in survives a page reload. The session is saved under `banquo_cloud_session`.
- [ ] Keyboard only works for every step, with a visible focus ring, and errors are announced.
- [ ] No existing localStorage key is read, written or changed by this feature.

## Assumptions
- ⚠️ Assumption: the section stays hidden behind the `#/settings/cloud-account` link until step 2 ships with the privacy policy rewrite, because signing in sends an email address to Supabase and the policy says nothing leaves the browser. The screen itself says so.
- ⚠️ Assumption: sign in is by emailed code only (no password, no magic link). A magic link would put a sign in token in the page address, which clashes with Banquo's `#/` page addresses.
- ⚠️ Assumption: anyone can create a cloud account by signing in. Supabase's built in email sender only emails the project's own team (2 an hour), so outsiders can't get a code until a custom email sender is set up in step 4.

## Decisions
- 2026-12-30, Jeremy: Supabase is the cloud service. Cloud saving is a Committed initiative, starting with step 1.

## Impact Checks
- **Notifications and communications:** Supabase sends the sign in email. Its template must show the code (`{{ .Token }}`), set by Jeremy in the Supabase dashboard.
- **Permissions:** No change to roles or what anyone can see. The cloud account isn't linked to Banquo users yet.
- **Data:** No keys renamed or reshaped. New keys: `banquo_cloud_session` (sign in session, written by the Supabase library) and `banquo_cloud_preview` (shows the section).
