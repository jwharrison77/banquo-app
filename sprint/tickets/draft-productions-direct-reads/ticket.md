Requirements current as of 2026-12-15. Reflects all decisions through 2026-12-15.

# Screens that read saved productions on their own don't handle unreadable data

**Type:** Bug
**Lane:** Bug
**Severity:** Medium

## Summary

This is the named follow-up to "App goes to a black screen when saved productions can't be read" (its D2, decided 2026-12-14). That ticket stopped the black screen, added the productions recovery message (parent C1) and made the shared productions save refuse to write while the data is unreadable. It left alone the places that read the saved productions on their own. The Conductor's inventory (source.md, 2026-12-15) found 33 of them in 20 screens and services. While the productions data can't be read, three kinds of them are wrong, and this ticket fixes those (D2, option A, safety only):

- **Saves that are safe by accident.** Six spots read the productions and then save them. Today each one stops before saving only because its read fails first. Some of them still show the change on screen as if it was saved (Scene Builder, production images), or quietly drop it with no message (budget royalty and break-even settings).
- **False "nothing".** Some spots show an empty or zero state as if it were real: an actor sees no productions in the actor portal and an empty personal calendar, as if not cast in anything; actor production counts on the Actors roster can read 0.
- **Clicks that fail silently.** For example the Financial view's **Manage** budget button does nothing.

Screens that are replaced in full by the recovery message today (main dashboard, Board Dashboard, Add Donation form, donor portal and giving form, actor portal dashboard and others) stay that way. Keeping the parts of those screens that don't need productions working is a follow-up candidate (see Out of Scope and Related).

Who it affects: every role whose screens read productions on their own: admins and other staff, board members, actors (actor portal and calendar) and donors (donor portal and giving form).

**Note on numbering.** Copy and decision numbers in this ticket (C1, D1 and so on) are this ticket's own. The approved copy from the parent ticket is always written here as "parent C1", "parent C3" and so on.

## Steps to Reproduce

Do this only in a test browser profile (for example the Banquo QA Chrome profile). These steps damage the saved productions data in that browser. The helpers `qa.damage()`, `qa.check()` and `qa.restore()` are the ones from the QA plan of "App goes to a black screen when saved productions can't be read".

Setup:

1. Open Banquo with healthy data and sign in as Admin. Confirm the dashboard and the Productions page show productions.
2. Open the browser's developer console (in Chrome: View > Developer > JavaScript Console) and load the QA helpers.

Saving after the data breaks:

3. Open a production's Scene Builder.
4. In the console, damage the data: `qa.damage('{broken')`.
5. Rename a scene, or add one. Look at the screen, then run `qa.check()`.
6. Restore (`qa.restore()`), reload, and repeat steps 3 to 5 with: adding or removing a production image; changing royalty settings in the Production Budget; changing break-even settings.

False "nothing":

7. Damage the data with `qa.damage('{}')`, then later with `qa.damage('42')`, and reload each time.
8. Sign in as an actor and open the actor portal. Look at the productions list in the portal's sidebar, then open the actor's personal calendar.
9. As Admin, open the Actors roster and an actor's profile. Look at each actor's production count.

Clicks that fail silently:

10. Restore healthy data and reload. Open Financial, production budgets tab.
11. Damage the data with `qa.damage('{broken')` without reloading, then press **Manage** on a production's budget.

Undo: `qa.restore()` and reload.

## Expected Behavior

- No change is ever written to productions data that can't be read. After every step above, `qa.check()` reports the data unchanged, byte for byte.
- A change that wasn't saved never looks saved. The user is told in plain words that their change wasn't saved and that nothing was changed (C1).
- No screen shows an empty list, an empty calendar, a zero count or an "all clear" because the productions couldn't be read. Where that would happen, the recovery message (parent C1, full or limited by role) shows instead.
- A click that needs productions always gives a visible answer.
- Screens that already show the recovery message in place of their whole content keep doing so.

## Actual Behavior

From the Conductor's code reading on 2026-12-15, not run in a browser, except where marked:

