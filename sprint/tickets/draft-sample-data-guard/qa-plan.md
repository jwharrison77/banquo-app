# QA plan (test Chrome, data saved first and restored after)

1. Fresh: clear all Banquo keys, reload. Sample shows, contacts and volunteers appear.
2. Productions only: remove `showsuite_contacts`, reload. Productions unchanged, contacts list empty, no sample shows.
3. Contacts only: remove `showsuite_productions`, reload. Contacts and donations unchanged, no sample shows.
4. Volunteers: remove `volunteerOpportunities`, reload. Volunteers unchanged.
5. Settings, Restore Demo Data still restores sample data.
6. No console errors on load.
