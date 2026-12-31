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

## Part two: staff invites

- Jeremy's pick (2026-12-31): the invite email opens ready to send in his own mail app.
- Owner adds someone in Settings, User Management. With cloud saving on, Banquo saves the invite in the cloud and shows it ready to send: Open in Gmail, Open in Mail App or Copy Invite (a plain mailto link did nothing on a Mac with no mail app set up). Pending invites get an Email Invite button to show it again.
- The invited person signs in at Settings, Cloud Account with that email and gets a code. Banquo adds them to the theatre as staff, and they click Use Cloud Copy. Their user record turns active.
- Staff can't replace or delete the theatre's cloud copy.
- Remove or Cancel Invite takes them out of the cloud copy first.
- Setup: Jeremy runs `supabase/step5-staff-invites.sql` in Supabase once.
- Staff user records never had temporary passwords; only client org admins (Organization settings) do, and those are left as they are.

### Acceptance

- [ ] Adding a user with cloud saving on shows the invite ready to send.
- [ ] The invited email can sign in, sees "You've joined your theatre's cloud copy" and only Use Cloud Copy.
- [ ] After Use Cloud Copy, the theatre's data shows and the user shows as active for the owner.
- [ ] Cancel Invite and Remove take the person out of the cloud copy.
- [ ] With cloud saving off, Pending Invitations says to turn on cloud saving first.

## Decisions

- 2026-12-31, Jeremy: early access framing, FAQ focuses on cloud saving and backups, not on what can go wrong.
- 2026-12-31, Jeremy: show Cloud Account to everyone; invites from his own mail app.
