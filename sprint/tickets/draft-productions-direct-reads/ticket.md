Requirements current as of 2026-12-15. Reflects all decisions through 2026-12-15.

# Screens that read saved productions on their own don't handle unreadable data

**Type:** Bug
**Lane:** Bug
**Severity:** Medium

## Summary

This is the named follow-up to "App goes to a black screen when saved productions can't be read" (its D2, decided 2026-12-14). That ticket stopped the black screen, added the productions recovery message (parent C1) and made the shared productions save refuse to write while the data is unreadable. It left alone the places that read the saved productions on their own. The Conductor's inventory (source.md, 2026-12-15) found 33 of them in 20 screens and services, and the UX spec found three more screens that save through the shared productions save (Props, Set Design and Wardrobe, added by D4). While the productions data can't be read, three kinds of them are wrong, and this ticket fixes those (D2, option A, safety only):

- **Saves that are safe by accident, or refused without saying so.** Six spots read the productions and then save them, and today each one stops before saving only because its read fails first. Props, Set Design and Wardrobe save through the shared save, which refuses with no message. Several of them still show the change on screen as if it was saved (Scene Builder, production images, edits in Props, Set Design and Wardrobe), or quietly drop it (budget royalty and break-even settings).
- **False "nothing".** Some spots show an empty or zero state as if it were real: an actor sees no productions in the actor portal and an empty personal calendar, as if not cast in anything; actor production counts on the Actors roster can read 0.
- **Clicks that fail silently.** For example the Financial view's **Manage** budget button does nothing.

Screens that are replaced in full by the recovery message today (main dashboard, Board Dashboard, Add Donation form, donor portal and giving form, actor portal dashboard and others) stay that way. Keeping the parts of those screens that don't need productions working is a follow-up candidate (see Out of Scope and Related).

Who it affects: every role whose screens read productions on their own: admins and other staff (including the props, set and wardrobe departments), board members, actors (actor portal and calendar) and donors (donor portal and giving form).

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
6. Restore (`qa.restore()`), reload, and repeat steps 3 to 5 with: adding or removing a production image; changing royalty settings in the Production Budget; changing break-even settings; in Scene Builder's Props, Set Design and Wardrobe tabs, editing a field and moving out of it, adding an item, deleting an item, and importing a props or costume file.

False "nothing":

7. Damage the data with `qa.damage('{}')`, then later with `qa.damage('42')`, and reload each time.
8. Sign in as an actor and open the actor portal. Look at the productions list in the portal's sidebar, then open the actor's personal calendar.
9. As Admin, open Contacts, Actors tab, and an actor's profile. Look at each actor's production count.

Clicks that fail silently:

10. Restore healthy data and reload. Open Financial, production budgets tab.
11. Damage the data with `qa.damage('{broken')` without reloading, then press **Manage** on a production's budget.

Undo: `qa.restore()` and reload.

## Expected Behavior

- No change is ever written to productions data that can't be read. After every step above, `qa.check()` reports the data unchanged, byte for byte.
- A change that wasn't saved never looks saved. The user is told in plain words that their change wasn't saved and that nothing was changed (C1), and the recovery message takes the place of the screen.
- No screen shows an empty list, an empty calendar, a zero count or an "all clear" because the productions couldn't be read. Where that would happen, the recovery message (parent C1, full or limited by role) shows instead.
- A click that needs productions always gives a visible answer.
- Screens that already show the recovery message in place of their whole content keep doing so.

## Actual Behavior

From code reading on 2026-12-15, not run in a browser, except where marked:

- **Scene Builder:** the renamed or added scene shows on screen as if saved. No message. Nothing is saved; the console shows an error. (Seen in a browser: QA row E8 of the parent ticket, 2026-12-15.)
- **Production images:** the image list shows the change; the save fails with no message.
- **Royalty settings (Production Budget):** the fields show the new values; no "Saved" tick, no message.
- **Break-even settings:** no "Saved" tick, no message.
- **Props, Set Design and Wardrobe tabs:** an edited field keeps the new value on screen after the user moves out of it, but the save is refused with a console error only and no message. Adding and deleting items are refused the same way. A props or costume file import shows the technical text "Saved productions could not be read" as its result.
- **Actor portal:** the productions list is empty, as if the actor isn't cast in anything. The personal calendar is empty.
- **Actors roster and actor profile:** every actor shows 0 productions with some kinds of damage; with others the screen is replaced by the recovery message.
- **Financial, Manage button:** nothing happens. No message; console error only.

