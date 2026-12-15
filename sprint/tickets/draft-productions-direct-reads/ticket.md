Requirements current as of 2026-12-15. Reflects all decisions through 2026-12-15.

# Screens that read saved productions on their own don't handle unreadable data

**Type:** Bug
**Lane:** Bug (proposed, D1)
**Severity:** Medium (proposed, D1)

## Summary

This is the named follow-up to "App goes to a black screen when saved productions can't be read" (its D2, decided 2026-12-14). That ticket stopped the black screen, added the productions recovery message (parent C1) and made the shared productions save refuse to write while the data is unreadable. It left alone the places that read the saved productions on their own. The Conductor's inventory (source.md, 2026-12-15) found 33 of them in 20 screens and services. While the productions data can't be read, they behave in four ways that are each wrong in a different way:

- **Saves that are safe by accident.** Six spots read the productions and then save them. Today each one stops before saving only because its read fails first. Some of them still show the change on screen as if it was saved (Scene Builder, production images), or quietly drop it with no message (budget royalty and break-even settings).
- **False "nothing".** Some spots show an empty or zero state as if it were real: an actor sees no productions in the actor portal and an empty personal calendar, as if not cast in anything; actor production counts on the Actors roster can read 0.
- **Whole screen replaced.** Screens where most of the content doesn't need productions (main dashboard, Board Dashboard, Add Donation form, donor portal and giving form, actor portal dashboard) are replaced in full by the recovery message, so staff can't log a donation and actors can't read their messages until the data is fixed.
- **Clicks that fail silently.** For example the Financial view's **Manage** budget button does nothing.

Who it affects: every role whose screens read productions on their own: admins and other staff, board members, actors (actor portal and calendar) and donors (donor portal and giving form).

How much of this the ticket fixes is open (D2). Making every save refuse on purpose and ending the silent failures is in every option.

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

Whole screen replaced:

10. Damage the data with `qa.damage('{broken')` and reload.
11. Open the main dashboard, the Board Dashboard, the Add Donation form, the donor portal and its giving form, and the actor portal dashboard.

Clicks that fail silently:

12. Restore healthy data and reload. Open Financial, production budgets tab.
13. Damage the data with `qa.damage('{broken')` without reloading, then press **Manage** on a production's budget.

Undo: `qa.restore()` and reload.

## Expected Behavior

- No change is ever written to productions data that can't be read. After every step above, `qa.check()` reports the data unchanged, byte for byte.
- A change that wasn't saved never looks saved. The user is told in plain words that their change wasn't saved and that nothing was changed.
- No screen shows an empty list, an empty calendar, a zero count or an "all clear" because the productions couldn't be read.
- A click that needs productions always gives a visible answer.
- Where the recovery message shows, and whether screens that mostly don't need productions keep working around it, depends on D2.

## Actual Behavior

From the Conductor's code reading on 2026-12-15, not run in a browser, except where marked:

- **Scene Builder:** the renamed or added scene shows on screen as if saved. No message. Nothing is saved; the console shows an error. (Seen in a browser: QA row E8 of the parent ticket, 2026-12-15.)
- **Production images:** the image list shows the change; the save fails with no message.
- **Royalty settings (Production Budget):** the fields show the new values; no "Saved" tick, no message.
- **Break-even settings:** no "Saved" tick, no message.
- **Actor portal:** the productions list is empty, as if the actor isn't cast in anything. The personal calendar is empty.
- **Actors roster and actor profile:** every actor shows 0 productions with some kinds of damage; with others the screen is replaced by the recovery message.
- **Main dashboard, Board Dashboard, Add Donation form, donor portal and giving form, actor portal dashboard:** the whole screen is replaced by the recovery message (parent C1), including the parts that don't need productions (donations, donors, runway, actor messages and profile).
- **Financial, Manage button:** nothing happens. No message; console error only.

No data is lost today: every save stops before writing because its own read fails first.

## Business Rules

1. **What "can't be read" means.** Same as Business Rule 1 of "App goes to a black screen when saved productions can't be read": the saved productions data is present but can't be read as a list of productions. That covers damaged text and text that reads as something other than a list (for example `{}` or `42`).
   - No saved productions data at all (first use) is not a failure, as on the parent ticket.
   - ⚠️ Assumption: a list that reads correctly but holds a damaged entry (for example an empty entry among real productions) stays out of scope here too. It is proposed as its own follow-up candidate (see Out of Scope and Related). It does not block this ticket.
