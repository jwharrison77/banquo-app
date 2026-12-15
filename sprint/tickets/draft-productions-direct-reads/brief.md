# Implementation Brief: Screens that read saved productions on their own don't handle unreadable data

## Feature

Screens that read saved productions on their own don't handle unreadable data (follow-up to "App goes to a black screen when saved productions can't be read").

## Lane

Bug (severity Medium, confirmed by Jeremy on 2026-12-15, D1). Scope: D2 option A, safety only. D3 approved C1. D4 added Props, Set Design and Wardrobe saves.

## Product Objective

While the saved productions can't be read, no spot that reads them on its own may write over them, show a refused change as saved, show a false empty or zero state, or ignore a click. Every such moment hands off to the recovery message shipped with the parent ticket, so the only thing protecting the theatre's productions is a deliberate check, not a read that happens to fail first.

## Business Rules

Carried from ticket.md (requirements current as of 2026-12-15).

1. **What "can't be read" means.** Same as parent Business Rule 1: the saved productions data is present but can't be read as a list (damaged text, or a value such as `{}` or `42`). No data at all (first use) is not a failure. Checked at the moment of each save, click or display, never remembered from an earlier check.
   - ⚠️ Assumption: a list that reads but holds a damaged entry is out of scope (follow-up candidate).
2. **Never write over unreadable productions data.** While unreadable, none of these writes anything and the stored value stays byte for byte as it was, refused on purpose: saving a production from the Productions page; every Scene Builder save; adding, removing or choosing the main production image; royalty settings; break-even settings; every save in Scene Builder's Props, Set Design and Wardrobe tabs (adding, editing, deleting, deleting several selected items); the Messages audition accept clean-up.
   - ⚠️ Assumption: props and costume file imports count as saves under D4 and follow Business Rule 3.
   - Break-even settings: only "unreadable" is a refused save. "Production not found" with readable data keeps today's behavior.
3. **A refused save never looks saved.** No success message, import summary or "Saved" tick. C1 shows as an error toast and in the recovery message's status line, same words for every role. The content is replaced straight away by the recovery message (full or limited by role); the typed change is not kept and is not replayed later. A Production Budget window closes with the screen under it. C1 shows once per refusal, even after a double click or two quick changes. Exception: the Messages audition accept still works; only the productions clean-up is skipped, with no message.
4. **Never a false "nothing".** While unreadable, none of these shows an empty list, empty calendar, zero count or all clear: actor portal productions list, actor personal calendar, actor production counts (Actors roster and profile), Board Dashboard at-risk list, Financial break-even warning icon, Scene Builder cast list. The recovery message shows instead.
5. **Clicks that need productions never fail silently.** Financial **Manage**: the recovery message replaces the whole Financial page, with no C1, no toast and an empty status line.
6. **Where the recovery message shows.** No new layouts and no inline messages.
   - Screens fully replaced today stay so: main dashboard, Board Dashboard, department dashboard, Add Donation form, Financial production budgets tab, donor portal and giving form, actor portal dashboard, Scene Builder. Board Dashboard and Financial show it on any display while unreadable, on purpose.
   - After a refused save: the routed page (Productions page, Scene Builder and its tabs), or the whole Financial page for a Production Budget opened from Financial.
   - Actors roster and profile: the full recovery message replaces the Actors tab panel only; the Contacts header and tab bar stay; an open actor profile closes with it. With the tab already open, the next action that re-reads (filter, view switch, opening a profile) brings the message.
   - Actor portal and personal calendar: the limited recovery message replaces the whole portal, sidebar included, when the portal loads or the actor picks any portal sidebar item while unreadable. Changing the calendar's production filter counts as such an action.
   - Actor portal page already open: it keeps what it loaded, and the portal sidebar keeps the productions it last listed. A refresh the actor didn't start (unread count, calendar update after an accept) never switches to "No productions yet" and never replaces the page.
   - While the portal is replaced, **Sign out** and "Back to Banquo" are not shown (as today); admins previewing keep the "Exit to Banquo" banner; the admin setup preview is unchanged.