No data is lost today: every save stops before writing, either because its own read fails first or because the shared save refuses.

## Business Rules

1. **What "can't be read" means.** Same as Business Rule 1 of "App goes to a black screen when saved productions can't be read": the saved productions data is present but can't be read as a list of productions. That covers damaged text and text that reads as something other than a list (for example `{}` or `42`).
   - No saved productions data at all (first use) is not a failure, as on the parent ticket.
   - It is checked at the moment of each save, click or display, never remembered from an earlier check.
   - ⚠️ Assumption: a list that reads correctly but holds a damaged entry (for example an empty entry among real productions) stays out of scope here too. It is proposed as its own follow-up candidate (see Out of Scope and Related).
2. **Never write over unreadable productions data.** While the data can't be read, none of these spots writes anything, and the stored value stays byte for byte as it was. They refuse on purpose, not because an earlier step happened to fail. In plain terms this covers:
   - saving a production from the Productions page;
   - every Scene Builder save;
   - adding, removing or choosing the main production image;
   - saving royalty settings;
   - saving break-even settings;
   - every save in Scene Builder's Props, Set Design and Wardrobe tabs (D4): adding, editing, deleting and deleting several selected items;
   - the clean-up step when an actor accepts an audition invitation in Messages.
   This extends parent Business Rule 6 to these spots.
   - ⚠️ Assumption: importing a props or costume file in the Props and Wardrobe tabs counts as a save under D4 and follows Business Rule 3.
   - Break-even settings: only "the productions can't be read" is a refused save. Saving settings for a production that can't be found while the data is readable keeps today's behavior.
3. **A refused save never looks saved.** This extends parent Business Rule 7. When a save is refused under Business Rule 2:
   - no success message, import summary or "Saved" tick appears;
   - C1 tells the user, in the same words for every role and every surface, that their change wasn't saved and that nothing was changed. It shows as an error toast and in the status line of the recovery message (D3);
   - the screen's content is replaced straight away by the recovery message (parent C1, full or limited by role), exactly as it would be after a reload. What the user had just typed is not kept, so the unsaved change never stays on screen looking saved. An edit refused earlier is not replayed when the data is readable again;
   - a Production Budget window open over the screen closes with the screen under it;
   - C1 shows once per refusal. Two refused attempts that land before the screen changes (a double click, two quick changes) give one toast and one status line.
   - Exception: the audition invitation clean-up in Messages. Accepting the invitation still works as today; only the productions clean-up is skipped, with no message, because the user never sees that step.
4. **Never a false "nothing".** This extends parent Business Rule 5 to the spots that read on their own. While the data can't be read, none of these shows an empty list, empty calendar, zero count or "all clear" as if it were real:
   - the actor portal's productions list;
   - the actor's personal calendar;
   - actor production counts on the Actors roster and actor profile;
   - the Board Dashboard's list of productions at risk;
   - the Financial view's break-even warning icon;
   - the Scene Builder cast list.
   In their place, the recovery message shows (Business Rule 6).
5. **Clicks that need productions never fail silently.** Pressing a control that needs productions while they can't be read gives a visible answer. Today that applies to the Financial view's **Manage** budget button and to the saves in Business Rule 2.
   - **Manage**: the recovery message (parent C1) replaces the whole Financial page, with no C1, no toast and an empty status line, because nothing was being saved. The recovery message's heading is the answer to the press. The Financial page's other tabs wait with it, as they do today when the tab fails on load.
