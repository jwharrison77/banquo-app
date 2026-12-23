# QA plan: full backup

Run on `ticket/backup-loadproductions` at http://localhost:8080, as Admin, with sample data. Save a copy of productions first: `qa_saved = localStorage.getItem('showsuite_productions')`.

| # | Step | Expected |
|---|---|---|
| B1 | Settings > Data Management | Numbers card shows at the top; Storage Used says "N productions" with the right count |
| B2 | Click Download Full Backup | File `Banquo_Backup_<date>.json` downloads; pop-up "✓ Backup created." |
| B3 | Open the file | `data.productions` lists every production |
| B4 | Console: `localStorage.setItem('showsuite_productions','{broken')`, then reload and go back to Data Management | Numbers card shows; under Storage Used: "Productions couldn't be read" |
| B5 | Click Download Full Backup | File downloads; pop-up says it was made without your productions |
| B6 | Open the file | No `productions` field; contacts and donations are there |
| B7 | Console: `localStorage.getItem('showsuite_productions')` | Still `{broken` (nothing written) |
| B8 | Restore: `localStorage.setItem('showsuite_productions', qa_saved)`, reload | Productions are back; B1 count again |
| R1 | Restore Backup with the file from B2 | Page reloads with the same data |

## Results (2026-12-23, Jeremy's Chrome, localhost:8080, his own data with 3 productions)

Pop-ups and the download were captured in the page so nothing blocked the run or landed in Downloads; the file content was read from the captured download. His productions were saved first and put back exactly after.

| # | Result |
|---|---|
| Baseline on main | "Failed to create backup. Please try again.", no file, numbers card missing |
| B1 | Pass: numbers card shows, "3 productions" |
| B2 | Pass: `Banquo_Backup_2026-12-23.json`, "✓ Backup created." |
| B3 | Pass: all 3 productions in the file, plus 8 contacts and 21 donations |
| B4 | Pass: "Productions couldn't be read" under Storage Used; no recovery screen |
| B5 | Pass: file made; the without-productions message showed |
| B6 | Pass: no `productions` field; contacts and donations there |
| B7 | Pass: saved productions still `{broken` |
| B8 | Pass: productions restored exactly; "3 productions" again; test `showsuite_last_backup` stamp removed |
| R1 | Not run in the browser (needs the file picker). Restore code is unchanged and only writes productions when the file has them. |