7. **Who sees what.** Parent Business Rule 11 and parent D4: staff get the full message with **Download Productions Data**; actors and donors get the limited one (parent C3). C1 is the same for every role.
8. **The guard lifts on its own.** Once a later read succeeds (for example **Try Again** after a restore), every spot behaves as today, with no leftover message.
9. **Spots left as they are.** ⚠️ Assumption: Sound and Lighting refresh after a change, the department dashboard focus refresh, and the audition confirmed message without a title are unchanged.
10. **Already safe on purpose.** Not changed: Production Budget cost sync and its error, the recovery message's download, Restore from Backup, Restore Demo Data, Reset All Data.
11. **No change to how data is stored.** No key renamed, moved, removed or reshaped; no new saved key.
12. **Keyboard focus.** When focus was inside the content being replaced, it moves to the recovery message's first button (**Download Productions Data** for staff, **Try Again** in the limited version). Otherwise focus stays where it is.

## UX Requirements

From ux-spec.md (2026-12-15). No new screen, component, layout or button. Every surface is the shipped recovery surface (`window.AppRecoverySurface` and `window.AppErrorBoundary` in `src/components/AppRecovery.jsx`) in its productions mode, with the shipped role and path rules for full or limited.

### One pattern for every spot

While unreadable, checked at the moment of the action, never cached:

1. **Refused save:** write nothing, hand the refusal to the nearest recovery boundary. The boundary shows productions mode in place of its content, puts C1 in the status line and sends C1 once as an `error` toast.
2. **Click that needs productions (Manage):** same hand-off, without C1.
3. **Display that needs productions:** the surface shows instead of an empty list, zero count or missing warning.

### Spots and boundaries

| Spot | Inventory (source.md) | Nearest boundary | What the surface replaces |
|---|---|---|---|
| Productions page, save a production | A1 | App boundary (`App.jsx`, around `<Switch>`) | Routed page content |
| Scene Builder, every save (direct key write or through `productionsService.update` / `updateProduction`) | A2 | App boundary | Routed page content |
| Production images (add, remove, set primary), Scene Builder Images tab | A3 | App boundary | Routed page content |
| Royalty and break-even settings, Production Budget window | A4, A5 | Financial boundary (`FinancialDashboard.jsx`) when opened from Financial; app boundary when opened from the Productions page | Whole Financial page, or routed page content; the window closes with it |
| Props, Set Design, Wardrobe tabs in Scene Builder: add, blur save, delete, bulk delete, file import | D4 (not in inventory) | App boundary | Routed page content |
| Financial production budgets tab, **Manage** | table D, row D1 | Financial boundary | Whole Financial page |
| Financial break-even warning icon | B5 | Financial boundary, as today | Whole Financial page |
| Board Dashboard at-risk list | B4 | App boundary, as today | Board Dashboard |
| Board Dashboard, main dashboard, department dashboard, Add Donation, donor portal and giving form, actor portal dashboard, Scene Builder cast column | C1 to C8 | As today | As today (no change) |
| Actors roster and actor profile counts | B3 | New use of the shipped boundary around the Actors tab panel in `ContactsHub.jsx` (the `activeTab === 'actors'` branch), as Financial wraps itself | Actors tab panel only; Contacts tab bar stays |
| Actor portal productions list (portal sidebar) | B1 | The portal itself, or the app boundary | Whole actor portal, sidebar included |
| Actor personal calendar | B2 | Same as B1 | Whole actor portal |
| Scene Builder cast list and its refresh | B6 | App boundary | Routed page content |
| Messages audition accept clean-up | A6 | None | Nothing; clean-up skipped on purpose, no message |

### Small changes to the shipped recovery file (`AppRecovery.jsx`)

1. Add C1 to the file's copy table.
2. The boundary recognizes a refused save as a distinct error kind (for example `ProductionsSaveRefusedError`): productions mode, status line set to C1 on mount (shipped clear then set step, so it is announced after the alert), C1 toast sent once.
3. Focus rule (Business Rule 12).