6. **Where the recovery message shows.** No new screen layouts and no inline or partial messages (D2, option A).
   - Screens that show the recovery message in place of their whole content today keep doing so, unchanged: the main dashboard, Board Dashboard, department dashboard, Add Donation form, Financial dashboard (production budgets tab), donor portal and giving form, actor portal dashboard and Scene Builder. This covers the Board Dashboard at-risk list, the break-even warning icon and the Scene Builder cast list in Business Rule 4. The Board Dashboard and Financial view show it on any display while the data can't be read, on purpose.
   - After a refused save, the recovery message replaces the routed page (Productions page, Scene Builder and its tabs) or, for a Production Budget opened from Financial, the whole Financial page.
   - **Actors roster and actor profile:** the full recovery message replaces the Actors tab panel only. The Contacts header and tab bar stay, so All, Donors, Staff, Volunteers and Board still open. An open actor profile closes with the panel. If the Actors tab was already open when the data broke, the next action that reads the productions again (typing in a filter, switching view, opening a profile) brings the recovery message.
   - **Actor portal and personal calendar:** the limited recovery message (parent C1 with parent C3, **Try Again** only) replaces the whole actor portal, portal sidebar included, when the portal loads or the actor picks any item in the portal sidebar while the data can't be read. On the personal calendar, changing the production filter counts as such an action.
   - **Actor portal, page already open:** a portal page already open keeps what it loaded, and the portal sidebar keeps the productions it last listed. A refresh the actor didn't start (for example an unread count or calendar update after accepting an invitation) never switches the sidebar to "No productions yet" and never replaces the page. So accepting an audition invitation on an open Messages page still works (Business Rule 3).
   - While the actor portal is replaced, its **Sign out** and "Back to Banquo" buttons are not shown, as today when the portal dashboard fails. Admins previewing the portal keep the app's "Exit to Banquo" banner. The admin setup preview of the actor portal is unchanged.
   - Accepted with D2: while the data can't be read, staff can't use the Add Donation form, donors can't give and actors can't read their messages until the data is fixed, as today.
7. **Who sees what.** Follows parent Business Rule 11 and D4 of that ticket. Staff get the full recovery message with **Download Productions Data**; actors and donors get the limited one (parent C3). C1 itself is the same for every role.
8. **The guard lifts on its own.** Same as parent Business Rule 9: once a later read succeeds (for example **Try Again** after the data is restored), every spot above behaves exactly as today, with no leftover message.
9. **Spots left as they are.** ⚠️ Assumption: these already behave acceptably and are not changed:
   - Sound and Lighting refreshing after a change keep showing the last good data;
   - the department dashboard refreshing when the window regains focus keeps showing the last good data;
   - the audition confirmed message leaves out the production title.
   These match the parent ticket's edge case that a screen already open keeps what it loaded. None of them saves productions.
10. **Already safe on purpose.** Not changed: the Production Budget cost sync and its own error (from "Budget cost totals empty when scenes live under acts"), the recovery message's download, and the deliberate replacements (Restore from Backup, Restore Demo Data, Reset All Data; parent Business Rule 8).
11. **No change to how data is stored.** No key is renamed, moved, removed or reshaped, and no new saved key is added (parent Business Rule 12).
12. **Keyboard focus when the recovery message replaces content.** When keyboard focus was inside the content being replaced (a Save control, a field that saves on its own, the **Manage** button, an Actors filter, an actor profile), focus moves to the recovery message's first button: **Download Productions Data** for staff, **Try Again** in the limited version. When focus was anywhere else (the page just loaded, focus on an app sidebar link), focus stays where it is, as on the parent ticket.

## User Facing Copy

C1 approved by Jeremy (Product Owner) on 2026-12-15 (D3). Parent copy (parent C1 to parent C5) is reused as approved and is not rewritten here.

**C1: change not saved, productions can't be read.** Shown when a save is refused under Business Rules 2 and 3, on every surface listed there except the Messages clean-up. Same text for every role. Shown as an error toast and in the recovery message's status line, which sits under the parent C1 heading "Couldn't read the saved productions" (the repeat of "couldn't be read" is deliberate, as in parent C4). Not shown for **Manage** (Business Rule 5).

> Couldn't save your change because the saved productions couldn't be read. Nothing was changed.

## Acceptance Criteria

Every check uses a test browser profile. "Damaged" means `{broken` unless stated; repeat each data check with `{}` and `42`. "Unchanged" means `qa.check()` reports the productions data byte for byte unchanged.

