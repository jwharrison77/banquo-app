# Build notes

- Built as the brief says. Syntax checked with Bun's JSX transpiler; the service was run against a stand in Supabase client (send, verify, the four error cases, sign out, preview switch).
- `cloudConfig.js` holds Jeremy's project address and publishable key (both public by design). The secret key is not in the repo.
- The Supabase CDN file couldn't be loaded from this build machine; the same version's package from npm was checked and exposes `window.supabase`.
- `npm run keys` also picked up line number changes from earlier merged PRs.

## Step 6: staff roles

- Roles come from the Users list; screens, Settings sections and the Contacts tabs follow `src/services/staffAccess.js`. Client Admin is left off the role choices for new users (rental clients aren't linked to productions yet).
- `supabase/step6-staff-roles.sql` was run twice against a local Postgres 16 with a stand in `auth` schema, and the role rules were checked as each kind of user (owner, Board Member, Accounting Manager, Venue Manager).
- `cloudSyncService` was run against a stand in Supabase client: view only edits aren't sent, unreadable keys are removed, a role change reloads, a cloud without step 6 keeps today's behavior.

