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
