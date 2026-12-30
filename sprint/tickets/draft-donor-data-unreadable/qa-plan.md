# QA plan

Save the test data first and restore it after. Damage one key at a time with `{broken`, reload.

1. Contacts damaged: app opens (no black screen), notice names contacts, Download a Copy saves a text file with the damaged text, adding a contact shows the refused toast, the key still reads `{broken`.
2. Campaigns damaged: after reload and opening Settings, Campaigns, the key still reads `{broken` (not replaced by defaults); adding a campaign is refused.
3. Donations and donor levels damaged together: notice says "donations and donor levels"; logging a donation is refused; both keys unchanged.
4. Try Again while damaged says "Checked again..."; after restoring, Try Again hides the notice and the screen shows the data again.
5. Donor portal or actor role: limited notice, Try Again only.
6. Healthy data: no notice, adding a contact and a donation works as before.
