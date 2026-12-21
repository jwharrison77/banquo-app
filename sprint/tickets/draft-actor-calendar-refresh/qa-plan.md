# QA plan: Actor calendar Refresh on unreadable productions

About 5 minutes. Use the Banquo QA Chrome profile. Don't reload the page between steps 3 and 6, because step 3 keeps a copy of your data that a reload would forget.

| # | Do | Expect |
|---|---|---|
| 1 | In the VS Code terminal: `git fetch origin` then `git checkout ticket/actor-calendar-refresh`. Start the server (`npx http-server . -p 8080`) if it isn't running. Open `http://localhost:8080` and hard reload (Cmd+Shift+R). | Banquo loads. |
| 2 | Open the Console (Cmd+Option+J) and paste this to sign in to the actor portal as your first sample actor: `const qaA = window.actorsService.loadActors()[0]; localStorage.setItem('showsuite_actor_session', JSON.stringify({ actorId: qaA.id, token: 'qa', email: qaA.email || '', firstName: qaA.firstName || '', lastName: qaA.lastName || '', expiresAt: Date.now() + 3 * 3600000, createdAt: Date.now() }))`. Then **Settings**, User Role (Testing), choose **Actor**. In the actor portal sidebar click **Calendar**. Click **🔄 Refresh**. | The actor's calendar shows. After Refresh it stays, with no message. If the Console says it can't read `id`, there are no sample actors: stop and tell me. |
| 3 | In the Console paste: `const qaSaved = localStorage.getItem('showsuite_productions'); localStorage.setItem('showsuite_productions','{broken')` | No error in the Console. |
| 4 | Back on the page, click **🔄 Refresh**. | "Couldn't read the saved productions" replaces the whole actor portal. The **Try Again** button has the gold focus ring (press Tab once if you don't see it). |
| 5 | In the Console paste: `qaSaved === null ? localStorage.removeItem('showsuite_productions') : localStorage.setItem('showsuite_productions', qaSaved)` | No error. |
| 6 | Click **Try Again**. | The actor portal comes back on its Dashboard (the same as after the filter change in the earlier fix). |
| 7 | In the Console paste `localStorage.removeItem('showsuite_actor_session'); localStorage.setItem('showsuite_user_role','admin')`, then reload. | Normal admin app. |

## Results, 2026-12-21

Run by Claude in Jeremy's Chrome against `ticket/actor-calendar-refresh` on localhost:8080 (sample actor Jessica Martinez). All passed.

| # | Result |
|---|---|
| 2 | Pass. Calendar shows; Refresh with healthy data keeps it, no message. |
| Extra | Pass. With damaged data, a background calendar update (the event the app fires after an invitation is accepted) kept the calendar with no message. |
| 3, 4 | Pass. With damaged data, pressing Enter on the focused Refresh button replaced the whole portal with "Couldn't read the saved productions"; focus landed on Try Again. |
| 5, 6 | Pass. After the data was put back, Try Again brought the portal back (on its Dashboard), no message. |
| 7 | Pass. Every saved value in that browser was put back exactly as it was before the run. |

Also checked in the cloud: the branch merges cleanly with main after PR 17 (no shared files), and the 6 automated checks pass on the merged code.
