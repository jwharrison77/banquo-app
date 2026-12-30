# QA plan

Save the test data first and restore it after. Damage one key at a time with `{broken`, reload.

1. Contacts damaged: app opens (no black screen), notice names contacts, Download a Copy saves a text file with the damaged text, adding a contact shows the refused toast, the key still reads `{broken`.
2. Campaigns damaged: after reload and opening Settings, Campaigns, the key still reads `{broken` (not replaced by defaults); adding a campaign is refused.
3. Donations and donor levels damaged together: notice says "donations and donor levels"; logging a donation is refused; both keys unchanged.
4. Try Again while damaged says "Checked again..."; after restoring, Try Again hides the notice and the screen shows the data again.
5. Donor portal or actor role: limited notice, Try Again only.
6. Healthy data: no notice, adding a contact and a donation works as before.

## Results (2026-12-30, Jeremy's test Chrome, localhost:8080)
1. Pass. Contacts page opened with the notice; Create Contact showed the refused toast; key still `{broken`. Download a Copy produced `banquo-unreadable-data-...txt` with the key and its text (file captured in the page, not saved to disk).
2. Pass. Settings, Campaigns & Funds opened; key still `{broken`, not replaced by defaults; adding a campaign refused with toast.
3. Pass. Donations (`not json`) and `showsuite_donor_levels` plus `showsuite_donorLevels` (`{broken`) damaged: dashboard opened, notice said "donations and donor levels", logging a donation refused, all keys unchanged.
4. Pass. Try Again while damaged showed "Checked again..."; after restoring contacts, Try Again hid the notice and Contacts showed 16 again.
5. Pass. Donor portal showed the limited notice with Try Again only.
6. Pass. Healthy data: no notice; adding a contact and a donation saved. Test data restored after (21 keys, no differences).
