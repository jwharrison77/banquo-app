# Test Plan: Recovery message switches to the general wording when the productions data comes back

**Scope:** The recovery message keeps its own wording after the data comes back, until Try Again.
**Lane:** Bug
**Built from ticket version:** Requirements current as of 2026-12-21.
**Where:** the real app on branch `ticket/recovery-message-wording` at http://localhost:8080, in the **Banquo QA** Chrome profile, as Admin. About 10 minutes.

## Get ready

1. In the VS Code terminal, in the banquo-app folder: `git fetch origin`, then `git checkout ticket/recovery-message-wording`. Start the server if it isn't running: `npx http-server . -p 8080`.
2. Open http://localhost:8080 and hard reload (Cmd+Shift+R). Open the console (Cmd+Option+J).
3. Save a copy of your sample productions. Paste and press Enter:

```js
localStorage.setItem('qa_wording_backup', localStorage.getItem('showsuite_productions'))
```

Two lines you'll reuse:

Break the data:
```js
localStorage.setItem('showsuite_productions', '{broken')
```

Put it back:
```js
localStorage.setItem('showsuite_productions', localStorage.getItem('qa_wording_backup'))
```

## Run These First
- W1, W2

## Checks
| # | What to do | What should happen |
|---|---|---|
| W1 | Paste the break line. Click **Dashboard** in the sidebar. Then paste the put back line, and click an empty spot on the page. Also switch to another Chrome tab and back. | The message still says **Couldn't read the saved productions**, with **Download Productions Data** and **Try Again**. It never changes to "Couldn't show this screen". |
| W2 | Click **Try Again**. | The Dashboard comes back as normal. |
| W3 | Click **Productions**, then **✏️ Details** on any production. Paste the break line. Back on the page, change the title and click **Save Changes**. | The recovery message replaces the page. One red pop-up and the line under the buttons say "Couldn't save your change because the saved productions couldn't be read. Nothing was changed." |
| W4 | Paste the put back line, then click an empty spot on the page. | Same heading, and the line under the buttons still says "Couldn't save your change...". No second red pop-up. |
| W5 | Click **Try Again**. | The Productions list is back and the title is unchanged. |
| W6 | Paste the break line, click **Dashboard**, then click **Try Again** without putting the data back. | The line under the buttons says "Checked again and still couldn't read the saved productions. Nothing was changed." Then paste the put back line and click **Try Again**: Dashboard is back. |

## Regression Recheck
- With healthy data, click through Dashboard, Productions, Contacts and Financial: no recovery message anywhere.

## Clean up
```js
localStorage.removeItem('qa_wording_backup')
```

## Retest Burden
Low. One file, a few lines. If W1 or W4 fails, rerun the whole plan after the fix.