2. **Never write over unreadable productions data.** While the data can't be read, none of the spots that read and then save productions on their own writes anything, and the stored value stays byte for byte as it was. They refuse on purpose, not because an earlier step happened to fail. In plain terms this covers: saving a production from the Productions page, every Scene Builder save, adding or removing a production image, saving royalty settings, saving break-even settings, and the clean-up step when an actor accepts an audition invitation in Messages. This extends parent Business Rule 6 to these spots.
3. **A refused save never looks saved.** This extends parent Business Rule 7. When a save is refused under Business Rule 2:
   - no success message and no "Saved" tick appear;
   - the user is told in words that their change wasn't saved and that nothing was changed (C1);
   - the unsaved change doesn't stay on screen looking saved.
   - ⚠️ Assumption: after the C1 message, the screen shows the recovery message (parent C1, full or limited by role) in place of its content, exactly as it would after a reload. What the user had just typed is not kept. The data can't be saved anyway, and keeping it on screen risks it looking saved.
   - ⚠️ Assumption: the audition invitation clean-up in Messages is the exception. Accepting the invitation still works as today; only the productions clean-up is skipped, with no message, because the user never sees that step.
4. **Never a false "nothing".** This extends parent Business Rule 5 to the spots that read on their own. While the data can't be read, none of these shows an empty list, empty calendar, zero count or "all clear" as if it were real:
   - the actor portal's productions list;
   - the actor's personal calendar;
   - actor production counts on the Actors roster and actor profile;
   - the Board Dashboard's list of productions at risk;
   - the Financial view's break-even warning icon;
   - the Scene Builder cast list.
   What shows in their place depends on D2 (Business Rule 6).
5. **Clicks that need productions never fail silently.** Pressing a control that needs productions while they can't be read gives a visible answer. Today that applies to the Financial view's **Manage** budget button and to the saves in Business Rule 2.
   - ⚠️ Assumption: the visible answer for **Manage** is the recovery message (parent C1) in place of the screen. No new copy.
6. **Where the recovery message shows: pending D2.**
   - Under option A: every screen above that can't work without productions shows the recovery message (parent C1) in place of its whole content, as today. This includes the actor portal, the actor's personal calendar and the Actors roster, which today can show a false empty or zero instead (Business Rule 4).
   - Under option B: on the main dashboard, Board Dashboard, Add Donation form, donor portal and giving form, and actor portal dashboard, only the parts that need productions show an inline version of the recovery message (C2), and the rest of the screen keeps working. The Add Donation form and donor giving form can still be completed without linking a production (C3). Everything else follows option A.
   - Under option C: option B, plus inline treatment on the Financial dashboard's production budgets tab (other tabs keep working), the Actors roster and actor profile (counts shown as not available, C4), the actor's personal calendar and the department dashboard.
   - ⚠️ Assumption (B and C only): a figure that depends on productions (for example budget totals or break-even) never keeps showing on its own. Only figures that don't use productions at all keep working.
7. **Who sees what.** Follows parent Business Rule 11 and D4 of that ticket. Staff get the full recovery message with **Download Productions Data**; actors and donors get the limited one (parent C3). Any inline version (C2) follows the same split.
8. **The guard lifts on its own.** Same as parent Business Rule 9: once a later read succeeds, every spot above behaves exactly as today, with no leftover message.
9. **Spots left as they are.** ⚠️ Assumption: these already behave acceptably and are not changed:
   - Sound and Lighting refreshing after a change keep showing the last good data;
   - the department dashboard refreshing when the window regains focus keeps showing the last good data (except under option C);
   - the audition confirmed message leaves out the production title.
   These match the parent ticket's edge case that a screen already open keeps what it loaded. None of them saves productions.
10. **Already safe on purpose.** Not changed: the Production Budget cost sync and its own error (from "Budget cost totals empty when scenes live under acts"), the recovery message's download, and the deliberate replacements (Restore from Backup, Restore Demo Data, Reset All Data; parent Business Rule 8).
11. **No change to how data is stored.** No key is renamed, moved, removed or reshaped, and no new saved key is added (parent Business Rule 12).

🚨 DECISION REQUIRED (D1)
Question: Confirm the lane and severity for this ticket.
Option A: Lane Bug, severity Medium. No data is lost today, and the parent ticket already removed the black screen; what's left is accidental safety, edits that look saved, and false empty states, all only while the data is damaged.
Option B: Lane Bug, severity High. Same reasoning as the parent: the only thing stopping a silent overwrite of every production is an accident, and actors are told they aren't cast in anything.
Recommendation: Option A. Damaged productions data is rare, and the worst outcome (losing productions) can't happen today. Medium still keeps it ahead of polish work.
Needs input from: Product Owner and Stakeholder / Project Manager
Blocks: Gate

