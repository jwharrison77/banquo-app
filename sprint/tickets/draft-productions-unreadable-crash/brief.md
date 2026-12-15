# Implementation Brief: App goes to a black screen when saved productions can't be read

Built 2026-12-14 from `ticket.md` (requirements current as of 2026-12-14, Business Rules 1 to 12, decisions D1 to D5), `ux-spec.md`, the C1 to C5 copy as folded into `ticket.md`, `drift.md` and `sprint/decision-log.md`. `ux-spec.md` still describes D4 as open. The ticket body governs: D4 was answered **B** by Jeremy on 2026-12-14, so only the limited variant rules under "D4 variants, Option B" in the spec apply. Code references below are from reading the repo on 2026-12-14; line numbers are approximate.

## Feature
App goes to a black screen when saved productions can't be read

## Lane
Bug (severity High, D1)

## Product Objective
When the saved productions data can't be read, Banquo goes to a black screen on every page and leaves a stuck user one step from **Reset All Data**. Replace the black screen with a working sidebar and a clear recovery message, and make sure nothing in the app ever writes over productions data it couldn't read. Both halves carry equal weight.

## Scope (D2)
App-level fix only:
- the app's own productions read (`App.jsx`, the `/messages` route),
- one app-wide recovery surface around the routed screens, showing C1 when productions are the cause and C2 otherwise,
- the shared productions save (`productionsService`) refusing to write while the data is unreadable,
- first-run sample data never replacing unreadable productions data.

The roughly 40 other direct reads of `showsuite_productions` are **not** edited here. They become one follow-up ticket.

## Business Rules

1. **Unreadable means** the `showsuite_productions` value is present but does not read as a list of productions: invalid JSON (`{broken`) or valid JSON that is not a list (`{}`, `42`).
   - ⚠️ Assumption: no stored value at all (key missing; today an empty string behaves the same) is **not** a failure. First-run sample data and creating productions work as today.
   - ⚠️ Assumption: a list that reads but holds a damaged entry is out of scope (follow-up).
2. **No black screen.** While unreadable, the app opens on every page. The sidebar and navigation stay visible and usable; screens that don't need productions (Contacts, Settings and others) work as normal.
3. **Recovery surface instead of a blank screen.** If any routed screen fails to display, for any reason, the surface replaces that screen's content. It never shows technical error text. The sidebar keeps working.
   - If **Try Again** fails again, C2 stays and the status line shows C5.
   - The Financial dashboard's own boundary is replaced by the same surface (C1 or C2 by cause). Its raw error text, its "Go to Dashboard" button and its "Your data is unchanged" line all go.
