# Build notes

- Built as the brief says. Syntax checked with Bun's JSX transpiler; the service was run against a stand in Supabase client (send, verify, the four error cases, sign out, preview switch).
- `cloudConfig.js` ships blank, so the live site shows "isn't set up yet" until Jeremy's project address and publishable key are added.
- The Supabase CDN file couldn't be loaded from this build machine; the same version's package from npm was checked and exposes `window.supabase`.
- `npm run keys` also picked up line number changes from earlier merged PRs.
