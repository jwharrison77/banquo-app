# QA plan (Jeremy's Chrome, local server, test profile; save his data first)

1. Run `supabase/step2-cloud-saving.sql` in the Supabase SQL Editor: "Success. No rows returned".
2. Open `#/settings/cloud-account`, sign in. Cloud Saving says the data is only in this browser.
3. Start Cloud Saving: a backup file downloads, a toast gives the count, the panel says cloud saving is on.
4. In Supabase, Table Editor, theatre_data: one row per saved area. showsuite_users has no tempPassword.
5. Add a venue in Settings, Venues & Locations: the sidebar footer shows Saving..., then Saved to cloud, and the showsuite_venues row's updated_at moves.
6. Open a second Chrome profile (or a private window), sign in: the panel offers Use Cloud Copy; after it, the changed production name shows.
7. Change something in the second window, reload the first: it reloads once and shows the change.
8. Turn Off Cloud Saving, then Delete Cloud Copy (after turning it back on): rows are gone in Supabase, local data stays.
9. No console errors; other settings and saves work as before.
