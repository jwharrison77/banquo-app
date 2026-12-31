# QA plan

Run `supabase/step3-actor-accounts.sql` in the Supabase SQL Editor first.

1. Private window, `localhost:8080/#/actor-portal`: the sign in card shows an email box and "Email me a code". No staff sidebar.
2. Enter an email you can read, get the 8 digit code, sign in. First time: "Set up your profile" asks name, phone and roles. Create it; the portal opens with "No productions yet".
3. Edit profile, add a bio, save. "Profile saved" shows. Reload: still signed in, bio kept.
4. Calendar: add a conflict. Reload: it's still there.
5. Staff window with cloud saving on: add an actor with that same email and cast them in a show. Wait a few seconds after "Saved to cloud".
6. Back in the performer window, reload: the show appears under My Productions, with your role, castmates' names and the show's dates. No budgets or costs anywhere.
7. Staff side: the cast list shows "Portal: <email>" under the actor.
8. Staff side, reload: the actor's record shows the bio the performer wrote.
9. Uncast the actor on the staff side, wait for "Saved to cloud", reload the performer window: the show is gone.
10. Sign out: back to the sign in card. "Sign in with a password from your theatre" still shows the old form.