### Flows

- **Refused save (staff, Scene Builder):** data breaks while the page is open; user renames a scene; nothing is written; the content is replaced by the full surface; C1 in toast and status line; focus to **Download Productions Data**; screen readers hear the parent C1 heading and first line (alert), then C1 (status). **Download** puts C1a in the status line (shipped). **Try Again** while still unreadable shows C4 (shipped); once readable, Scene Builder renders from saved data without the refused rename and focus moves to main (shipped).
- **Royalty and break-even settings** save on each change, so the first change is the refused save; the window closes with the screen under it.
- **Manage:** whole Financial page replaced by the full surface, empty status line, no toast, focus to **Download Productions Data**.
- **Actor portal:** replaced on load or any portal sidebar choice while unreadable. An open page keeps what it loaded; accepting an audition invitation on an open Messages page works, the clean-up is skipped silently, the page and sidebar list stay.
- **Actors tab:** opened while unreadable shows the full surface in the tab panel; other Contacts tabs still open.

### States

| Screen | State | Shows |
|---|---|---|
| Every spot | Default, healthy data | Exactly as today |
| Saves (all listed) | Refused save | Surface in place of content; C1 in toast and status line; edit gone |
| Production Budget window | Refused save | Window closes; surface replaces Financial page or Productions page content; C1; no "Saved" tick |
| Financial production budgets tab | Manage pressed | Surface over whole Financial page; status line empty; no toast |
| Financial, Board Dashboard | Display while unreadable | Surface, as today; never a dropped warning or empty at-risk list |
| Contacts, Actors tab | Display while unreadable | Tab bar as normal, surface in the tab panel; no "0 productions" |
| Actor portal | Loaded or page changed while unreadable | Limited, no-sidebar surface over the whole portal; admin preview keeps "Exit to Banquo" |
| Actor portal, open page | Data breaks, no page change | Page as loaded; sidebar keeps its last list |
| Any surface | Try Again, now readable | Content from saved data; status line gone; refused edits not replayed; focus to main (shipped) |
| Any surface | Try Again, still unreadable | C4 in status line (shipped) |
| Any surface | Download | C1a or C1b (shipped) |
| Empty, loading, disabled | Not applicable | No data at all is first use; every check is a synchronous read; saves are refused on press, never greyed out |
| Actor and donor portals | Permission limited | Limited surface, no download (shipped) |

### Validation

| Check | When | Result |
|---|---|---|
| Productions readable before a Business Rule 2 save | At the save, never cached | C1 in toast and status line; surface replaces the content |
| Readable before **Manage** opens the budget | At the press | Surface; no C1 |
| Readable before a list, count or warning displays | On display after load or a user action; a refresh the user didn't start may keep last loaded data | Parent C1, full or limited |
| Readable before the audition clean-up | At accept | Clean-up skipped silently; accept continues |
| Break-even save: unreadable vs not found | At save | Today `breakEvenService.saveSettings` returns `null` for both. Only unreadable is a refused save; not found keeps today's behavior |
| No productions data at all | Any | Never a refusal |

### Accessibility annotations

- Focus order on the surface unchanged: heading and body (not focusable), **Download Productions Data**, **Try Again**; limited and screen modes: **Try Again** only. On the Actors tab, the Contacts tab bar comes before the surface.
- Focus on appearance (Business Rule 12): only when focus was inside the replaced content (Save control, auto-saving field, **Manage**, an Actors filter, an actor profile); otherwise unchanged. The shipped C5 case is the same rule.
- Announcements: shipped `role="alert"` reads the heading and first line; on a refused save C1 goes in the shipped `role="status"` line on mount. The toast has no live region (see Related), so the status line carries C1 to screen readers. **Manage** and display cases: alert only.
- Once per refusal: the boundary, not each save, sends C1, so duplicates collapse.
- Contrast: no new colors. Status line parchment-dim on velvet 10.68 (dark), `#374151` on `#F3F4F6` 9.37 (light). Error toast 4.83. Buttons and focus ring as shipped.
- Targets: shipped buttons, at least 44px tall, 12px apart.
- Reduced motion: nothing animated added.
- No state carried by color alone; C1 states the refusal in words.
- Desktop first: no `sm:`, `md:` or `lg:` modifiers. The shipped `max-w-2xl mx-auto` card fits the Actors tab panel and the full content area and stays usable at 200% and 400% zoom.

