Requirements current as of 2026-12-21. Reflects all decisions through 2026-12-21.

# Recovery message switches to the general wording when the productions data comes back

**Type:** Bug
**Lane:** Bug (⚠️ Assumption: follow-up from QA of "Refuse saves and empty views while saved productions can't be read", which Jeremy filed as a Bug)
**Severity:** Low (⚠️ Assumption: wording and focus only, recovery still works)

## Summary

When a screen shows "Couldn't read the saved productions" and the productions data becomes readable again (restored from a backup, or fixed in another tab), the message can switch to "Couldn't show this screen / Something went wrong while loading it" before the user presses Try Again. It happens the moment the app redraws for any reason, for example when the browser window regains focus. A refused save's line ("Couldn't save your change...") disappears at the same time. Try Again still brings the screen back, so nothing is lost, but the message stops telling the truth about what happened.

## Steps to Reproduce

1. Open Banquo as Admin with sample productions.
2. In the console, damage the data: `localStorage.setItem('showsuite_productions', '{broken')`, then click **Dashboard**.
3. Put the data back in the console.
4. Click an empty spot on the page.

## Expected Behavior

The message keeps saying "Couldn't read the saved productions" until Try Again is pressed.

## Actual Behavior

The message changes to "Couldn't show this screen" and the line under the buttons is cleared.

## Cause

The recovery boundary in `src/components/AppRecovery.jsx` decided which message to show on every redraw by checking whether the productions could be read at that moment. Once they could, it picked the general message. The app redraws whenever the window regains focus (it reloads contacts on focus), so clicking back into the page from the console was enough.

## Acceptance Criteria

- [ ] After productions become readable again, the productions message, its buttons and any status line stay exactly as they were until Try Again is pressed.
- [ ] A refused save keeps "Couldn't save your change because the saved productions couldn't be read. Nothing was changed." under the buttons, with no second pop-up.
- [ ] Try Again then brings the screen back, as before.
- [ ] Try Again while the data is still damaged still says "Checked again and still couldn't read the saved productions. Nothing was changed."
- [ ] A screen that failed for another reason still shows "Couldn't show this screen", and its Try Again works as before.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified.
- **Data and reporting:** No impact identified. Nothing is read or written differently.
- **Integrations:** No impact identified.

## Regression Note

Present since the recovery message shipped in "App goes to a black screen when saved productions can't be read".

## Edge Cases and Notes

- The Messages page checks the data in the app shell rather than in the boundary, so there the real page simply comes back on the next redraw once the data is readable. That is not a wording problem and is left as is.

## Open Items

None.

## Revision Log
2026-12-21 | All | Ticket written from the QA follow-up note | Jeremy asked for the task