🚨 DECISION REQUIRED (D2)
Question: How much should this ticket fix?
Option A, safety only: every save refuses on purpose and never looks saved (Business Rules 2 and 3); the spots that show a false "nothing" (actor portal list, actor calendar, actor counts, Board Dashboard at-risk list) stop pretending and show the recovery message instead; clicks that fail say so; screens that are fully replaced by the recovery message today stay that way. Smallest retest: about a dozen spots, mostly checked by damaging the data while a screen is open, one short new message (C1), no new screen layouts.
Option B, A plus keep the rest of key screens working: the main dashboard, Board Dashboard, Add Donation form, donor portal and giving form, and actor portal dashboard show an inline message only where productions are needed, so staff can still log donations, the board can still see runway and donations, donors can still give, and actors can still read their messages. Adds new inline states on six screens (each checked with healthy, damaged and repaired data, both themes, keyboard and screen reader), a UX spec and two more messages (C2, C3). Roughly doubles the retest.
Option C, B plus the remaining screens: also the Financial production budgets tab, Actors roster and actor profile counts, actor personal calendar and department dashboard. Most of these gain little: the department dashboard is mostly productions, and Scene Builder's cast column already sits inside a screen that shows the recovery message. Adds one more message (C4) and the largest retest.
Recommendation: Option A. It closes the real risks (a future change turning accidental safety into an overwrite, edits that look saved, actors told they aren't cast) with the least retest for one developer. Damaged data is rare and the parent ticket already gives a clear way out. If losing the Add Donation form during a failure matters, B's donation screens could be a later, separate ticket.
Needs input from: Product Owner and Stakeholder / Project Manager
Blocks: UX, Copy, Gate

## Copy

Not written yet. See Copy needed in Open Items. Parent copy (parent C1 to parent C5) is reused as approved and is not rewritten here.

## Acceptance Criteria

Every check uses a test browser profile. "Damaged" means `{broken` unless stated; repeat each data check with `{}` and `42`. "Unchanged" means `qa.check()` reports the productions data byte for byte unchanged.

Saves (every option):

- [ ] With healthy data, open each of these, damage the data without reloading, then try to save: a production on the Productions page, a Scene Builder edit, adding and removing a production image, royalty settings, break-even settings. Each time the data is unchanged.
- [ ] Each of those attempts shows C1, shows no success message and no "Saved" tick, and does not leave the change on screen looking saved. The screen then shows the recovery message (parent C1 full for staff).
- [ ] As an actor, accept an audition invitation in Messages while the data is damaged: the accept works as today and the data is unchanged.
- [ ] Restore healthy data: every save above works as today with no leftover message.

False "nothing" (every option):

- [ ] Signed in as an actor with damaged data, the actor portal never shows an empty productions list and the personal calendar never shows an empty calendar as if real.
- [ ] As Admin with damaged data, the Actors roster and actor profile never show 0 productions for an actor.
- [ ] With damaged data, the Board Dashboard never says no productions are at risk, and the Financial view never drops the break-even warning because the data couldn't be read.

Clicks (every option):

- [ ] Open Financial, production budgets tab, with healthy data; damage the data without reloading; press **Manage**. A visible answer appears (the recovery message) and the data is unchanged.

Where the message shows (depends on D2):

- [ ] Option A: each screen in Business Rule 6 that can't work without productions shows the recovery message in place of its content, full for staff and limited for actors and donors (parent Business Rule 11).
- [ ] Option B or C only: on the main dashboard, Board Dashboard, donor portal and actor portal dashboard, only the parts that need productions show C2; donations, donors, runway, actor messages and profile still show and work. Staff see the full inline version; actors and donors see the limited one.
- [ ] Option B or C only: the Add Donation form and the donor giving form can be completed and saved without a production, with C3 shown where productions would be listed. The productions data is unchanged afterwards.
- [ ] Option C only: the Financial dashboard's other tabs work while the production budgets tab shows C2; the Actors roster and profile show C4 in place of counts; the actor's personal calendar and the department dashboard show C2 where productions are needed.
- [ ] Every new message is announced to screen readers when it appears, and every control it offers works by keyboard with a visible focus ring.

No regressions:

- [ ] With healthy data, every screen above looks and behaves exactly as today.
- [ ] With no productions data at all (new browser profile), first-run sample data is added as today.
- [ ] The QA plan for "App goes to a black screen when saved productions can't be read" still passes.

## Impact Checks

- **Notifications and communications:** No outbound communications. C1 to C4 are on-screen messages. Accepting an audition invitation works as today; only its productions clean-up is skipped while the data is damaged.
- **Permissions:** No change to what any role can do. Who gets **Download Productions Data** follows the parent's D4: staff get it; actors (and anyone on the actor portal) and donors on the donor portal do not. Any inline version follows the same split.
- **Data and reporting:** Protective only: no write to unreadable productions data from any spot (Business Rule 2), no new key (Business Rule 11). Reporting spots that read productions (Board Dashboard at-risk list, break-even warning, budget widget, actor counts) never show false zeros or all clear while the data is damaged. Under options B and C, figures that don't use productions (donations, donors, runway) keep showing. ❓ Gap: whether weeks of runway uses any productions data; if it does, it falls under the Business Rule 6 assumption and shows the inline message instead.
- **Integrations:** No impact identified. Banquo has no connected third party systems.

## Business Impact

Damaged productions data is rare, but when it happens:

- An actor is told, in effect, that they aren't cast in anything.
- A stage manager or designer edits Scene Builder and sees the change, but it was never saved.
- The only thing keeping every production safe from being overwritten is that each read happens to fail first. Any later change that makes one of these reads quietly return "no productions" would let the next save wipe the theatre's productions, with no way back.

Under option A the cost of a failure is that whole screens wait for the data to be fixed. Options B and C keep donations, runway and actor messages usable during the failure.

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
- **"May not be small" signals** (flagged, not decided): the work spans several workflows (Scene Builder, budget, Messages, dashboards, actor and donor portals), and options B and C add new states to six to ten screens.

## Dependencies

- **"App goes to a black screen when saved productions can't be read"** must ship first. This ticket reuses its definitions, its recovery message (parent C1 to parent C5) and its rules on who gets the download. ⚠️ Assumption: work starts after that ticket is merged (it is Ready for Dev, awaiting manual QA).
- **"Board Dashboard over-budget colour reads only the flat scene list"** also changes the Board Dashboard. Under option B or C, retest the two together.
- **"Unreadable budget data may be overwritten with a blank budget"** covers the budget data, not the productions data. The royalty and break-even saves here touch productions; no overlap in rules, but both touch the Production Budget, so retest together if built close in time.

## Out of Scope and Related

- **Follow-up candidate: a productions list that reads but holds a damaged entry** (Business Rule 1 assumption, carried from the parent ticket).
- **Follow-up candidate, carried from the parent: unreadable contacts, donations, campaigns or donor levels at start-up.**
- **Follow-up candidate, carried from the parent: first-run sample data can replace healthy productions when saved contacts are missing.**
- **Keyboard focus jumps to the start of the page after choosing a sidebar link** (parent D6): its own Accessibility & Polish candidate.
- **The Production Budget cost sync's own error**, from "Budget cost totals empty when scenes live under acts": unchanged.

## Open Items

🚨 D1 (lane and severity) and D2 (scope) are open; full blocks under Business Rules.

Copy needed:
- C1 (every option): a short message that the change the user just made wasn't saved because the saved productions can't be read, and that nothing was changed. Where: after a refused save in Scene Builder, production images, royalty settings, break-even settings and the Productions page. Same for every role. The copywriter may judge whether it can lead into the recovery message (parent C1) that follows it.
- C2 (only if D2 is B or C): an inline version of parent C1 for a panel inside a screen that otherwise works: this part needs the productions, they couldn't be read, nothing was changed, the rest of the screen still works. Full version for staff (with the download or a pointer to it) and limited version for actors and donors, matching parent C1 and parent C3.
- C3 (only if D2 is B or C): a note in the Add Donation form and donor giving form where productions would be listed, saying productions can't be listed right now and the donation can still be recorded or given without one.
- C4 (only if D2 is C): a marker for a production count that can't be worked out (Actors roster and actor profile).

⚠️ Assumption: Business Rule 1 default (a list with a damaged entry is out of scope).
⚠️ Assumption: Business Rule 3 defaults (after a refused save the screen shows the recovery message and the typed change is not kept; the Messages invitation clean-up is skipped with no message).
⚠️ Assumption: Business Rule 5 default (**Manage** shows the recovery message, no new copy).
⚠️ Assumption: Business Rule 6 default for B and C (figures that depend on productions never keep showing on their own).
⚠️ Assumption: Business Rule 9 defaults (Sound and Lighting refresh, department dashboard focus refresh and the audition confirmed message stay as they are).
⚠️ Assumption: blocked storage is treated as unreadable.
⚠️ Assumption: this ticket starts after the parent ticket is merged.
❓ Gap: whether weeks of runway on the Board Dashboard uses productions data (matters only for options B and C). Non-blocking; ux-ui or the Gate can confirm from the code.
❓ Gap: whether the actor's personal calendar shows anything besides production events (matters only for option C). Non-blocking.
❓ Gap: behavior outside Scene Builder is from code reading, not yet seen in a browser. Non-blocking.

## Revision Log

2026-12-15 | All | Drafted from the parent ticket's named follow-up and the Conductor's inventory of 33 direct reads | Drafted by product-manager, pending D1 and D2
