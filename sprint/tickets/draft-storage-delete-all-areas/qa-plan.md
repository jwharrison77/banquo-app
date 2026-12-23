# QA plan: Storage Used, Storage Details and Reset All Data cover every saved area

Run on `ticket/storage-delete-all-areas` at http://localhost:8080, as Admin, with real data. Reset All Data wipes data, so take a full snapshot in the Console first and put it back at the end:
`qa_snapshot = JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])))`

Add test keys if the data has none: `calendar_events_qa_test`, `actor_calendar_qa_test`, `rentals_qa_test`.

| # | Step | Expected |
|---|---|---|
| B1 | Settings > Data Management, read Storage Used | Matches the Console total of every `showsuite_` key plus every backup list key |
| B2 | Storage Details | Lists `contacts`, `volunteerShifts`, the test calendar and rentals keys; no `pams_sweater_auth`, no view or collapsed keys; total matches B1 |
| B3 | Reset All Data, type something wrong | Nothing deleted |
| B4 | Reset All Data, type DELETE ALL DATA, confirm | "All data has been deleted." then reload |
| B5 | Console: list keys | No `showsuite_` key and no backup list key left apart from first run sample data written on reload; test keys gone; `pams_sweater_auth` still there |
| B6 | Put everything back from `qa_snapshot` (remove extra keys), reload | Data as it started |

## Results (2026-12-23, Jeremy's Chrome, localhost:8080, his own data with 3 productions)

Pop-ups and the typed confirmation were answered in the page by the test script, so nothing blocked the run. His data was saved first (snapshot in the tab's session storage) and put back exactly after. Test keys added for the run, since his data had no calendars or set design lists: `calendar_events_qa_test`, `actor_calendar_qa_test`, `rentals_qa_test`, `tools_inventory_qa_test`, `consumables_inventory_qa_test`, plus `calendarEvents`, `volunteerEmailTemplates`, `scenestave_cue_sheets`, `scenestave_messages`, `scenestave_theme_mode` and the layout key `scenestave_prod_card_mode`. All removed after.

The browser had the old file cached at first (Storage Used showed the old 40.39 KB); a forced refresh of that one file loaded the fix.

| # | Result |
|---|---|
| B1 | Pass: Storage Used 45.99 KB, matching the Console total (old way gave 40.39 KB) |
| B2 | Pass: Storage Details lists 19 keys including `contacts`, the volunteer keys, `volunteerShifts`, the test calendar and rentals keys and cue sheets; no access check or layout key. Its total reads 45.97 KB because it adds each key's rounded size, as it already did |
| B3 | Pass: wrong phrase, nothing changed, no pop-up |
| B4 | Pass: "All data has been deleted. The page will now reload." Second run with a spy on removals: 23 of 25 keys removed; only `pams_sweater_auth` and `scenestave_prod_card_mode` kept |
| B5 | Pass: after reload, budgets, cue sheets and every test key gone, access check kept; first run sample data written back as expected |
| B6 | Pass: every key put back exactly from the snapshot, extra keys removed; after reload "3 productions" and Storage Used 45.91 KB |
