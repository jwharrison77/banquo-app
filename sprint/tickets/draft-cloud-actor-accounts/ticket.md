# Performers sign in to the actor portal from any device

## Lane
Committed (Cloud saving with Supabase, step 3 of 5)

## Problem
Actor accounts are checked and stored in one browser, so an actor can only sign in on the theatre's own computer. The paid actor add on needs a sign in that works anywhere.

## What we're building
1. Anyone doing artistic work signs up or signs in in the Actor Portal with their email and an 8 digit code, on any device, and picks their roles.
2. Their profile (bio, photo, resume, skills, sizes, conflicts) is theirs right away, saved under their own cloud account. No theatre or admin step.
3. A theatre that cast them sees their profile, and gets their edits, only after the performer chooses to share it with that theatre.
4. A theatre's shows, calendar, rehearsal notes and messages reach a performer only once that theatre has cast them, enforced by the database.
5. Free tools work for every signed in performer. Messages are read only for now. Email codes replace the old actor passwords as the main sign in.
6. The cast list shows each cast actor's email so staff can spot a typo.

## Decisions
- Dec 30, Jeremy: performers own their profile from sign up, no theatre switch.
- Dec 30, Jeremy: build the revised plan.
- Dec 30, Jeremy: build approvals now. A review found that any signed in person could make a theatre, add an email to its roster and read that profile, so profiles are shared only with theatres the performer approves.

## Out of scope
Replying to messages from a performer's own device, email invites (step 5).

⚠️ Assumption: photos and resume files stay in today's format inside the profile, so a very large profile (a long video) won't save to the cloud.