- **Scene Builder:** the renamed or added scene shows on screen as if saved. No message. Nothing is saved; the console shows an error. (Seen in a browser: QA row E8 of the parent ticket, 2026-12-15.)
- **Production images:** the image list shows the change; the save fails with no message.
- **Royalty settings (Production Budget):** the fields show the new values; no "Saved" tick, no message.
- **Break-even settings:** no "Saved" tick, no message.
- **Actor portal:** the productions list is empty, as if the actor isn't cast in anything. The personal calendar is empty.
- **Actors roster and actor profile:** every actor shows 0 productions with some kinds of damage; with others the screen is replaced by the recovery message.
- **Financial, Manage button:** nothing happens. No message; console error only.

No data is lost today: every save stops before writing because its own read fails first.

## Business Rules

1. **What "can't be read" means.** Same as Business Rule 1 of "App goes to a black screen when saved productions can't be read": the saved productions data is present but can't be read as a list of productions. That covers damaged text and text that reads as something other than a list (for example `{}` or `42`).
   - No saved productions data at all (first use) is not a failure, as on the parent ticket.
   - ⚠️ Assumption: a list that reads correctly but holds a damaged entry (for example an empty entry among real productions) stays out of scope here too. It is proposed as its own follow-up candidate (see Out of Scope and Related).
2. **Never write over unreadable productions data.** While the data can't be read, none of the spots that read and then save productions on their own writes anything, and the stored value stays byte for byte as it was. They refuse on purpose, not because an earlier step happened to fail. In plain terms this covers: saving a production from the Productions page, every Scene Builder save, adding or removing a production image, saving royalty settings, saving break-even settings, and the clean-up step when an actor accepts an audition invitation in Messages. This extends parent Business Rule 6 to these spots.
3. **A refused save never looks saved.** This extends parent Business Rule 7. When a save is refused under Business Rule 2:
   - no success message and no "Saved" tick appear;
   - the user is told in words that their change wasn't saved and that nothing was changed (C1, same words for every role and every surface);
   - the unsaved change doesn't stay on screen looking saved.
   - ⚠️ Assumption: after the C1 message, the screen shows the recovery message (parent C1, full or limited by role) in place of its content, exactly as it would after a reload. What the user had just typed is not kept. The data can't be saved anyway, and keeping it on screen risks it looking saved. If ux-ui keeps the screen in place instead, the C1 variant applies (see Copy).
   - ⚠️ Assumption: C1 shows once per refused save. A quick second refused save shows the same words again; ux-ui decides whether screen readers hear it again, as with parent C4.
   - ⚠️ Assumption: the audition invitation clean-up in Messages is the exception. Accepting the invitation still works as today; only the productions clean-up is skipped, with no message, because the user never sees that step.
4. **Never a false "nothing".** This extends parent Business Rule 5 to the spots that read on their own. While the data can't be read, none of these shows an empty list, empty calendar, zero count or "all clear" as if it were real:
   - the actor portal's productions list;
   - the actor's personal calendar;
   - actor production counts on the Actors roster and actor profile;
   - the Board Dashboard's list of productions at risk;
   - the Financial view's break-even warning icon;
   - the Scene Builder cast list.
   In their place, the recovery message shows (Business Rule 6).
5. **Clicks that need productions never fail silently.** Pressing a control that needs productions while they can't be read gives a visible answer. Today that applies to the Financial view's **Manage** budget button and to the saves in Business Rule 2.
   - ⚠️ Assumption: the visible answer for **Manage** is the recovery message (parent C1) in place of the screen. No new copy.
6. **Where the recovery message shows.** No new screen layouts and no inline or partial messages (D2, option A).
   - Screens that show the recovery message in place of their whole content today keep doing so, unchanged: the main dashboard, Board Dashboard, department dashboard, Add Donation form, Financial dashboard (production budgets tab), donor portal and giving form, actor portal dashboard and Scene Builder. This covers the Board Dashboard at-risk list, the break-even warning icon and the Scene Builder cast list in Business Rule 4.
   - The actor portal (its productions list), the actor's personal calendar, and the Actors roster and actor profile show the recovery message in place of their content, as they would after a reload, rather than a false empty or zero.
   - ⚠️ Assumption, ux-ui to confirm: because the actor portal's productions list sits in the portal's sidebar on every portal page, the limited recovery message replaces the actor portal page the next time it loads or the actor moves to another portal page. A portal page already open keeps what it loaded (Business Rule 9), so accepting an audition invitation on an open Messages page still works (Business Rule 3).
   - Accepted with D2: while the data can't be read, staff can't use the Add Donation form, donors can't give and actors can't read their messages until the data is fixed, as today.