Saves:

- [ ] With healthy data, open each of these, damage the data without reloading, then try to save: a production on the Productions page, a Scene Builder edit, adding, removing and choosing the main production image, royalty settings, break-even settings (from Financial and from the Productions page). Each time the data is unchanged.
- [ ] In Scene Builder's Props, Set Design and Wardrobe tabs, with the data damaged after the tab opened: edit a field and move out of it, add an item, delete an item, delete several selected items, and (Props and Wardrobe) import a file. Each time the data is unchanged.
- [ ] Each of those attempts shows C1 in the approved wording as an error toast and in the recovery message's status line, shows no success message, import summary or "Saved" tick, and does not leave the change on screen. The screen's content is replaced by the recovery message: full for staff, limited for actors and donors.
- [ ] A Production Budget window open during a refused royalty or break-even save closes, and the recovery message replaces the Financial page (opened from Financial) or the Productions page content (opened from the Productions page).
- [ ] A double click on a save, or two quick changes, while the data is damaged gives one C1 toast and one status line, not two.
- [ ] As an actor, with Messages already open, damage the data and accept an audition invitation: the accept works as today, no message about the clean-up shows, the page stays and the portal sidebar still lists the productions it showed before, and the data is unchanged.
- [ ] Restore healthy data and press **Try Again**: the screen shows the saved data without the refused change, and every save above works as today with no leftover message.

False "nothing":

- [ ] Signed in as an actor with damaged data, opening the actor portal or picking any portal sidebar item shows the limited recovery message over the whole portal, with **Try Again** only and no **Download Productions Data**. The portal never shows an empty productions list or "No productions yet" because of damaged data.
- [ ] On the actor's personal calendar with damaged data, opening it or changing the production filter shows the limited recovery message; the calendar never shows as empty because of damaged data.
- [ ] As Admin with damaged data, Contacts, Actors tab, shows the full recovery message in place of the tab panel; the Contacts tab bar stays and the other tabs open as normal. No actor ever shows 0 productions because of damaged data. With the Actors tab already open when the data breaks, typing in a filter or opening a profile brings the recovery message.
- [ ] With damaged data, the Board Dashboard never says no productions are at risk, and the Financial view never drops the break-even warning because the data couldn't be read. Both screens show the recovery message.

Clicks:

- [ ] Open Financial, production budgets tab, with healthy data; damage the data without reloading; press **Manage**. The recovery message replaces the whole Financial page, with no C1 toast and an empty status line, and the data is unchanged.

Accessibility:

- [ ] After a refused save, screen readers hear the parent C1 heading and first line, then C1 from the status line.
- [ ] Using only the keyboard, a refused save or a press of **Manage** moves focus to **Download Productions Data** (staff) or **Try Again** (limited version), with a visible focus ring. When focus was outside the replaced content (for example on an app sidebar link), it stays there.
- [ ] The recovery message works by keyboard as on the parent ticket, including inside the Actors tab panel, where the Contacts tab bar comes first in tab order.

No regressions:

- [ ] With damaged data, the main dashboard, Board Dashboard, department dashboard, Add Donation form, Financial production budgets tab, donor portal and giving form, and actor portal dashboard show the recovery message in place of their content, as today.
- [ ] With healthy data, every screen above looks and behaves exactly as today, including the Props, Set Design and Wardrobe tabs and their imports.
- [ ] Saving break-even settings for a production that doesn't exist, with readable data, behaves as today.
- [ ] With no productions data at all (new browser profile), first-run sample data is added as today.
- [ ] The QA plan for "App goes to a black screen when saved productions can't be read" still passes.

## Impact Checks

