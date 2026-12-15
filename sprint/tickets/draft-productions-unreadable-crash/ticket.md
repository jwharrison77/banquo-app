Requirements current as of 2026-12-14. Reflects all decisions through 2026-12-14.

# App goes to a black screen when saved productions can't be read

**Type:** Bug
**Lane:** Bug (D1, confirmed 2026-12-14)
**Severity:** High (D1, confirmed 2026-12-14)

## Summary

If the saved productions data in the browser can't be read (for example, it holds damaged text), the whole Banquo app goes to a black screen on the next page load and stays there on every page. Nothing on screen says what happened, the sidebar is gone, and a non-technical user has no way to reach any part of the app, including Settings. This was found during QA of "Budget cost totals empty when scenes live under acts" and already happens on the live site.

Today the damaged data happens to survive, because every screen that would save productions crashes before it gets to save. That protection is an accident. Once the black screen is fixed, screens that used to crash could start treating the damaged data as "no productions" and save over it, which would destroy the user's real productions with no way back. So this ticket has two halves of equal weight: stop the black screen, and make sure nothing in the app ever writes over productions data it couldn't read.

**Scope (D2, decided 2026-12-14): app-level fix only.** This ticket covers the app's own productions read, an app-wide recovery surface that shows the productions message (C1) when productions are the cause, and the shared productions save refusing to write while the data is unreadable. The roughly 40 places that read productions directly are one follow-up ticket (see Out of Scope and Related). For users this means the sidebar always works, screens that need productions (including the main and department dashboards) show C1 in place of their content, and screens that don't need productions (Contacts, Settings and others) work as normal.

Affects every role, because every role's home screen reads productions: admins and super roles (main dashboard), department heads (department dashboard), board members, actors (actor portal) and donors (donor portal). Staff get the full recovery message with the download; actors and donors get a shorter version that tells them who to contact (D4, decided 2026-12-14).

## Steps to Reproduce

Do this only in a test browser profile (for example the Banquo QA Chrome profile). These steps damage the saved productions data in that browser.

1. Open Banquo and sign in as Admin. Confirm the dashboard and the Productions page show productions.
2. Open the browser's developer console (in Chrome: View > Developer > JavaScript Console).
3. Save a copy of the current productions data so it can be put back later: type `copy(localStorage.getItem('showsuite_productions'))`, press Enter, and paste the result into a text file.
4. Damage the data: type `localStorage.setItem('showsuite_productions', '{broken')` and press Enter. (In the QA profile, `qa.corruptP('{broken')` does the same.)
5. Reload the page.
6. Try other pages by changing the address, for example `#/productions`, `#/contacts`, `#/settings`, `#/messages`.
7. To undo: in the console, type `localStorage.setItem('showsuite_productions', ` then paste the saved copy inside quotes, close the bracket, press Enter, and reload. (In the QA profile, `qa.restore()`.)

## Expected Behavior

- The app never goes to a blank or black screen. The sidebar stays visible and works.
- Any screen that needs productions shows a clear message (C1) that the productions couldn't be read, that nothing was changed or deleted, and what the user can do next. Staff can download a copy of the damaged data; actors and donors are told who to contact (C3).
- Screens that don't need productions (for example Contacts and Settings) work as normal.
- The damaged productions data stays exactly as it was. In the console, `localStorage.getItem('showsuite_productions')` still returns `{broken` after visiting every screen and after downloading a copy.

## Actual Behavior

- After the reload, the whole app shows a black screen with no text, no sidebar and no message. Every page address gives the same black screen.
- The console shows a JSON parse error (a SyntaxError) reported from the app's main script (App.jsx, line 1142 of the compiled script), right after the "Loaded app data" log line.

## Business Rules

1. **What "can't be read" means.** The saved productions data counts as unreadable when it is present but cannot be read as a list of productions. That covers damaged text and also text that reads as something other than a list (for example `{}` or `42`).
   - ⚠️ Assumption: no saved productions data at all (first use, nothing stored yet) is not a failure. The app behaves as today: first-run sample data is added and new productions can be created.
   - ⚠️ Assumption: a list that reads correctly but holds a damaged entry (for example an empty entry among real productions) is not covered by this ticket. It goes to the follow-up ticket in "Out of Scope and Related".