7. **Who sees what.** Follows parent Business Rule 11 and D4 of that ticket. Staff get the full recovery message with **Download Productions Data**; actors and donors get the limited one (parent C3). C1 itself is the same for every role.
8. **The guard lifts on its own.** Same as parent Business Rule 9: once a later read succeeds, every spot above behaves exactly as today, with no leftover message.
9. **Spots left as they are.** ⚠️ Assumption: these already behave acceptably and are not changed:
   - Sound and Lighting refreshing after a change keep showing the last good data;
   - the department dashboard refreshing when the window regains focus keeps showing the last good data;
   - the audition confirmed message leaves out the production title.
   These match the parent ticket's edge case that a screen already open keeps what it loaded. None of them saves productions.
10. **Already safe on purpose.** Not changed: the Production Budget cost sync and its own error (from "Budget cost totals empty when scenes live under acts"), the recovery message's download, and the deliberate replacements (Restore from Backup, Restore Demo Data, Reset All Data; parent Business Rule 8).
11. **No change to how data is stored.** No key is renamed, moved, removed or reshaped, and no new saved key is added (parent Business Rule 12).

## Copy

C1 is written by the copywriter (copy.md, 2026-12-15) and is **pending Product Owner approval**. It is not approved yet. Parent copy (parent C1 to parent C5) is reused as approved and is not rewritten here.

**C1: change not saved, productions can't be read.** Shown when a save is refused under Business Rules 2 and 3: a Scene Builder edit, adding or removing a production image, royalty settings and break-even settings in the Production Budget, and saving a production on the Productions page. Same text for every role. One line, two short sentences. No "try again", because a second save is refused the same way until the data is restored.

> Couldn't save your change because the saved productions couldn't be read. Nothing was changed.

Variant, used only if ux-ui keeps the screen in place and no recovery message follows the refusal:

> Couldn't save your change because the saved productions couldn't be read. Nothing was changed. Reload the page to see what to do next.

Copywriter's assumptions, for ux-ui to confirm:

- ⚠️ Assumption (surface): C1 shows in two places with the same words: an error toast, the same channel parent C1b uses, tied to the press; and the status line of the recovery message that replaces the screen straight after, because the parent ux-spec found the toast is not announced to screen readers and the status line is. The status line sits under the parent C1 heading "Couldn't read the saved productions", so the repeat of "couldn't be read" is deliberate, as in parent C4. The next step (download, restore, or telling the person who manages Banquo) comes from the recovery message, so C1 carries no role-specific step.
- ⚠️ Assumption: "your change" covers every surface, including one press that saves several fields (royalty and break-even settings) or one image, so one string works on all five surfaces and for every role.
- ⚠️ Assumption: C1 does not say the typed change is gone. The recovery message replaces the screen, so the user sees the edit disappear. If ux-ui keeps the screen and the edit on view instead, C1 stays true, but the screen must not look saved (Business Rule 3).
- ⚠️ Assumption: the variant's "Reload the page" is true because a reload shows the recovery message with the right next step for the role. It is not a promise that reloading fixes the data. Under the Business Rule 3 assumption the variant is not used.

## Acceptance Criteria

Every check uses a test browser profile. "Damaged" means `{broken` unless stated; repeat each data check with `{}` and `42`. "Unchanged" means `qa.check()` reports the productions data byte for byte unchanged.

Saves:

- [ ] With healthy data, open each of these, damage the data without reloading, then try to save: a production on the Productions page, a Scene Builder edit, adding and removing a production image, royalty settings, break-even settings. Each time the data is unchanged.
- [ ] Each of those attempts shows C1 in the approved wording, shows no success message and no "Saved" tick, and does not leave the change on screen looking saved. The screen then shows the recovery message: full for staff, limited for actors and donors.
- [ ] As an actor, with Messages already open, damage the data and accept an audition invitation: the accept works as today and the data is unchanged.
- [ ] Restore healthy data: every save above works as today with no leftover message.

False "nothing":

