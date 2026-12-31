Lane: Committed (Cloud saving with Supabase, step 5)

# A Help page with a starter FAQ, and email invites for staff

## Summary

Step 5 of cloud saving. Part one adds a Help page that answers the first questions theatres ask, and every Help link opens it. Cloud Account shows in Settings for everyone, so the FAQ's steps are true. Part two (separate PR) replaces temporary passwords with email invites for staff.

## Part one: Help page (decided by Jeremy, 2026-12-31)

- New `help.html` in the repo root, same look as `privacy.html`, with five questions: early access, where work is saved, keeping work safe, how actors and donors sign in, getting help. Wording approved by Jeremy on 2026-12-31.
- The Help link in the sidebar footer and on the donor and actor sign in screens opens `help.html` in a new tab (it used to open an email).
- Settings, About Banquo, Help & Support opens `help.html` (it used to say support docs aren't available yet).
- Settings shows Cloud Account to everyone (it was hidden behind a special link).

### Acceptance

- [ ] Every Help link opens the Help page in a new tab.
- [ ] Help & Support in About Banquo opens the Help page.
- [ ] Cloud Account shows in Settings, System, without the special link.
- [ ] The Help page has no dashes, no timing promises and no "coming soon".

## Part two: staff invites (not built yet)

- Jeremy's pick: the invite email opens ready to send in his own mail app. Staff sign in with their email code and join the theatre's cloud copy. Needs a new Supabase setup file.

## Decisions

- 2026-12-31, Jeremy: early access framing, FAQ focuses on cloud saving and backups, not on what can go wrong.
- 2026-12-31, Jeremy: show Cloud Account to everyone; invites from his own mail app.
