Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-23.

# Unreadable budget data may be overwritten with a blank budget

**Type:** Bug
**Lane:** Bug
**Severity:** Medium

## Summary

The wipe this ticket was named for is already guarded. "Budget cost totals empty when scenes live under acts" (D10, merged 2026-12-14) made every budget save refuse to write while the saved budget data can't be read, so the stored budgets are never replaced with blanks. Checked on main 2026-12-23: the guard is in place.

What's left (rescoped by Jeremy, 2026-12-11, D10 and D12 on the parent): nobody is told, in a lasting way, that saving is blocked. While the budget data can't be read, someone can type a total, change allocations or edit revenue in the Production Budget, see the new numbers on screen, and leave thinking they were saved. Only Save & Close, Auto Allocate, Add Item and Delete show an error today, and only as a toast.

Who it affects: anyone who opens a Production Budget (admins, board members, accounting managers) on a browser whose saved budget data is damaged. Rare, but when it happens their work is lost without warning.

## Steps to Reproduce

Do this only in a test browser profile. These steps damage the saved budget data in that browser.

1. Open Banquo, sign in as Admin, and open a production's Production Budget. Note the Total Budget and the Last updated time at the bottom.
2. Close it. Open the developer console (in Chrome: View > Developer > JavaScript Console), copy the saved budget data somewhere safe with `copy(localStorage.getItem('showsuite_production_budgets'))`, then damage it with `localStorage.setItem('showsuite_production_budgets', '{broken')`.
3. Reload and open the same Production Budget.
4. Change the Total Budget, change a department allocation, and change a revenue figure on the Revenue tab. Look at the screen after each change.
5. Look at the Last updated time at the bottom.
6. Click Sync Costs.
7. Run `localStorage.getItem('showsuite_production_budgets')` in the console.
8. Undo: paste the copied data back with `localStorage.setItem('showsuite_production_budgets', <pasted text>)` and reload.

## Expected Behavior

- Step 7 still returns `{broken`: nothing was written. (This already works.)
- While saving is blocked, the Production Budget shows a lasting notice, not just a toast, that the saved budget data couldn't be read and changes made here won't be saved.
- The Last updated time never shows a time when nothing was saved.

## Actual Behavior

- Step 4: each change shows on screen as if it was saved. No message.
- Step 5: Last updated shows a time from when the page loaded, not when the budget was last saved.
- Step 6: Sync Costs shows the error toast "Couldn't read the saved budget data, so no costs were synced. Nothing was changed." (correct, but it disappears after 3 seconds).

## Acceptance Criteria

- [ ] With damaged budget data, the Production Budget shows a lasting notice from the moment it opens until it closes. The notice says the budget data couldn't be read and that changes won't be saved (copy C1).
- [ ] The notice is announced to screen readers once when it appears, and doesn't rely on colour alone.
- [ ] With damaged budget data, Last updated is hidden or says it isn't available (copy C2). It never shows a made up time.
- [ ] When browser storage is full, Sync Costs shows the error message in copy C3 instead of nothing.
- [ ] With healthy budget data, nothing changes: no notice, and Last updated shows the real time of the last save.
- [ ] After every step above, the saved budget data is unchanged, byte for byte.

## Copy

C1, lasting notice under the Production Budget header (heading, then body):
> Couldn't read the saved budget data

> Changes you make here won't be saved. Your saved budget data hasn't been changed or deleted.

C2, footer while the data can't be read:
> Last updated: not available

C3, Sync Costs when browser storage is full (error toast, reuses the existing storage-full line):
> Couldn't save your budget changes. Nothing was changed.

## Impact Checks
- **Notifications and communications:** No impact identified. No emails or outside messages.
- **Permissions:** No impact identified. The notice shows to anyone who can open the Production Budget.
- **Data and reporting:** No stored data changes. No key renamed, removed or reshaped.
- **Integrations:** No impact identified.

## Edge Cases and Notes

Logged on this ticket by the parent's agents on 2026-12-11 and still true on main 2026-12-23, unless marked. D2 (Option B) brought in only the Sync Costs storage-full message; the donation allocation and the $0 figures stay out and fit a ticket of their own.

- Allocating a donation to a production while the budget data is damaged saves the allocation on the donation but not the budget's donation revenue, with no message.
- Department budget panels, the Financial production budgets list and the dashboard budget widget show $0 figures while the budget data is damaged, as if they were real. (⚠️ Unverified in the browser.)
- When browser storage is full, Sync Costs shows no message at all, and Save & Close still says "Budget saved". Jeremy logged that Sync Costs should use the storage-full line: "Couldn't save your budget changes. Nothing was changed."
- ⚠️ Assumption: if the data becomes unreadable partway through a session, edits made earlier were saved. The notice covers only what happens after.
- ⚠️ Assumption: the ⚡ Auto Allocate ▾ menu not closing on Escape is out of scope here (it's a keyboard issue on a working screen, not part of this bug).

## Decisions

- D1 (Jeremy, 2026-12-23): Bug, Medium.
- D2 (Jeremy, 2026-12-23): Option B. The lasting notice, the Last updated fix and the Sync Costs storage-full message.

## Revision Log
2026-12-23 | All | Ticket written from source note; checked against main (guard in place, notice and Last updated still missing) | Jeremy asked for the write-up
2026-12-23 | Lane, Acceptance Criteria, Copy, Decisions | Folded D1 (Bug, Medium) and D2 (Option B); added copy C1 to C3 | Jeremy picked "Notice plus Sync Costs"