- [ ] Signed in as an actor with damaged data, the actor portal never shows an empty productions list and the personal calendar never shows an empty calendar. The limited recovery message shows in their place, with no **Download Productions Data**.
- [ ] As Admin with damaged data, the Actors roster and actor profile never show 0 productions for an actor. The full recovery message shows in their place.
- [ ] With damaged data, the Board Dashboard never says no productions are at risk, and the Financial view never drops the break-even warning because the data couldn't be read. Both screens show the recovery message as today.

Clicks:

- [ ] Open Financial, production budgets tab, with healthy data; damage the data without reloading; press **Manage**. The recovery message appears and the data is unchanged.

Accessibility:

- [ ] C1 is announced to screen readers when it appears, and the recovery message that follows works by keyboard with a visible focus ring, as on the parent ticket.

No regressions:

- [ ] With damaged data, the main dashboard, Board Dashboard, department dashboard, Add Donation form, Financial production budgets tab, donor portal and giving form, and actor portal dashboard show the recovery message in place of their content, as today.
- [ ] With healthy data, every screen above looks and behaves exactly as today.
- [ ] With no productions data at all (new browser profile), first-run sample data is added as today.
- [ ] The QA plan for "App goes to a black screen when saved productions can't be read" still passes.

## Impact Checks

- **Notifications and communications:** No outbound communications. C1 is an on-screen message. Accepting an audition invitation works as today; only its productions clean-up is skipped while the data is damaged.
- **Permissions:** No change to what any role can do. Who gets **Download Productions Data** follows the parent's D4: staff get it; actors (and anyone on the actor portal) and donors on the donor portal do not. C1 is the same for every role.
- **Data and reporting:** Protective only: no write to unreadable productions data from any spot (Business Rule 2), no new key (Business Rule 11). Reporting spots that read productions (Board Dashboard at-risk list, break-even warning, budget widget, actor counts) never show false zeros or all clear while the data is damaged; they show the recovery message instead. Donation, donor and runway figures on screens that are fully replaced today stay unavailable during a failure, as today.
- **Integrations:** No impact identified. Banquo has no connected third party systems.

## Business Impact

Damaged productions data is rare, but when it happens:

- An actor is told, in effect, that they aren't cast in anything.
- A stage manager or designer edits Scene Builder and sees the change, but it was never saved.
- The only thing keeping every production safe from being overwritten is that each read happens to fail first. Any later change that makes one of these reads quietly return "no productions" would let the next save wipe the theatre's productions, with no way back.

The cost this ticket accepts (D2): during a failure, whole screens, including the Add Donation form, the donor giving form and actor messages, wait for the data to be fixed, as today.

## Affected Environments

Live site (banquo.app) and local development. Desktop browsers. Scene Builder behavior seen in Chrome (automated QA run of the parent ticket, 2026-12-15).

## Regression Note

Not a regression. These spots have behaved this way since they were written. The parent ticket made them easier to reach, because the app no longer goes to a black screen first.

## Evidence

- Conductor's inventory in source.md, read from main at 0492e57 on 2026-12-15: 33 direct reads or writes in 20 files, grouped as saves (A1 to A6), false "nothing" (B1 to B8), whole screen replaced (C1 to C8 in that table, not this ticket's copy numbers) and silent clicks (D1 to D3 in that table). File and line detail lives there.
- Parent build notes, Known limits: the direct reads are unchanged; those in click handlers fail silently with a console error and save nothing.
- Parent QA row E8, 2026-12-15: a Scene Builder edit after damaging the data showed a console error from Scene Builder's own save; the data passed the unchanged check.

## Edge Cases and Notes

- **Data damaged while a screen is open** (in another tab, or by a browser extension). This is the main way to reach the save spots. The first refused save follows Business Rule 3.
- **Data repaired while a screen is open.** The next read succeeds and the next save works (Business Rule 8). Edits refused earlier are not replayed.
- **What the user typed before a refused save is lost** (Business Rule 3 assumption). Accepted, because it could not be saved.
- **Browser storage blocked entirely.** ⚠️ Assumption: treated as unreadable, as on the parent ticket.
- **Admin previewing the actor portal.** Follows parent Business Rule 11: the actor portal page gets the limited version.
- **Actor counts with damage that doesn't crash today.** Some kinds of damage give 0 rather than a crash (Actual Behavior). Both cases must follow Business Rule 4.
- **"May not be small" signal** (flagged, not decided): the work spans several workflows (Scene Builder, Production Budget, Messages, Financial, Actors roster, actor portal).