## Approved Copy

Approved by Jeremy (Product Owner) on 2026-12-15 (D3). Parent copy (parent C1 to parent C5, C1a, C1b) is reused word for word as shipped.

**C1: change not saved, productions can't be read.** Error toast and recovery surface status line after a refused save, every role. Not used for **Manage** or display cases.

> Couldn't save your change because the saved productions couldn't be read. Nothing was changed.

No reload variant. No other new copy.

## Edge Cases

- Data damaged while a screen is open (another tab, an extension) is the main way to reach the save spots.
- Data repaired while a screen is open: the next read succeeds and the next save works; refused edits are not replayed.
- What the user typed before a refused save is lost. Accepted.
- Settings that save on every change: the first change is the refused save.
- Double click or two quick changes: one toast, one status line.
- ⚠️ Assumption: browser storage blocked entirely is treated as unreadable (the shipped `productionsService` read already does this).
- Admin previewing the actor portal: limited version, "Exit to Banquo" banner kept.
- Actor counts: some damage gives 0 today, other damage crashes. Both must show the surface.
- Damage values to test: `{broken`, `{}`, `42`. Note `{}` and `42` parse as JSON, so a read that only catches parse errors treats them differently from `{broken`; each spot must treat all three as unreadable.

## Acceptance Criteria

Carried from ticket.md. Test browser profile only; repeat each data check with `{broken`, `{}` and `42`; "unchanged" means `qa.check()` reports the data byte for byte unchanged.

Saves:

- [ ] With healthy data, open each spot, damage the data without reloading, then try to save: Productions page production, Scene Builder edit, add, remove and set main production image, royalty settings, break-even settings (from Financial and from the Productions page). Data unchanged each time.
- [ ] In Scene Builder's Props, Set Design and Wardrobe tabs, data damaged after the tab opened: edit a field and move out, add, delete, delete several selected, and (Props and Wardrobe) import a file. Data unchanged each time.
- [ ] Each attempt shows C1 as an error toast and in the status line, no success message, import summary or "Saved" tick, does not leave the change on screen, and the content is replaced by the recovery message (full for staff, limited for actors and donors).
- [ ] A Production Budget window open during a refused save closes; the surface replaces the Financial page or the Productions page content, by where it was opened.
- [ ] A double click or two quick changes give one C1 toast and one status line.
- [ ] Actor, Messages already open, data damaged, accept an audition invitation: accept works, no clean-up message, page stays, sidebar list unchanged, data unchanged.
- [ ] Restore and press **Try Again**: saved data shows without the refused change; every save works as today, no leftover message.

False "nothing":

- [ ] Actor with damaged data: opening the portal or any portal sidebar item shows the limited surface over the whole portal, **Try Again** only, no download; never an empty productions list or "No productions yet" from damaged data.
- [ ] Actor personal calendar: opening it or changing the production filter with damaged data shows the limited surface; never an empty calendar from damaged data.
- [ ] Admin, Contacts, Actors tab, damaged data: full surface in place of the tab panel, tab bar stays, other tabs open; never 0 productions from damaged data; with the tab already open, filtering or opening a profile brings the surface.
- [ ] Board Dashboard never says no productions are at risk and Financial never drops the break-even warning because of damaged data; both show the surface.

Clicks:

- [ ] Financial production budgets tab, healthy data, damage without reloading, press **Manage**: surface over the whole Financial page, no C1 toast, empty status line, data unchanged.

Accessibility:

- [ ] After a refused save, screen readers hear the parent C1 heading and first line, then C1.
- [ ] Keyboard only: a refused save or **Manage** moves focus to **Download Productions Data** (staff) or **Try Again** (limited), with a visible focus ring; focus outside the replaced content stays put.
- [ ] The surface works by keyboard as on the parent, including inside the Actors tab panel, with the tab bar first.