4. **Cause known wins.** When a screen fails while productions are unreadable, the surface shows C1, not C2. The surface decides by checking the stored productions value at the moment it renders, not by the error type, so the direct reads left for the follow-up also get C1.
5. **Never a false "no productions" state.** While unreadable, no screen that gets productions from the app's own read or the shared service shows its empty state, a zero productions count or an empty productions list. It shows C1. On the Productions page C1 replaces the list, so **New Production** is not offered.
   - ⚠️ Assumption: screens that already read productions safely on their own (the actor portal's productions list, `App.jsx` around line 91) are not changed. Any false empty list there is the follow-up's.
6. **Never write over unreadable productions data.** While unreadable, nothing writes to `showsuite_productions` automatically or as a side effect. The stored value stays byte for byte. Covers at least:
   - `productionsService` create, update, updateProduction and delete, and so every Scene Builder and department edit that saves through them;
   - every read this ticket makes safe: once it no longer crashes, it must not lead to a save;
   - first-run sample data, even when other keys (such as contacts) are missing;
   - **Download Productions Data**, which only reads.
   The six direct read-then-save places (Scene Builder's own save, the Productions page's own save, production images, budget royalties, break-even settings, the Messages invitation clean-up) stop before saving today. Do not change that.
7. **A refused write never reports success.** No success message, no change shown as saved.
   - ⚠️ Assumption: no new message for a refused write. Screens that create or edit productions show C1 instead of their content; any other caller keeps its existing error behavior (for example the New Production form's existing error line).
8. **Deliberate replacements still work.** Restore from Backup (Settings, Data Management), **Restore Demo Data** and **Reset All Data** replace productions data on the user's confirmed choice, exactly as today.
9. **The guard lifts on its own.** When a later read succeeds (after a restore and reload, or after **Try Again**), the app behaves exactly as today with no leftover message.
   - ⚠️ Assumption: the app re-checks on every read. Do not cache the unreadable result, so a restore in another tab is picked up after a reload here.
10. **Recovery actions for staff (D3, option B).** Full C1 offers:
    - **Download Productions Data** (primary). Saves the stored text exactly as stored to `banquo-productions-unreadable-YYYY-MM-DD-HHMM.txt` (local date, 24-hour local time, zero padded). Writes nothing to Banquo's saved data. On success: C1a as a success toast and in the status line. If the text can't be fetched or the file can't be made: C1b as an error toast and in the status line, nothing changed. Each press downloads again. The button stays visible even when browser storage is blocked.
    - **Try Again** (secondary). Re-checks the data. Readable: the screen renders as normal. Still unreadable: C1 stays, nothing changes, status line shows C4, repeated word for word on every press.
    - A plain text pointer to Restore from Backup in Settings, Data Management (not a link; Settings has no address for that tab).
    - The sidebar.
    - No "start fresh" action. C1 never suggests that trying again will fix damaged data.
11. **Staff get the download; actors and donors get the limited C1 (D4, option B).** C2, C4 and C5 are the same for every role.
    - **Limited C1** applies when the user's role is `actor`, or the current route is `/actor-portal` or `/donor-portal`, whoever is signed in. It drops the download paragraph and the **Download Productions Data** button, shows C3 in that paragraph's place, and **Try Again** becomes the only and primary button.
    - **Full C1** everywhere else.
    - **No-sidebar variants** (C1, C2, C5) apply when the role is `actor`: the app sidebar is hidden for that role and the surface replaces the whole portal, including the portal's own sidebar. An admin previewing as an actor keeps the "Exit to Banquo" banner, which sits outside the routed content.
    - ⚠️ Assumption: donors are not a sign-in role. The donor portal shows inside the app shell with the stored staff role's sidebar, so on that browser the full C1 and the download are one click away on any staff screen. This ticket keeps the download off the portal pages only.
12. **No change to how data is stored.** No key renamed, moved, removed or reshaped. The damaged data stays under `showsuite_productions`. No new saved key. The readable or unreadable state is never stored.

## UX Requirements

From `ux-spec.md`, with D4 answered B.

### Where the surface appears
1. **App-wide boundary** around the routed content inside the app's `<main>` (the `<Switch>` in `App.jsx`). The sidebar, the admin preview banner and the notification bell are outside it.
2. **Messages** (`#/messages`). While unreadable, App shows the surface in C1 mode in place of Messages without waiting for a crash.
3. **Financial dashboard's boundary** renders the same surface (C1 or C2 by cause).

### Flow
1. Open any page while unreadable: sidebar shows; Contacts and Settings work; screens that need productions show C1. Screen readers hear the C1 heading and first body line.
2. **Download Productions Data**: file handed to the browser, C1a toast and status line. Failure: C1b toast and status line. Nothing written.
3. **Try Again** in C1 mode: re-run the readability check. Still unreadable: stay on C1 and set C4, **without re-rendering the failed screen** (so it can't throw again or attempt a save). Readable: clear the surface, render the screen, move focus to `<main>`. For Messages, the press must make App read again and re-render.
4. **Try Again** in C2 mode: reset the boundary and re-render. Fails again: C2 with C5 (the boundary remembers that the failure followed a press). If productions became unreadable in between, show C1 with an empty status line.
5. **Boundary reset:** the boundary resets when the route path changes (for example keyed on `location.pathname`), so every sidebar link gets a fresh attempt. Clicking the link of the page already showing does not reset it; **Try Again** does.

### Layout (both modes)
- Card: `max-w-2xl mx-auto mt-16 p-8 rounded-lg`, background `var(--color-bg-elevated)`, 1px border `var(--color-border)`. Left aligned text.
- One decorative icon above the heading, `aria-hidden="true"`.
- Heading: `h2`, `text-xl font-bold`, `var(--color-text-primary)`.
- Body: `text-base`, line height 1.5, `var(--color-text-secondary)`, paragraphs `mt-3`. Never `var(--color-text-muted)`.
- Buttons row: `mt-6 flex flex-wrap gap-3`. Existing `btn-primary` and `btn-secondary` classes, `px-5 rounded-lg text-sm font-medium min-h-[44px]`.
  - Full C1: **Download Productions Data** (`btn-primary`) then **Try Again** (`btn-secondary`).
  - C2 and limited C1: **Try Again** alone, `btn-primary`.
- Status line: one `p` under the buttons, `mt-4 text-sm`, `var(--color-text-secondary)`. Empty until a press; holds the latest result only.
- Three text sizes: 20px heading, 16px body, 14px buttons and status.
- No `sm:`, `md:` or `lg:` modifiers.

### Download behavior
- Read the raw stored string for `showsuite_productions` in try/catch. No parsing, trimming or re-encoding.
- Read throws or returns `null`: C1b only.
- Otherwise: `text/plain` Blob, object URL, temporary link with `download` set to the file name, click, remove the link, revoke the URL. Any throw in these steps: C1b. After the click: C1a.
- Writes nothing to localStorage.

### Accessibility annotations
- **Focus order:** heading and body (not focusable), **Download Productions Data**, **Try Again**. C2 and limited C1: **Try Again** only. No focus trap. Sidebar before the surface, as today.
- **Focus on appearance:** not moved (page load or sidebar navigation).
- **Focus after Try Again:** still failing, stays on **Try Again**. Recovered, moves to `<main>`, which gets `tabindex="-1"` (no visible outline needed on that container).
- **Focus after Download:** stays on the button.
- **Names:** native `<button type="button">`, visible text is the accessible name, no `aria-label`. Surface is a `section` with `aria-labelledby` on its heading.
- **Live regions:** a `role="alert"` wrapper around the heading and first body paragraph only. Status line is `role="status"`, present and empty from first render; to re-announce identical text on a repeat press, clear it and set it again on the next frame.
- **Toasts:** C1a and C1b still go to `window.showToast` (`'success'`, `'error'`). No toast change; the status line covers announcement and contrast (success toast is 3.30:1).
- **Focus ring:** add a 2px outline with 2px offset on the surface's buttons only: ghost-glow `#f5d97c` on dark, crimson `#7a1f24` under `[data-theme="light"]`.
- **Targets:** both buttons at least 44px tall, 12px apart.
- **Motion:** no new animation.
- **Color:** no state by color alone; the status line says what happened in words.
- **Measured contrast (from spec):** heading 15.58 dark, 16.12 light; body 10.68 dark, 9.37 light; primary button text 5.70 (fill vs velvet 3.18); secondary text 10.31 (border vs velvet 3.75); focus ring 13.03 dark, 9.31 light.
- **Zoom:** at 200% and 400% the buttons wrap and no text clips.

### States
| State | What shows |
|---|---|
| Healthy data | Every screen exactly as today, no surface |
| C1 full | Icon, heading, three body paragraphs, Download (primary), Try Again, empty status line |
| C1 limited (actor role, `/actor-portal`, `/donor-portal`) | Icon, heading, first paragraph, C3, sidebar paragraph unless role is `actor`, Try Again (primary), empty status line |
| Download succeeded | C1 unchanged, status C1a, success toast C1a |
| Download failed | C1 unchanged, status C1b, error toast C1b |
| Try Again, still unreadable | C1 unchanged, status C4 |
| Try Again, readable | Screen renders, surface gone, focus to `<main>` |
| C2 | Icon, heading, body, Try Again (primary), empty status line |
| C2, Try Again fails again | C2 unchanged, status C5 |
| Empty, loading, disabled | Not applicable: no stored value is not a failure; reads and download are synchronous; no control is ever disabled |

## Approved Copy

All approved as written by Jeremy on 2026-12-14 (D5). Use word for word.

**C1 heading**
> Couldn't read the saved productions

**C1 body, paragraph 1** (inside the alert region with the heading)
> This screen needs them, so it can't be shown. Nothing was changed or deleted.

**C1 body, paragraph 2** (full C1 only)
> Download a copy of the productions data first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.

**C1 body, paragraph 3** (dropped when the role is `actor`)
> Screens that don't use productions still work from the sidebar.

**C1 buttons** (full C1: download first, as primary; limited C1: Try Again only)
> Download Productions Data

> Try Again

**C1a** (success toast and status line)
> Downloaded a copy of the productions data. Nothing in Banquo was changed.

**C1b** (error toast and status line)
> Couldn't download the productions data. Nothing was changed.

**Downloaded file name** (sample of the format)
> banquo-productions-unreadable-2026-12-14-1830.txt

**C2 heading**
> Couldn't show this screen

**C2 body**
> Something went wrong while loading it. Try again, or use the sidebar to go to another screen.

**C2 body, no-sidebar variant** (role `actor`)
> Something went wrong while loading it. Try again.

**C2 button**
> Try Again

**C3** (limited C1, in place of paragraph 2)
> Let the person who manages Banquo for your theatre know. They'll need to restore the productions.

**C4** (status line, C1 mode, Try Again and still unreadable; every role, every press)
> Checked again and still couldn't read the saved productions. Nothing was changed.

**C5** (status line, C2 mode, Try Again and screen fails again; every role, every press)
> Still couldn't show this screen. Other screens are still available from the sidebar.

**C5, no-sidebar variant** (role `actor`)
> Still couldn't show this screen.

## Edge Cases

- **Damaged in another tab mid-session.** An open screen keeps what it loaded. The next read anywhere sees the damage and refuses writes. Edits made before then were saved. A save attempted from an already open screen is refused by the service and keeps that caller's existing error behavior (rule 7).
- **Browser storage blocked entirely.** ⚠️ Assumption: treated as unreadable for productions screens. The download button still shows and C1b explains the failure. Blocked storage may still blank the app through other start-up reads (role, contacts) that this ticket leaves alone.
- **First frame flash.** Screens that read productions in an effect may paint their normal layout for one frame before C1 replaces it. Accepted; not announced.
- **Settings sub-screen that reads productions** (for example adding a user in User Management). The whole Settings page then shows C1; **Try Again** reopens Settings on Overview, from where Data Management is reachable. Accepted; the read belongs to the follow-up.
- **Click-only actions on screens that still display** may do nothing or show their existing error. None of them saves productions. Follow-up.
- **Start-up reads of contacts, donations, campaigns and donor levels** (`App.jsx` around lines 477 to 492) can still blank the app if one of those is damaged. ⚠️ Assumption: out of scope.
- **Admin previewing the actor portal** keeps the "Exit to Banquo" banner above the surface.

## Acceptance Criteria

Use a test browser profile. "Damaged" means `{broken` unless stated. "Unchanged" means `localStorage.getItem('showsuite_productions')` returns exactly the damaged value.

No black screen:
- [ ] With damaged data, reloading on each of these never shows a blank or black screen: dashboard (`#/`), Productions, a production's detail page, Messages, Settings, Contacts, Financial, department dashboard (as a department role), actor portal (as an actor), donor portal.
- [ ] On each, the sidebar is visible and its links work (actor portal excepted, rule 11).
- [ ] Contacts and Settings show their normal content.
- [ ] Every page above that can't display because productions are damaged shows C1, not C2, and not an empty or zero state (except the rule 5 assumption).
- [ ] The Productions page shows C1 in place of the list and offers no way to create a production.
- [ ] The dashboard shows no "Active Productions: 0" or any productions count while damaged.
- [ ] C1 matches Approved Copy word for word: full on staff screens, limited (C3) on the actor portal and donor portal. Signed in as an actor, no sidebar paragraph.

Nothing overwrites the damaged data:
- [ ] After visiting every page above and pressing every available button that isn't a deliberate restore or reset (including Download Productions Data and Try Again), the data is unchanged.
- [ ] Repeat with `{}` and with `42`: same results, data unchanged.
- [ ] Delete saved contacts (`localStorage.removeItem('showsuite_contacts')`), damage the productions data, reload: productions data unchanged.
- [ ] No success message anywhere while damaged, other than C1a after a download.

Recovery:
- [ ] On staff screens, C1 shows **Download Productions Data** as primary and **Try Again** beside it.
- [ ] Download saves a `.txt` named `banquo-productions-unreadable-YYYY-MM-DD-HHMM.txt` (local date, 24-hour time) whose contents match the stored value exactly. C1a shows as a toast and in the status line; stored value unchanged. Pressing again downloads again.
- [ ] Repeat the download with `{}` and `42`: the file holds exactly that value.
- [ ] When the download can't be made (safer trigger: a console override that makes file creation fail, such as making `URL.createObjectURL` throw), C1b shows as a toast and in the status line; stored value unchanged.
- [ ] **Try Again** with the data still damaged keeps C1, shows C4, changes nothing. A second press shows C4 again and it is announced again.
- [ ] Put the saved copy back and press **Try Again**, or reload: productions appear as before on every page, no leftover message; create, edit and delete a production work.
- [ ] Restoring a backup file in Settings, Data Management while damaged replaces it as today, after the existing confirmation.
- [ ] C1 is announced on appearance (heading and first body line). C1a, C1b, C4 and C5 are announced. Both buttons reachable and usable by keyboard alone with a visible focus ring.
- [ ] Signed in as an actor, on the actor portal as an admin, and on the donor portal: no download action, no restore pointer, C3 in their place, **Try Again** the only button.
- [ ] Every other screen (for example dashboard, Productions and Financial as an admin, department dashboard as a department role) shows full C1 with **Download Productions Data**.

Generic recovery surface:
- [ ] When a screen fails for another reason (QA chooses the trigger), C2 shows with no technical error text, **Try Again** re-renders it, the sidebar works. Fails again: C2 stays, status line shows C5.
- [ ] The Financial dashboard shows the same surface as other screens (C1 while damaged, C2 otherwise), with no raw error text.

No regressions:
- [ ] With healthy data, every page above looks and behaves exactly as today.
- [ ] With no productions data at all (new profile), first-run sample data is added and the app behaves as today.
- [ ] QA plan cases P1 to P3 on "Budget cost totals empty when scenes live under acts" still pass (its C2 and C3 on the Production Budget).

## Impact Checks

- **Notifications and communications:** none outbound. C1 and C2 are on-screen states; C1a and C1b are on-screen toasts, repeated in the status line with C4 and C5.
- **Permissions:** no change to what any role can do. Restore from Backup stays where it is today. New: the download hands the whole stored productions record to whoever presses it; per D4 it is offered on staff screens only (rule 11). On a shared browser a donor portal visitor can still reach staff screens through the stored role's sidebar, as today.
- **Data and reporting:** no storage change, no new key. Unreadable productions data is never overwritten. The download writes a file to the user's computer only. Reporting screens that read productions (Board Dashboard, Financial, the budget dashboard widget) show C1 instead of figures while damaged.
- **Integrations:** none.

## Integration Notes

- **Data contract:** never rename, remove or reshape `showsuite_productions` or any other key. No new key is expected; if one is added it uses `banquo_` and `npm run keys`. Every localStorage read and write in try/catch.
- **Error boundaries must be class components** (React 18 UMD, no hooks API for boundaries). The only one today is `FinancialDashboardErrorBoundary`.
- **Globals:** no modules. Anything used across files goes on `window`. Use `window.showToast?.(message, 'success' | 'error')`: the toast is an inline script in `index.html` (around lines 231 to 250) and is absent from `index.production.html` (known drift, not flagged).
- **Wiring rule:** if the surface or boundary goes in a new file, add a tag to `index.html` (`type="text/babel"` for JSX) and `index.production.html` (plain tag), in dependency order: **before** `src/components/FinancialDashboard.jsx` and `src/app/App.jsx`. If it lives inside an existing file, no wiring change.
- **Order of start-up writes:** `initializeSampleData()` runs twice, once from the inline script at the end of `index.html` (around line 271, also `index.production.html` around line 158) and once from App's mount effect (`App.jsx` around line 472). One change inside the function covers both. `dataInitializer.js` loads after `productionsService.js` in both HTML files, so it can use the service's check.
- **Errors in effects** (for example `useEffect(() => loadProductions())`) are caught by the boundary; errors in event handlers and `focus` listeners are not, and keep today's behavior (no write, console error).

## Files or Areas Likely Affected

From the code reading recorded in the ticket's Evidence, `source.md` and `ux-spec.md`, confirmed on 2026-12-14. This is the full expected change set; anything outside it is scope growth to flag back.

1. **`src/services/productionsService.js`**
   - `getAll()` (line 11) today does `data ? JSON.parse(data) : []` with no try/catch, so `{broken` throws and `{}` or `42` are returned as non-lists.
   - Needed: one readability check (missing or empty value is readable and gives `[]`; parse failure, non-list or a storage access error is unreadable), callable by App, the boundary and `dataInitializer.js`, never cached (rule 9).
   - `getAll()` must **throw** while unreadable, including for `{}` and `42`. It must not return `[]`: the Productions page (`ProductionsView.jsx` line 61), the global Calendar (`GlobalCalendar.jsx` line 100) and Scene Builder (`getProductionById`) read through it, and an empty list would show "no productions" and offer **New Production** (rule 5). Throwing sends those screens to the boundary, which shows C1.
   - `create`, `update`, `updateProduction` and `delete` (lines 26 to 90) must refuse before any `setItem` while unreadable (rule 6). They read through `getAll()` first, so a throwing `getAll()` refuses them; keep that order explicit. `setActive` writes a different key and is unchanged.
2. **`src/utils/dataInitializer.js`**
   - `initializeSampleData()` (line 847) seeds when contacts **or** productions are missing, and `seedAllDemoData()` (line 826) then overwrites `showsuite_productions` (line 833) and `showsuite_active_production`. With contacts missing and productions present but unreadable, that overwrites the damaged data today, at page load, before React runs.
   - Needed: `initializeSampleData()` writes nothing to productions while they are present but unreadable. Change `initializeSampleData()` only. `seedAllDemoData()` and `forceResetDemoData()` (Restore Demo Data, rule 8) stay as they are.
   - ⚠️ Assumption: the smallest change is to skip the whole first-run seed in that state (writes nothing). Seeding the other demo keys while skipping productions also meets the ticket; pick one and record it in `build-notes.md`.
3. **`src/app/App.jsx`**
   - Line 902: `productions: JSON.parse(localStorage.getItem('showsuite_productions') || '[]')` is a prop inside the `/messages` route's children, evaluated on **every** App render whatever the route. This is the black screen; no boundary inside `<main>` can catch it. Replace with the readability check; while unreadable, render the surface in C1 mode in place of `MessagesView`. **Try Again** there must make App render again.
   - Lines 791 to 1024: wrap the `<Switch>` inside `<main>` in the app-wide boundary, reset on `location.pathname` (App already has `location` from `useLocation`, line 456). Give `<main>` `tabIndex={-1}`.
   - Variant inputs available in App: `userRole` (line 449) for the actor role and no-sidebar variants; `location.pathname` for `/actor-portal` and `/donor-portal`.
   - Untouched here: the sidebar (`userRole !== 'actor'`, line 690), the admin preview banner (lines 667 to 679) and the notification bell (line 660), which sit outside `<main>`; the actor portal's own safe read (lines 91 to 96); the start-up `loadData` reads (lines 477 to 492).
4. **`src/components/FinancialDashboard.jsx`**
   - `FinancialDashboardErrorBoundary` (lines 12 to 55) renders raw `error.message`, a violet "↺ Try Again", "← Go to Dashboard" and "Your data is unchanged". Replace its fallback with the shared surface (C1 or C2 by cause). Export stays `window.FinancialDashboard` (line 560).
5. **Recovery surface and boundary** (new file or inside an existing one, builder's choice; see Integration Notes for wiring).
6. **`style.css`**: a focus outline scoped to the surface's buttons only (ghost-glow on dark, crimson under `[data-theme="light"]`). The global `.btn-primary` and `.btn-secondary` rules (around lines 711 to 739) are not changed.
7. **`index.html`, `index.production.html`**: only if a new file is added.

Read only, for context: `src/components/settings/DataManagementSettings.jsx` (Restore from Backup writes `showsuite_productions` directly at line 168, Reset All Data around line 503, Restore Demo Data via `forceResetDemoData` at line 485; all stay as they are), and the direct reads in `SuperAdminDashboard.jsx` (line 65), `DepartmentDashboard.jsx` (line 193), `BoardDashboard.jsx` (line 6), `DonorPortal.jsx` (line 27), `BudgetDashboardWidget.jsx` (line 18), which throw at render or in an effect while unreadable and so reach the boundary.

## Do Not Change

Stated explicitly in the ticket:
- Any localStorage key's name, location or shape; no new saved key (rule 12).
- Restore from Backup, **Restore Demo Data** and **Reset All Data** (rule 8), and the Data Management card title "Restore from Backup" that C1 points to.
- The roughly 40 direct reads of productions, including the six read-then-save places, which must keep stopping before they save (D2, rule 6).
- The actor portal's own safe productions read (rule 5 assumption).
- The toast implementation (`window.showToast`).
- The existing button classes and colors (violet stays; brand colors are design-system follow-up 1).
- Start-up reads of contacts, donations, campaigns and donor levels.
- The C2 and C3 messages on the Production Budget from "Budget cost totals empty when scenes live under acts".
- `gate.html` and the access check in `index.html` (stack rules).

## Open Decisions

None. Non-blocking gaps carried from the ticket:
- ❓ C1 points to the card title "Restore from Backup"; if that card is renamed, C1 must follow.
- ❓ Exact console error text from the QA run was not captured.
- ❓ When the black screen started is unknown.
- ❓ Whether to open a ticket for first-run sample data replacing **healthy** productions when contacts are missing.

Dependency: "Data Management full backup calls an undefined productions method" must make a backup taken while productions are unreadable refuse or say productions were not included. Until it ships, **Download Productions Data** is the only way for a user to keep their damaged data.

## Definition of Done

- [ ] Every acceptance criterion passes, with `{broken`, `{}` and `42`
- [ ] WCAG 2.2 AA checks from the UX spec pass: alert on appearance (heading and first line only), polite status line re-announced on repeat presses, keyboard order, visible focus ring on both themes, 44px targets, no color-only meaning, reflow at 200% and 400%
- [ ] Every stored value check is byte for byte against a copied original
- [ ] No black screen on any route while damaged; sidebar works (actor role excepted)
- [ ] `productionsService.getAll()` never returns an empty list for present but unreadable data
- [ ] Copy matches Approved Copy word for word, including the variant chosen by role and route
- [ ] Every localStorage read and write touched by this change is in try/catch
- [ ] ux-standards review gate run before calling the build done
- [ ] `build-notes.md` records the first-run seed choice (Files item 2) and anything that differs from this brief
- [ ] No key renamed or reshaped, no new key, no toast or button class change, no permission change

**STATUS:** READY FOR BUILD
