# Build notes

- Built as the brief says. Syntax checked with Bun's JSX transpiler; the service was run against a stand in Supabase client (send, verify, the four error cases, sign out, preview switch).
- `cloudConfig.js` holds Jeremy's project address and publishable key (both public by design). The secret key is not in the repo.
- The Supabase CDN file couldn't be loaded from this build machine; the same version's package from npm was checked and exposes `window.supabase`.
- `npm run keys` also picked up line number changes from earlier merged PRs.