No regressions:

- [ ] With damaged data, the main dashboard, Board Dashboard, department dashboard, Add Donation form, Financial production budgets tab, donor portal and giving form, and actor portal dashboard show the surface as today.
- [ ] With healthy data, every screen above, including Props, Set Design and Wardrobe and their imports, looks and behaves as today.
- [ ] Break-even settings for a production that doesn't exist, with readable data, behave as today.
- [ ] New browser profile with no productions data: first-run sample data is added as today.
- [ ] The parent ticket's QA plan still passes.

## Impact Checks

- **Notifications and communications:** None outbound. C1 is on screen only. Audition accept unchanged except the skipped clean-up.
- **Permissions:** No change. Download for staff only (parent D4). C1 same for every role; props, set and wardrobe roles get it like other staff.
- **Data and reporting:** Protective only. No write to unreadable productions data from any spot, including Props, Set Design, Wardrobe and their imports; no new key. Reporting spots show the surface, never false zeros or all clear.
- **Integrations:** None.

## Integration Notes

Hard rules from CLAUDE.md, `knowledge/banquo/stack.md` and `knowledge/banquo/data-contract.md` that apply here:

- **Keys:** no rename, removal or reshape of `showsuite_productions` or any other key; no new saved key. Anything a spot keeps between renders (for example the actor portal sidebar's last listed productions) lives in memory only, never in localStorage.
- **Storage access:** every localStorage read and write stays in try/catch and treats missing, invalid JSON and wrong type (`{}`, `42`) as handled cases. Missing or empty data is readable (first use); only present but unreadable data is refused. `window.productionsService.isReadable()` (shipped) already gives this answer, re-reading each call; prefer it to new parsing logic.
- **Scenes:** write the `acts[].scenes[]` shape; read both shapes where a spot already does. Do not migrate.
- **Files and wiring:** no new file is expected; the changes fit existing files. If a new file is added, it needs a script tag in both `index.html` and `index.production.html` in dependency order (`index.production.html` drift is known and logged; it is not this ticket's to fix). Note `breakEvenService.js` loads before `productionsService.js` and `AppRecovery.jsx` loads after the component files, so read globals at call time with optional chaining (`window.productionsService?.isReadable?.()`), never at load time.
- **Desktop only:** no `sm:`, `md:` or `lg:` modifiers.
- **Do not touch** `gate.html` or the access check in `index.html`.

⚠️ Assumption from ux-spec.md, for the Tech Lead to confirm or replace with any approach that gives the same behavior:

- A refusal inside a click, change or blur handler reaches the boundary by re-throwing into render (for example a state update whose updater throws the refused-save error kind), which React 18 boundaries catch. Errors thrown directly in event handlers do not reach a boundary, which is why these spots fail silently today.
- The boundary keeps the error kind from `getDerivedStateFromError(error)` (today it ignores the argument) to choose C1 and the toast.
- The focus rule can read whether focus was inside the boundary's content just before the surface commits (for example `getSnapshotBeforeUpdate` with a wrapper element).
- The actor portal can check readability in its navigate step and in its first render, and keep the last listed productions for re-renders the actor didn't start.
- `breakEvenService.saveSettings` must tell "unreadable" apart from "not found" (both return `null` today), so the Production Budget can hand off only on unreadable.
- `productionsService.update` and `updateProduction` already refuse by throwing `ProductionsUnreadableError` (shipped guard). Callers in Scene Builder and the Props, Set Design and Wardrobe tabs must turn that refusal into the hand-off before they change screen state, rather than let it escape the handler.

## Files or Areas Likely Affected

From source.md (read from main at 0492e57, 2026-12-15) and the UX spec. Line numbers are a guide; read each file before changing it.

| Area | File | Spots |
|---|---|---|
| Recovery surface | `src/components/AppRecovery.jsx` | Copy table (C1), refused-save kind in the boundary, status line and toast once, focus rule |
| App boundary, actor portal sidebar | `src/app/App.jsx` | Boundary around `<Switch>` (about line 803); actor portal productions list (about line 93) and portal navigation |
| Productions page | `src/components/production/ProductionsView.jsx` | Direct read and write (87, 94); `updateProduction` from department saves (458) |
| Scene Builder | `src/components/production/SceneBuilder.jsx` | Direct save (587, 594); `updateProduction` calls (about 526 to 698); cast list reads (236, 340, 482) |
| Production images | `src/components/production/departments/ProductionImagesManager.jsx` | Read and save (45, 49) |
| Royalty settings | `src/components/budget/ProductionBudgetManager.jsx` | Read and save (74, 78); error currently swallowed |
| Break-even | `src/services/breakEvenService.js` | `saveSettings` (25, 31); `getStatusForProduction` (76) and `getAllAtRisk` (109) return "unknown" or `[]` on failure today |
| Props tab | `src/components/production/departments/PropsView.jsx` | Bulk delete (158), file import (554, result shown by `handleFileSelect`), add (626), blur save (657), delete (672); immediate field updates change screen state before the blur save |
| Wardrobe tab | `src/components/production/departments/WardrobeView.jsx` | Same handlers as Props at the same lines (158, 554, 626, 657, 672) |
| Set Design tab | `src/components/production/departments/SetDesignView.jsx` | Blur save (238), add (283), delete (297), bulk delete (639); the blur save changes the scene's pieces in place before saving |
| Messages | `src/components/MessagesView.jsx` | Audition accept clean-up (249, 255): make the skip deliberate, no message |
| Actor calendar | `src/components/actor-portal/ActorPersonalCalendar.jsx` | Production read (42), production filter |
| Actor counts | `src/services/actorsService.js` | `getActorStats` (310) |
| Contacts | `src/components/ContactsHub.jsx` | Boundary around the Actors tab panel (`activeTab === 'actors'`, about line 841) |
| Board Dashboard | `src/components/BoardDashboard.jsx` | Read (6); at-risk list via `breakEvenService` |
| Financial | `src/components/budget/ProductionBudgetsFinancialView.jsx`, `src/components/FinancialDashboard.jsx` | **Manage** (135) reads in a click handler; Financial boundary (510) |

## Do Not Change

From the ticket:

- Sound and Lighting refresh, the department dashboard focus refresh, and the audition confirmed message without a title (Business Rule 9).
- Production Budget cost sync and its error, the recovery surface's download, Restore from Backup, Restore Demo Data, Reset All Data (Business Rule 10).
- Screens fully replaced today, the surface's layout and buttons, parent copy, the toast implementation, and every screen's look with healthy data.
- The Create New Production window's own error text (follow-up candidate).
- The actor portal sidebar's keyboard reach (follow-up candidate).
- Any localStorage key or its shape (Business Rule 11).

## Related

- "App goes to a black screen when saved productions can't be read": must be merged first; supplies the recovery surface, guard and parent copy.
- "Unreadable budget data may be overwritten with a blank budget": also touches the Production Budget; retest together if built close in time.
- "Toast messages signal type by colour alone and are not announced": C1's toast is not announced today; retest C1 if that ships first.
- "Set Design view fills empty set data only on the flat scene list": also changes the Set Design tab; retest together.

## Open Decisions

None.

## Definition of Done

- [ ] Every acceptance criterion passes with `{broken`, `{}` and `42`
- [ ] WCAG 2.2 AA checks from the UX spec pass (announcements, focus rule, keyboard, 200% zoom)
- [ ] `qa.check()` reports the productions data byte for byte unchanged after every refused save, click and display
- [ ] No new localStorage key; `npm run keys` output unchanged
- [ ] Any new file has script tags in both `index.html` and `index.production.html`, in dependency order
- [ ] No `sm:`, `md:` or `lg:` modifiers added
- [ ] Parent ticket's QA plan still passes
- [ ] `build-notes.md` lists anything that differs from this brief

**STATUS:** READY FOR BUILD
