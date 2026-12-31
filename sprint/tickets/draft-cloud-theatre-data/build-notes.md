# Build notes

- Built as the brief says. JSX checked with Bun's transpiler. The sync service was run against an in-memory stand in for Supabase: start, upload after a save, the same value saved again (not sent), an edit during an upload, a pull with one reload, a repeated SIGNED_IN (no reload), Use Cloud Copy keeping a local temporary password, a removed key staying in the cloud, Replace removing extra cloud keys, Delete, and a storage full error still reaching the caller.
- Not yet run against the real Supabase project: the cloud machine can't reach supabase.co. The real test runs in Jeremy's Chrome after he runs the SQL file.
