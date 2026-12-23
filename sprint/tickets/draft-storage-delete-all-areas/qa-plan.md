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
