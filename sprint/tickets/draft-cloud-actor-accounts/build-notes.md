# Build notes

- The old password sign in is still there behind "Sign in with a password from your theatre", because it is the only way to preview the portal on a theatre's computer until step 5 adds email invites. Email codes are the main sign in.
- The actor portal page now hides the staff sidebar and notification bell for anyone on `#/actor-portal`, so a performer on their own device sees only the portal. The "Back to Banquo" button is hidden while a performer is signed in with a code.
- A theatre's view of a performer's edits updates the next time that theatre's browser saves or reloads.
- Profile sharing (Dec 30): the first version let any signed in person make a theatre, add an email and read that profile. Jeremy closed it in the live database by dropping the policy, then picked approvals: `performer_shares` holds each theatre a performer shares with (only theatres that cast them), and the dashboard's "Who sees your profile" card has Share my profile and Stop sharing. A theatre keeps what it already merged after sharing stops. Tested fresh and upgrade paths on local Postgres, including a forged share and a fake theatre.
- Profile saving shows a "Profile saved" message in both modes now.
- RLS was tested on a local Postgres 16 with a stand in auth schema: other theatres, uncast roster actors, strangers, unconfirmed emails and signed out visitors all see nothing; a performer can't write portal copies or another profile; a theatre can't change a performer's profile.
- Privacy policy and terms wording changed (performer accounts, cast actors' own part). Dates left at December 30, 2026 until Jeremy OKs the wording.
- Dec 30 retest: a cast performer's first "Set up your profile" now starts from what the theatre already has for them (name, phone, roles, pronouns, bio, photo, sizes and other profile details), so they don't type it again. The theatre's copy of the actor now carries those profile details (never passwords or notes) for this.