## Dependencies

- **"App goes to a black screen when saved productions can't be read"** must ship first. This ticket reuses its definitions, its recovery message (parent C1 to parent C5) and its rules on who gets the download. ⚠️ Assumption: work starts after that ticket is merged (it is Ready for Dev, awaiting manual QA).
- **"Unreadable budget data may be overwritten with a blank budget"** covers the budget data, not the productions data. The royalty and break-even saves here touch productions; no overlap in rules, but both touch the Production Budget, so retest together if built close in time.

## Out of Scope and Related

- **Follow-up candidate: keep the rest of key screens working during a productions failure** (D2 option B, not taken 2026-12-15). On the main dashboard, Board Dashboard, Add Donation form, donor portal and giving form, and actor portal dashboard, only the parts that need productions would show an inline version of the recovery message, so staff could still log donations, the board could still see runway and donations, donors could still give and actors could still read their messages. It would need a UX spec and new copy (an inline recovery message, and a note that a donation can be recorded without a production). Open question to carry: whether weeks of runway on the Board Dashboard uses productions data. Retest with "Board Dashboard over-budget colour reads only the flat scene list" if picked up, since both change the Board Dashboard.
- **Follow-up candidate: inline treatment on the remaining screens** (D2 option C, not taken 2026-12-15): the Financial dashboard's production budgets tab with the other tabs still working, Actors roster and actor profile counts shown as not available, the actor's personal calendar and the department dashboard. Open question to carry: whether the actor's personal calendar shows anything besides production events.
- **Follow-up candidate: a productions list that reads but holds a damaged entry** (Business Rule 1 assumption, carried from the parent ticket).
- **Follow-up candidate, carried from the parent: unreadable contacts, donations, campaigns or donor levels at start-up.**
- **Follow-up candidate, carried from the parent: first-run sample data can replace healthy productions when saved contacts are missing.**
- **Keyboard focus jumps to the start of the page after choosing a sidebar link** (parent D6): its own Accessibility & Polish candidate.
- **The Production Budget cost sync's own error**, from "Budget cost totals empty when scenes live under acts": unchanged.

## Open Items

❓ Gap: C1 is not yet approved by the Product Owner. Needed before the Gate; best asked together with ux-ui's choice of surface, since that decides whether the main text or the variant is used.
⚠️ Assumption: Business Rule 1 default (a list with a damaged entry is out of scope).
⚠️ Assumption: Business Rule 3 defaults (after a refused save the screen shows the recovery message and the typed change is not kept; C1 shows once per refused save; the Messages invitation clean-up is skipped with no message).
⚠️ Assumption: Business Rule 5 default (**Manage** shows the recovery message, no new copy).
⚠️ Assumption: Business Rule 6 default for the actor portal (the limited recovery message replaces the portal page on its next load or page change; an open page keeps what it loaded). ux-ui to confirm.
⚠️ Assumption: Business Rule 9 defaults (Sound and Lighting refresh, department dashboard focus refresh and the audition confirmed message stay as they are).
⚠️ Assumption: the copywriter's C1 assumptions in the Copy section (surface, one string for every surface, no mention of the lost edit, when the variant applies). ux-ui to confirm.
⚠️ Assumption: blocked storage is treated as unreadable.
⚠️ Assumption: this ticket starts after the parent ticket is merged.
❓ Gap: behavior outside Scene Builder is from code reading, not yet seen in a browser. Non-blocking.

## Revision Log

2026-12-15 | Header, Summary, Steps to Reproduce, Expected, Actual, Business Rules 3, 4, 6, 7, 9, Copy, Acceptance Criteria, Impact Checks, Business Impact, Edge Cases, Dependencies, Out of Scope and Related, Open Items | Folded D1 (Bug, Medium) and D2 (option A, safety only; options B and C moved to follow-up candidates, C2 to C4 dropped) and C1 copy, pending Product Owner approval | Decided by Jeremy
2026-12-15 | All | Drafted from the parent ticket's named follow-up and the Conductor's inventory of 33 direct reads | Drafted by product-manager, pending D1 and D2