- **Notifications and communications:** No outbound communications. C1 is an on-screen message (error toast and status line). Accepting an audition invitation works as today; only its productions clean-up is skipped while the data is damaged.
- **Permissions:** No change to what any role can do. Who gets **Download Productions Data** follows the parent's D4: staff get it; actors (and anyone on the actor portal) and donors on the donor portal do not. C1 is the same for every role. The props, set and wardrobe department roles now get C1 and the recovery message on a refused save in their tabs, the same as other staff.
- **Data and reporting:** Protective only: no write to unreadable productions data from any spot, including the Props, Set Design and Wardrobe tabs and their imports (Business Rule 2), no new key (Business Rule 11). An import refused this way adds nothing, and no import summary shows. Reporting spots that read productions (Board Dashboard at-risk list, break-even warning, budget widget, actor counts) never show false zeros or all clear while the data is damaged; they show the recovery message instead. Donation, donor and runway figures on screens that are fully replaced today stay unavailable during a failure, as today.
- **Integrations:** No impact identified. Banquo has no connected third party systems.

## Business Impact

Damaged productions data is rare, but when it happens:

- An actor is told, in effect, that they aren't cast in anything.
- A stage manager or designer edits Scene Builder, Props, Set Design or Wardrobe and sees the change, but it was never saved.
- The only thing keeping every production safe from being overwritten is that each read happens to fail first. Any later change that makes one of these reads quietly return "no productions" would let the next save wipe the theatre's productions, with no way back.

The cost this ticket accepts (D2): during a failure, whole screens, including the Add Donation form, the donor giving form and actor messages, wait for the data to be fixed, as today.

## Affected Environments

Live site (banquo.app) and local development. Desktop browsers. Scene Builder behavior seen in Chrome (automated QA run of the parent ticket, 2026-12-15).

## Regression Note

Not a regression. These spots have behaved this way since they were written. The parent ticket made them easier to reach, because the app no longer goes to a black screen first.

## Evidence

- Conductor's inventory in source.md, read from main at 0492e57 on 2026-12-15: 33 direct reads or writes in 20 files, grouped as saves (A1 to A6), false "nothing" (B1 to B8), whole screen replaced (C1 to C8 in that table, not this ticket's copy numbers) and silent clicks (D1 to D3 in that table). File and line detail lives there.
- UX spec (ux-spec.md, 2026-12-15): Props, Set Design and Wardrobe save through the shared productions save in click and blur handlers and can show a refused change as saved. Not in the inventory, which counted direct reads only. Added by D4.
- Parent build notes, Known limits: the direct reads are unchanged; those in click handlers fail silently with a console error and save nothing.
- Parent QA row E8, 2026-12-15: a Scene Builder edit after damaging the data showed a console error from Scene Builder's own save; the data passed the unchanged check.

## Edge Cases and Notes

- **Data damaged while a screen is open** (in another tab, or by a browser extension). This is the main way to reach the save spots. The first refused save follows Business Rule 3.
- **Data repaired while a screen is open.** The next read succeeds and the next save works (Business Rule 8). Edits refused earlier are not replayed.
- **What the user typed before a refused save is lost** (Business Rule 3). Accepted, because it could not be saved.
- **Settings that save on every change** (royalty and break-even settings): the first change is the refused save.
- **Browser storage blocked entirely.** ⚠️ Assumption: treated as unreadable, as on the parent ticket.
- **Admin previewing the actor portal.** Follows parent Business Rule 11: the actor portal gets the limited version, with the "Exit to Banquo" banner kept.
- **Actor counts with damage that doesn't crash today.** Some kinds of damage give 0 rather than a crash (Actual Behavior). Both cases must follow Business Rule 4.
- **"May not be small" signal** (flagged, not decided): the work spans several workflows (Scene Builder and its Props, Set Design and Wardrobe tabs, Production Budget, Messages, Financial, Contacts Actors tab, actor portal). D4 widened it further.

## Dependencies

- **"App goes to a black screen when saved productions can't be read"** must ship first. This ticket reuses its definitions, its recovery message (parent C1 to parent C5) and its rules on who gets the download. ⚠️ Assumption: work starts after that ticket is merged (it is Ready for Dev, awaiting manual QA).
- **"Unreadable budget data may be overwritten with a blank budget"** covers the budget data, not the productions data. The royalty and break-even saves here touch productions; no overlap in rules, but both touch the Production Budget, so retest together if built close in time.

## Out of Scope and Related

