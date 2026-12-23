# QA plan: full backup holds every saved area

Run on `ticket/backup-all-data` at http://localhost:8080, as Admin, with real looking data (at least one production with a budget and calendar entries, and some volunteer data). First take a full snapshot in the Console:
`qa_snapshot = JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)])))`

| # | Step | Expected |
|---|---|---|
| A1 | Settings > Data Management > Download Full Backup | File downloads; pop-up "✓ Backup created." |
| A2 | Open the file | `version` is 1.1.0; `data.savedKeys` has `showsuite_production_budgets`, each `calendar_events_<id>`, `calendarEvents`, `contacts`, `volunteerShifts`, `showsuite_organization` (whichever exist) |
| A3 | Same file | No session keys (`showsuite_current_user`, `showsuite_actor_session`, `pams_sweater_auth`) and no collapsed or view keys |
| A4 | Console: remove `showsuite_production_budgets` and one `calendar_events_<id>` | Budget and that calendar look empty after reload |
| A5 | Tick the warning box, Restore from Backup, pick the A1 file | Page reloads; budget and calendar are back |
| A6 | Console: compare every key with `qa_snapshot` | Same values, apart from `showsuite_last_backup` |
| A7 | Console: `localStorage.setItem('showsuite_productions','{broken')`, reload, Download Full Backup | Without-productions message; file still has `savedKeys` |
| A8 | Put everything back from `qa_snapshot`, reload | Data as it started |

## Results (2026-12-23, Jeremy's Chrome, localhost:8080, his own data with 3 productions)

Pop-ups and the download were captured in the page, so nothing blocked the run or landed in Downloads. The Restore step ran the real restore code with the captured file handed in place of the file picker. His data was saved first (snapshot in the tab) and put back exactly after. Two test calendar keys (`calendar_events_qa_test`, `actor_calendar_qa_test`) were added for the run, since his data had no calendars yet, and removed after.

| # | Result |
|---|---|
| A1 | Pass: `Banquo_Backup_2026-12-23.json`, "✓ Backup created." |
| A2 | Pass: version 1.1.0; 11 saved keys incl. budgets, both test calendars, volunteer records, opportunities, shifts, applications, actors, organization; every value matches what's stored |
| A3 | Pass: access check, active production and last backup time left out; nothing duplicated from the existing fields; all 3 productions still in `data.productions` |
| A4 | Pass: budgets and one test calendar removed |
| A5 | Pass: "Backup restored. The page will reload now."; budgets and calendar back after reload; "3 productions" |
| A6 | Pass: every key matches the snapshot apart from the test keys and `showsuite_last_backup`, plus four keys the existing restore already writes from service defaults (`showsuite_mapping_presets`, `showsuite_import_logs`, `showsuite_acknowledgment_templates`, `showsuite_org_info`); same on main, not from this change |
| A7 | Pass: without-productions message; "Productions couldn't be read" on the card; file still has all 11 saved keys incl. budgets; saved productions still `{broken` |
| A8 | Pass: every key put back exactly from the snapshot, extra keys removed; "3 productions" |