2. **No black screen.** While the productions data is unreadable, the app opens on every page. The sidebar and navigation stay visible and usable, and screens that don't need productions work as normal.
3. **A recovery surface instead of a blank screen.** If any screen fails to display, for any reason, the user sees a recovery surface in place of that screen's content, never a blank screen. It says in plain language that something went wrong, offers Try Again, and leaves the sidebar working so the user can go elsewhere (C2). It never shows technical error text. This follows design principle 5 (errors are visible, recoverable and never silent).
   - If Try Again fails again, C2 stays on screen and a status line under the buttons says so (C5), so the press never looks like it did nothing.
   - The Financial dashboard's own recovery message is replaced by this same surface (C1 or C2 by cause), so it no longer shows raw error text. Its "Go to Dashboard" button and its "Your data is unchanged" line go with it; the sidebar does the first job, and C2 deliberately makes no promise about data (see Copy). (ux-ui, accepted 2026-12-14, D5)
4. **The message names the real cause when it is known.** When a screen fails to display while the productions data is unreadable, the recovery surface shows the productions message (C1), not the generic one (C2). This gives every screen that reads productions a correct message, including the direct reads left for the follow-up ticket (D2).
5. **Never a false "no productions" state.** While the productions data is unreadable, no screen that gets productions from the app's own read shows its normal empty state ("no productions yet"), a zero count of productions, or an empty productions list as if the user had none. It shows C1 instead. On the Productions page, C1 replaces the list, so creating a new production is not offered there.
   - ⚠️ Assumption: screens that already read productions safely on their own (Evidence: the actor portal's productions list) are not changed by this ticket (D2). If one of them shows an empty list while the data is damaged, that is fixed in the follow-up ticket, not here.
6. **Never write over unreadable productions data.** While the productions data is unreadable, nothing in the app writes to it, automatically or as a side effect of an ordinary action. Every such write is refused and the stored value stays byte for byte as it was. This covers at least:
   - creating, editing and deleting a production, and every Scene Builder and department edit that saves through the shared productions save;
   - every read of productions data that this ticket makes safe: once a read no longer crashes, it must not lead to a save;
   - first-run sample data: it never replaces productions data that is present but unreadable, even when other saved data (such as contacts) is missing;
   - downloading a copy of the damaged data (Business Rule 10), which only reads.
   The other places that read and then save productions directly (Scene Builder's own save, the Productions page's own save, production images, budget royalties, break-even settings, and the Messages invitation clean-up) stop before saving today. This ticket must not change that. Making each of them handle the unreadable state on purpose is the follow-up ticket (D2).
7. **A refused write never reports success.** If a write is refused under Business Rule 6, the screen that asked for it does not show a success message or show the change as saved.
   - ⚠️ Assumption: no new message is needed for a refused write in this ticket, because the screens that offer creating or editing productions show C1 instead of their content while the data is unreadable. Any other caller keeps its existing error behavior (for example, the New Production form's existing error line).
8. **Deliberate replacements by the user still work.** Restoring a backup file in Settings > Data Management, the **Restore Demo Data** action and **Reset All Data** still replace the productions data when the user chooses them and confirms, exactly as today. They are the user's own recovery choices, not side effects.
9. **The guard lifts on its own.** Once a later read of the productions data succeeds (for example, after a restore and a reload, or after Try Again), the app behaves exactly as today with no leftover message.
   - ⚠️ Assumption: the app checks again each time it reads productions, so data restored in another tab is picked up after a reload of this tab.
10. **Recovery actions (D3, decided 2026-12-14: option B).** For staff (see Business Rule 11 for actors and donors), the productions message (C1) offers:
    - **Download Productions Data**, the primary action. It saves the stored productions text, exactly as stored, to a file on the user's computer, so it can be kept or repaired before the user restores or resets. Downloading writes nothing to Banquo's saved data.
      - The file is plain text, named `banquo-productions-unreadable-YYYY-MM-DD-HHMM.txt` with the user's local date and 24-hour time (sample: `banquo-productions-unreadable-2026-12-14-1830.txt`), so it can't be mistaken for a full backup and downloads taken at different times don't overwrite each other.
      - Once the file has been handed to the browser, a success toast confirms it (C1a).
      - If the stored text can't be fetched or the file can't be created, an error toast says so (C1b) and nothing is changed.
      - C1a and C1b also appear in a status line under the buttons, so the result is announced to screen readers and readable at full contrast. Same words, no new copy. (ux-ui, accepted 2026-12-14, D5)
      - Each press downloads again. The button stays visible even when browser storage is blocked; C1b then explains the failure. (copywriter and ux-ui, accepted 2026-12-14, D5)
    - **Try Again**, which re-checks the data. If it now reads, the screen shows as normal (Business Rule 9). If not, C1 stays, nothing is changed, and the status line says the data still couldn't be read (C4). C4 repeats word for word on every further press. (accepted 2026-12-14, D5)
    - A pointer to **Restore from Backup** in Settings, Data Management, for users who have a backup. It is plain text, not a link, because Settings has no direct address for Data Management; users reach it through the sidebar's Settings link. (ux-ui, accepted 2026-12-14, D5)
    - The sidebar, which stays usable to reach screens that don't use productions.
    There is no "start fresh" action. C1 must not suggest that trying again will fix damaged data, since it won't (same reasoning as the approved C2 on "Budget cost totals empty when scenes live under acts").
11. **Staff get the download; actors and donors get a shorter message (D4, decided 2026-12-14: option B).** C2, C4 and C5 are the same for every role. C1 comes in two versions:
    - **Full C1** (download paragraph, restore pointer, **Download Productions Data** and **Try Again**) for staff: everyone using the app's own screens.
    - **Limited C1** for actors and donors: the download paragraph and the **Download Productions Data** button are left out, C3 takes the paragraph's place, and **Try Again** is the only button and the primary one. It applies whenever the user is signed in as an actor, and on the actor portal and donor portal pages for anyone.
    - The wording of both versions must make sense to someone who doesn't manage productions.
    - Actors (signed in as an actor, whose portal has its own sidebar inside the page): if the portal fails to display, the recovery surface replaces the whole portal and C1 and C2 use their no-sidebar variants (see Copy). An admin previewing the actor portal keeps the "Exit to Banquo" banner above it. Accepted as a rare case. (copywriter and ux-ui, accepted 2026-12-14, D5)
    - ⚠️ Assumption: donors are not a separate sign-in role today, so the donor portal shows inside the app with the browser's stored staff role and its sidebar. On that browser the full C1 and the download are one click away on any staff screen. This ticket keeps the download off the portal pages only; it does not change who can reach productions data on a shared browser, which is the same as today.
12. **No change to how data is stored.** No key is renamed, moved, removed or reshaped. The damaged data stays under its existing key so it can be repaired later. No new saved key is added.

## Copy

Written by the copywriter on 2026-12-14. All copy below, including the file name format, was approved as written by Jeremy (Product Owner) on 2026-12-14 (D5), along with the copywriter's assumptions, which are folded in as notes here.

### C1: Productions can't be read

Where: the app-wide recovery surface, in place of any screen's content while the saved productions data can't be read (Business Rules 4, 5 and 10), including the Productions page, where it replaces the list. This is the full version, for staff (Business Rule 11). The heading and the first body line are what a screen reader hears when the surface appears.

Heading:

> Couldn't read the saved productions

Body:

> This screen needs them, so it can't be shown. Nothing was changed or deleted.

> Download a copy of the productions data first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.

> Screens that don't use productions still work from the sidebar.

Buttons (download first, as the primary action):

> Download Productions Data

> Try Again

Variant with no sidebar visible (actor portal, Business Rule 11): drop the last body paragraph. Everything else stays the same.

The button label is **Download Productions Data** (verb plus object, Title Case); its accessible name matches the visible label.

### C1a: Download finished

Where: success toast after **Download Productions Data**, once the file has been handed to the browser, and the same words in the recovery surface's status line.

> Downloaded a copy of the productions data. Nothing in Banquo was changed.

### C1b: Download failed

Where: error toast if the stored text can't be fetched or the file can't be created, and the same words in the recovery surface's status line. No "try again", since the likely cause (browser storage blocked) won't change on a second click.

> Couldn't download the productions data. Nothing was changed.

### Downloaded file name

> banquo-productions-unreadable-2026-12-14-1830.txt

Sample of the format in Business Rule 10. `.txt`, not `.json`, because the contents aren't valid data and a `.json` name invites someone to try restoring it as a backup.

### C2: A screen couldn't be shown

Where: the app-wide recovery surface, in place of a screen's content for any display failure other than unreadable productions data (Business Rule 3). No error text, error name or technical detail is shown.

Heading:

> Couldn't show this screen

Body:

> Something went wrong while loading it. Try again, or use the sidebar to go to another screen.

Button:

> Try Again

Variant with no sidebar visible (actor portal):

> Something went wrong while loading it. Try again.

C2 does not say "your data is unchanged" (the Financial dashboard's old message did). A display failure for an unknown reason can't promise that nothing was saved before it.

### C3: Productions can't be read, limited version (actors and donors)

Where: the recovery surface in C1 mode for actors and donors (Business Rule 11), in place of the C1 download paragraph. The C1 heading and first body paragraph stay. The sidebar paragraph stays where a sidebar is shown and is dropped when signed in as an actor, as in C1. **Try Again** is the only button.

> Let the person who manages Banquo for your theatre know. They'll need to restore the productions.

Full limited C1, for reference (donor portal, sidebar shown):

> Couldn't read the saved productions

> This screen needs them, so it can't be shown. Nothing was changed or deleted.

> Let the person who manages Banquo for your theatre know. They'll need to restore the productions.

> Screens that don't use productions still work from the sidebar.

> Try Again

Variant with no sidebar visible (actor portal, signed in as an actor): the same, without the sidebar paragraph.

"Your theatre" is used for both actors and donors. C3 also drops C1's "before you restore or reset anything", because actors and donors can't restore or reset from their portals.

### C4: Try Again, productions still can't be read

Where: the recovery surface's status line (C1 mode, full and limited), after **Try Again** when the productions data still can't be read. Replaces any earlier status text. Announced politely. Same for every role, and repeated word for word on every further press.

> Checked again and still couldn't read the saved productions. Nothing was changed.

### C5: Try Again, screen still couldn't be shown

Where: the recovery surface's status line (C2 mode), after **Try Again** when the screen fails again. Replaces any earlier status text. Announced politely. Same for every role, and repeated word for word on every further press.

> Still couldn't show this screen. Other screens are still available from the sidebar.

Variant with no sidebar visible (actor portal, signed in as an actor):

> Still couldn't show this screen.

## Acceptance Criteria

Every check below uses a test browser profile. "Damaged" means `{broken` unless stated. "Unchanged" means `localStorage.getItem('showsuite_productions')` returns exactly the damaged value.

No black screen:

- [ ] With damaged productions data, reloading on each of these pages never shows a blank or black screen: dashboard (`#/`), Productions, a production's detail page, Messages, Settings, Contacts, Financial, department dashboard (as a department role), actor portal (as an actor), donor portal.
- [ ] On each of those pages the sidebar is visible and its links work (the actor portal is the exception in Business Rule 11).
- [ ] Contacts and Settings show their normal content.
- [ ] Every page above that can't display because productions are damaged shows C1, not C2, and not an empty or zero state (except the case in the Business Rule 5 assumption).
- [ ] The Productions page shows C1 in place of the list and offers no way to create a production.
- [ ] The dashboard does not show "Active Productions: 0" or any other productions count while the data is damaged.
- [ ] C1 matches the Copy section word for word: the full version on staff screens, the limited version (C3) on the actor portal and donor portal. Signed in as an actor, C1 has no sidebar paragraph.

Nothing overwrites the damaged data:

- [ ] After visiting every page above and pressing every available button that isn't a deliberate restore or reset (including Download Productions Data and Try Again), the productions data is unchanged.
- [ ] Repeat with `{}` and with `42` as the damaged value: same results, data unchanged.
- [ ] First-run sample data: delete the saved contacts (`localStorage.removeItem('showsuite_contacts')`), damage the productions data, reload. The productions data is unchanged.
- [ ] No success message appears anywhere while the data is damaged, other than C1a after a download.

Recovery:

- [ ] On staff screens, C1 shows **Download Productions Data** as the primary action and **Try Again** beside it.
- [ ] **Download Productions Data** saves a `.txt` file named in the format `banquo-productions-unreadable-YYYY-MM-DD-HHMM.txt` with the local date and 24-hour time, whose contents match the stored value exactly. C1a appears as a toast and in the status line, and the stored value is unchanged afterwards. Pressing it again downloads again.
- [ ] Repeat the download with `{}` and with `42`: the file holds exactly that value each time.
- [ ] When the download can't be made (QA chooses how to trigger it; blocking browser storage entirely may blank the app through other start-up reads outside this ticket, so a console override that makes file creation fail is the safer trigger), C1b appears as a toast and in the status line, and the stored value is unchanged.
- [ ] **Try Again** with the data still damaged keeps C1 on screen, shows C4 in the status line, and changes nothing. A second press shows C4 again, and it is announced again.
- [ ] Put the saved copy back (Steps to Reproduce, step 7) and press **Try Again**, or reload: productions appear as before on every page, with no leftover message, and creating, editing and deleting a production work.
- [ ] Restoring a backup file in Settings > Data Management while the data is damaged replaces it as today, after the existing confirmation.
- [ ] C1 is announced to screen readers when it appears (heading and first body line). C1a, C1b, C4 and C5 are announced. **Download Productions Data** and **Try Again** can be reached and used by keyboard alone with a visible focus ring.
- [ ] Signed in as an actor, on the actor portal as an admin, and on the donor portal: C1 shows no download action and no restore pointer, shows C3 in their place, and **Try Again** is the only button.
- [ ] On every other screen (for example the dashboard, Productions and Financial as an admin, and the department dashboard as a department role), C1 shows the full version with **Download Productions Data**.

Generic recovery surface:

- [ ] When a screen fails to display for a reason other than damaged productions data (QA chooses how to trigger it), C2 shows in place of that screen with no technical error text, **Try Again** re-renders it, and the sidebar works. If it fails again, C2 stays and the status line shows C5.
- [ ] The Financial dashboard shows the same recovery surface as other screens (C1 while productions are damaged, C2 otherwise), with no raw error text.

No regressions:

- [ ] With healthy productions data, every page above looks and behaves exactly as today.
- [ ] With no productions data at all (new browser profile), first-run sample data is added and the app behaves as today.
- [ ] The QA plan cases P1 to P3 on "Budget cost totals empty when scenes live under acts" still pass (C2 and C3 on the Production Budget).

## Impact Checks

- **Notifications and communications:** No outbound communications. C1 and C2 are on-screen states. C1a and C1b are on-screen toasts after a download, repeated in the surface's status line with C4 and C5. Nothing is sent to anyone.
- **Permissions:** No change to what any role can do in the app. Every role can see C1 and C2. Restoring a backup stays available only to the roles that can open Settings today. New: the download hands the whole stored productions record (every production's scenes and department data, including costs) to whoever presses it. Per D4 it is offered only on staff screens; signed in as an actor, and on the actor portal and donor portal pages, C1 shows C3 with no download and no restore pointer (Business Rule 11). On a shared browser, a donor portal visitor can still reach staff screens through the stored role's sidebar, as today (Business Rule 11 assumption).
- **Data and reporting:** No change to how data is stored and no new key (Business Rule 12). The key change is protective: productions data that can't be read is never overwritten (Business Rule 6). The download creates a file on the user's own computer and writes nothing to Banquo's saved data. While the data is damaged, reporting screens that read productions (Board Dashboard, Financial, the budget dashboard widget) show C1 instead of figures, so no wrong totals or zero counts are shown.
- **Integrations:** No impact identified. Banquo has no connected third party systems; all data is in the browser.

## Business Impact

When this happens the user loses all access to Banquo, with no message and no way to fix it without developer tools. The likely next step for a stuck user is clearing site data or **Reset All Data**, which would destroy their productions for good. Every theatre's productions, scenes and department work live in this one record, so this is the highest-value data in the app.

## Affected Environments

Live site (banquo.app) and local development. Desktop browsers. Reproduced in Chrome (Banquo QA profile) on 2026-12-14.

## Regression Note

Not caused by "Budget cost totals empty when scenes live under acts"; that ticket's own guards passed in the same QA run. When this started is unknown.

## Evidence

- QA step P1 on "Budget cost totals empty when scenes live under acts", run 2026-12-14: after `qa.corruptP('{broken')` and a refresh, black screen on every page; console showed a JSON parse error from the app's main script after the "Loaded app data" log.
- From code reading on 2026-12-14 (not verified in a browser), describing where productions data is read today:
  - The app's main script reads productions on every page load, whatever page is open, with nothing to catch a failure. There is no app-level recovery surface; the only one is inside the Financial dashboard, and it shows the raw error message.
  - The shared productions service reads with nothing to catch a failure, and its create, edit and delete read first, so today they stop with an error before saving.
  - About 40 other places read productions directly, most with nothing to catch a failure, across the dashboards, Productions page, Scene Builder, Lighting, Sound, Messages, Financial and Board screens, the actor and donor portals, and the break-even and budget services. Six of them read and then save productions; each stops with an error before saving when the data is damaged.
  - The actor portal's productions list and the actors service already read productions safely.
  - First-run sample data replaces all demo keys, including productions, whenever saved contacts or saved productions are missing. It checks only that productions data is present, not that it can be read.

## Edge Cases and Notes

- **Damaged in another tab mid-session.** A screen already open keeps what it loaded. The next read anywhere sees the damage, applies Business Rules 4 to 6 and refuses writes. Edits made before that point were saved.
- **Browser storage blocked entirely** (some privacy settings). ⚠️ Assumption: treated as unreadable for productions screens; not tested beyond that in this ticket. The download button still shows, and C1b explains the failure (Business Rule 10). Blocked storage may still blank the app through other start-up reads (role, contacts) that this ticket leaves alone.
- **First moment before the message appears.** On some screens the normal layout (for example an empty list) may flash for an instant before C1 replaces it. This is accepted: it is not perceivable and is not announced. (ux-ui, accepted 2026-12-14, D5)
- **A Settings sub-screen that reads productions** (for example adding a user in User Management) can still fail while the data is damaged. The whole Settings page then shows C1; **Try Again** reopens Settings on its Overview tab, from where Data Management is reachable. Accepted for this ticket; the read itself belongs to the follow-up. (ux-ui, accepted 2026-12-14, D5)
- **Actions that read productions only when clicked,** on screens that still display, may do nothing or show their existing error while the data is damaged. None of them saves productions (Business Rule 6). They move to the follow-up ticket.
- **The app's own start-up reads of contacts, donations, campaigns and donor levels** can also blank the app if one of those is damaged. ⚠️ Assumption: out of scope here, because they are different data; proposed as a separate follow-up.

## Out of Scope and Related

- **Follow-up (proposed, Bug): the other direct reads of productions** (D2, decided 2026-12-14). Make each of the roughly 40 places that read productions directly handle the unreadable state on purpose: show C1 inline where the rest of the screen can still work (for example the main dashboard, department dashboard and Board Dashboard, which are a natural first slice), and refuse their own saves. Includes screens that already read safely but may show an empty list (Business Rule 5 assumption).
- **Follow-up candidate: unreadable contacts, donations, campaigns or donor levels at start-up** (see Edge Cases).
- **Follow-up candidate: first-run sample data can replace real productions.** If saved contacts are missing but healthy productions exist, the first-run sample data replaces the real productions with demo productions. This ticket only protects damaged productions data (Business Rule 6). ❓ Gap: whether to open a ticket for the healthy-data case.
- **"Data Management full backup calls an undefined productions method"** (Bug, next in priority): today the full backup fails, so most users have no backup to restore. See Dependencies.
- **"Budget cost totals empty when scenes live under acts"** (Bug): its C2 and C3 already cover unreadable data inside the Production Budget. This ticket does not change them.
- **"Start fresh"** (moving the damaged data aside and starting with no productions) was considered and not chosen (D3).
- **Recovery surface button colors.** The surface's buttons use the app's existing button styles, so the primary button is today's violet, not brand crimson. Moving the button styles to brand colors is design-system follow-up 1. (ux-ui, accepted 2026-12-14, D5)

## Dependencies

- **"Data Management full backup calls an undefined productions method".** Once this ticket ships, a productions read that fails no longer crashes. If the backup fix reads productions the same way, a backup taken while productions are damaged could quietly contain no productions, and restoring that backup later would replace the damaged data with nothing. That ticket must make a backup taken while productions are unreadable either refuse or say clearly that productions were not included. Flag for that ticket's PM run.
- C1's pointer to restoring a backup is only useful once that backup ticket ships. Until then, **Download Productions Data** is the only way for a user to keep their damaged data safe. The C1 wording stays true either way ("If you have a backup").

## Open Items

No open decisions. D1, D4 and D5 were answered by Jeremy on 2026-12-14 and are folded into the body. The copywriter's and ux-ui's assumptions were accepted under D5 and now stand as rules in Business Rules 3, 10 and 11, Copy, Edge Cases and Out of Scope and Related.

⚠️ Assumption: Business Rule 1 defaults (no saved productions data is not a failure; a list with a damaged entry is out of scope).
⚠️ Assumption: Business Rule 5 default (screens that already read productions safely on their own are unchanged here; any false empty list there goes to the follow-up ticket).
⚠️ Assumption: Business Rule 7 default (no new message for a refused write; screens that would write show C1 instead).
⚠️ Assumption: Business Rule 9 default (the app re-checks on every read, so a restore in another tab is picked up after a reload).
⚠️ Assumption: Business Rule 11 default (D4 keeps the download off the actor portal and donor portal pages only; on a shared browser, staff screens stay reachable through the stored role's sidebar, as today).
⚠️ Assumption: Edge Cases defaults (blocked storage treated as unreadable; start-up reads of other data are out of scope).
❓ Gap: C1 points to the card title "Restore from Backup" in Settings, Data Management (its button reads "Select Backup File"). If that card is renamed, C1 must follow. Non-blocking.
❓ Gap: Exact console error text was not captured in the QA run. Non-blocking.
❓ Gap: When this started (regression date unknown). Non-blocking.
❓ Gap: Whether to open a ticket for first-run sample data replacing healthy productions when contacts are missing. Non-blocking for this ticket.

## Revision Log

2026-12-14 | Header, Summary, Expected Behavior, Business Rules 3, 10 and 11, Copy, Acceptance Criteria, Impact Checks, Edge Cases, Out of Scope and Related, Open Items | Folded D1 (lane Bug, severity High), D4 (option B: staff get the download and restore pointer; actors and donors get C3 with Try Again only) and D5 (C1, C1a, C1b, C2, C3, C4, C5 and the file name format approved as written; copywriter and ux-ui assumptions accepted and turned into rules); pasted C3 to C5; removed the D1 and D4 blocks | Decided by Jeremy (Product Owner)
2026-12-14 | Summary, Expected Behavior, Business Rules 4 to 7 and 9 to 12, Copy, Acceptance Criteria, Impact Checks, Edge Cases, Out of Scope and Related, Dependencies, Open Items | Folded D2 (app-level fix only, direct reads to one follow-up) and D3 (message, Try Again, restore pointer and Download Productions Data); pasted C1, C1a, C1b, file name and C2 with copy assumptions; raised D4 on who gets the download | Decided by Jeremy (Product Owner)
2026-12-14 | All | Drafted from QA step P1 on "Budget cost totals empty when scenes live under acts" and Jeremy's request to make it a task | Drafted by product-manager, pending D1 to D3