- **Follow-up candidate: keep the rest of key screens working during a productions failure** (D2 option B, not taken 2026-12-15). On the main dashboard, Board Dashboard, Add Donation form, donor portal and giving form, and actor portal dashboard, only the parts that need productions would show an inline version of the recovery message, so staff could still log donations, the board could still see runway and donations, donors could still give and actors could still read their messages. It would need a UX spec and new copy (an inline recovery message, and a note that a donation can be recorded without a production). Open question to carry: whether weeks of runway on the Board Dashboard uses productions data. Retest with "Board Dashboard over-budget colour reads only the flat scene list" if picked up, since both change the Board Dashboard.
- **Follow-up candidate: inline treatment on the remaining screens** (D2 option C, not taken 2026-12-15): the Financial dashboard's production budgets tab with the other tabs still working, Actors roster and actor profile counts shown as not available, the actor's personal calendar and the department dashboard. Open question to carry: whether the actor's personal calendar shows anything besides production events.
- **Follow-up candidate (Bug): Create New Production says "try again" when it can't work.** While the productions can't be read, the Create New Production window shows its own "Failed to create production. Please try again." The failure is visible, but trying again fails the same way until the data is restored. Found by ux-ui, 2026-12-15.
- **Follow-up candidate (Accessibility & Polish): the actor portal's sidebar items can't be reached by keyboard.** Existing issue, found by ux-ui, 2026-12-15. Not changed or widened here.
- **Follow-up candidate: a productions list that reads but holds a damaged entry** (Business Rule 1 assumption, carried from the parent ticket).
- **Follow-up candidate, carried from the parent: unreadable contacts, donations, campaigns or donor levels at start-up.**
- **Follow-up candidate, carried from the parent: first-run sample data can replace healthy productions when saved contacts are missing.**
- **Keyboard focus jumps to the start of the page after choosing a sidebar link** (parent D6): its own Accessibility & Polish candidate.
- **The Production Budget cost sync's own error**, from "Budget cost totals empty when scenes live under acts": unchanged.
- **Related: "Toast messages signal type by colour alone and are not announced".** C1's toast is not announced today; the status line carries C1 to screen readers. Retest C1 if that ticket ships first.
- **Related: "Set Design view fills empty set data only on the flat scene list".** Both change the Set Design tab; retest together if built close in time.

## Open Items

⚠️ Assumption: Business Rule 1 default (a list with a damaged entry is out of scope).
⚠️ Assumption: Business Rule 2 default (props and costume file imports count as saves under D4).
⚠️ Assumption: Business Rule 9 defaults (Sound and Lighting refresh, department dashboard focus refresh and the audition confirmed message stay as they are).
⚠️ Assumption: blocked storage is treated as unreadable.
⚠️ Assumption: this ticket starts after the parent ticket is merged.
❓ Gap: behavior outside Scene Builder is from code reading, not yet seen in a browser. Non-blocking.

## Revision Log

2026-12-15 | Header, Summary, Steps to Reproduce, Expected, Actual, Business Rules 1, 2, 3, 5, 6, 8, 12 (new), User Facing Copy, Acceptance Criteria, Impact Checks, Business Impact, Evidence, Edge Cases, Out of Scope and Related, Open Items | Folded D3 (C1 approved, shown as error toast and status line, reload variant removed) and D4 (Props, Set Design and Wardrobe saves included); folded ux-spec's settled assumptions on surfaces, actor portal, Actors tab panel, Manage and focus into rules; ux-spec gaps logged as follow-up candidates | Decided by Jeremy
2026-12-15 | Header, Summary, Steps to Reproduce, Expected, Actual, Business Rules 3, 4, 6, 7, 9, Copy, Acceptance Criteria, Impact Checks, Business Impact, Edge Cases, Dependencies, Out of Scope and Related, Open Items | Folded D1 (Bug, Medium) and D2 (option A, safety only; options B and C moved to follow-up candidates, C2 to C4 dropped) and C1 copy, pending Product Owner approval | Decided by Jeremy
2026-12-15 | All | Drafted from the parent ticket's named follow-up and the Conductor's inventory of 33 direct reads | Drafted by product-manager, pending D1 and D2
