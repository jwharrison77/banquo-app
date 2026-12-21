# UX Spec: Screens that read saved productions on their own don't handle unreadable data

**Spec for ticket version:** 2026-12-15
**Artifact type:** Interactive

## Scope

No new screen, component, layout or button. Every surface in this spec is the recovery surface shipped with "App goes to a black screen when saved productions can't be read" (`window.AppRecoverySurface` and `window.AppErrorBoundary` in `src/components/AppRecovery.jsx`), in its existing productions mode: parent C1 for staff, the limited parent C1 with parent C3 for actors and donors, chosen by the shipped role and path rules. This ticket decides **when** that surface takes the place of content, and adds one line, this ticket's C1, to the error toast and the surface's status line after a refused save.

### One pattern for every spot: hand off to the recovery surface

While the saved productions can't be read (Business Rule 1), checked at the moment of the action and never cached:

1. **Refused save.** The save writes nothing (Business Rule 2) and hands the refusal to the nearest recovery boundary. The boundary shows the surface in productions mode in place of its content, puts C1 in the surface's status line, and sends C1 once as an `error` toast.
2. **Click that needs productions** (Financial **Manage**). Same hand-off, without C1, because nothing was being saved. The surface's heading is the visible answer (Business Rule 5).
3. **Render that needs productions** (lists, counts, warnings). The surface shows instead of an empty list, zero count or missing warning (Business Rule 4).

A refresh the user didn't start (window focus, another tab's change, a calendar or unread count update after an accept) never shows a false "nothing". It either keeps what was last loaded or shows the surface. The actor portal keeps what it loaded (see below).

### Spots touched

Inventory numbers are from `source.md` (its own A to D tables, not this ticket's copy or decision numbers).

| Spot | Inventory | Nearest boundary | What the surface replaces |
|---|---|---|---|
| Productions page, save a production | A1 | App boundary (`App.jsx`, around `<Switch>`) | The routed page content |
| Scene Builder, every save, whether it writes the key directly (`saveProduction`) or through `productionsService.update` / `updateProduction` | A2 | App boundary | The routed page content |
| Production images (add, remove, set primary), in Scene Builder's Images tab | A3 | App boundary | The routed page content |
| Royalty settings and break-even settings in the Production Budget modal | A4, A5 | Opened from Financial: the Financial boundary (`FinancialDashboard.jsx`). Opened from the Productions page: the app boundary | The whole Financial page, or the routed page content. The modal closes with it |
| Financial, production budgets tab, **Manage** | table D, row D1 | Financial boundary | The whole Financial page |
| Financial, break-even warning icon | B5 | Financial boundary, as today | The whole Financial page, on purpose |
| Board Dashboard, productions at risk | B4 | App boundary, as today | The Board Dashboard, on purpose |
| Actors roster and actor profile, production counts | B3 | **New use of the shipped boundary** around the Actors tab panel in Contacts (`ContactsHub.jsx`, the `activeTab === 'actors'` branch), the same way Financial wraps itself | The Actors tab panel only. The Contacts tab bar stays |
| Actor portal, productions list in the portal sidebar | B1 | The portal itself (or the app boundary) | The whole actor portal, portal sidebar included |
| Actor personal calendar | B2 | Same as B1 (it is a portal page) | The whole actor portal |
| Messages, audition accept clean-up | A6 | None | Nothing. The clean-up is skipped on purpose, with no message |

### Small changes to the shipped recovery file

No new layout and no copy beyond C1:

1. Add C1 to the file's copy table.
2. The boundary recognizes a refused save (a distinct error kind, for example `ProductionsSaveRefusedError`): it shows productions mode, sets the status line to C1 on mount, and sends the C1 toast once.
3. Focus rule (see Accessibility Annotations): when keyboard focus was inside the content the surface replaces, focus moves to the surface's first button.

### Not touched

- Business Rule 9 spots (Sound and Lighting refresh, department dashboard focus refresh, audition confirmed toast without a title) and Business Rule 10 spots (budget cost sync, the download, Restore from Backup, Restore Demo Data, Reset All Data).
- Screens already replaced in full today keep that behavior: main dashboard, department dashboard, Add Donation form, donor portal and giving form, actor portal dashboard (Business Rule 6).
- The surface's layout, buttons, parent copy, the toast implementation, every screen's look with healthy data.
- Department views that save through `productionsService` and the Create New Production modal (see ❓ Gaps).

## User Flow

Refused save (Scene Builder, images, royalty or break-even settings, Productions page save):

1. A staff user has Scene Builder open. The productions data becomes unreadable (another tab, an extension). They rename a scene → Banquo checks before saving and writes nothing → Scene Builder's content is replaced by the surface (full parent C1) → C1 shows in an error toast and in the surface's status line → focus moves to **Download Productions Data** → screen readers hear the parent C1 heading and first body line (alert), then C1 (status).
2. They press **Download Productions Data** → C1a replaces C1 in the status line, as shipped.
3. They press **Try Again** → still unreadable: C4 in the status line, as shipped. Readable (restored in another tab): Scene Builder renders from the saved data, without the refused rename (not replayed), and focus moves to the page's main area, as shipped.
4. Royalty and break-even settings save automatically on each change, so the first change is the refused save. The Production Budget modal closes with the screen it sits on.

Click that needs productions:

5. A staff user presses **Manage** on Financial's production budgets tab → the whole Financial page is replaced by the surface (full parent C1), with an empty status line and no toast → focus moves to **Download Productions Data**.

False "nothing":

6. An actor opens the actor portal, or the data breaks while the portal is open and the actor picks any item in the portal sidebar (Dashboard, a production, Messages, Calendar, Resources) → the whole portal, portal sidebar included, is replaced by the limited, no-sidebar surface (parent C1 with parent C3, **Try Again** only). Until that choice, an open portal page keeps what it loaded, and the sidebar keeps the productions it last listed; it never switches to "No productions yet" because of unreadable data.
7. An actor on the portal's Messages page accepts an audition invitation → the accept works as today, the clean-up is skipped with no message, the page stays and the sidebar list stays as last loaded.
8. An actor on the Calendar page changes its production filter while the data is unreadable → the whole portal is replaced by the limited surface. A calendar refresh the actor didn't start (after an accept) keeps the events it last loaded, as today.
9. An admin opens Contacts, Actors tab, with unreadable data → the Actors tab panel shows the full surface; the Contacts tab bar stays, so All, Donors, Staff, Volunteers and Board still open. If the tab was already open when the data broke, the next action that re-reads (typing in a filter, switching view, opening an actor's profile) replaces the tab panel.
10. Board Dashboard and Financial: opened with unreadable data, the surface shows as today. Already open when the data broke, the next render (any user action there) shows the surface. No render ever shows an empty at-risk list or a row with its break-even warning dropped.

## Screens and States

"Surface" means the shipped recovery surface in productions mode. Full: staff. Limited: actor role, `/actor-portal`, `/donor-portal` (shipped rule).

| Screen | State | What the user sees | What they can do | Law of UX |
|---|---|---|---|---|
| Every spot in the Scope table | Default, healthy data | Exactly as today | Everything as today | Jakob's Law (nothing changes for healthy data) |
| Scene Builder (any edit, images tab) | Error: refused save | Surface replaces the page content. Status line: C1. Error toast: C1. The edit is gone with the screen | Download (staff), Try Again, app sidebar | Tesler's Law (the system refuses, the user doesn't have to know why it's unsafe); Peak End Rule (C1 ends on "Nothing was changed") |
| Production Budget modal (royalty or break-even settings) | Error: refused save | Modal closes with the screen under it; surface replaces Financial (whole page) or the Productions page content. Status line and toast: C1. No "Saved" tick | Same as above | Doherty Threshold (immediate visible answer); Design principle 5 (never silent) |
| Productions page | Error: refused save | Surface replaces the page content. Status line and toast: C1 | Same as above | Tesler's Law |
| Financial, production budgets tab | Error: **Manage** pressed | Surface replaces the whole Financial page. Status line empty, no toast | Download, Try Again, app sidebar | Doherty Threshold (a press always gets a visible answer); Hick's Law (no new choices) |
| Financial, production budgets tab | Error: render while unreadable | Surface as today. No row renders with its warning icon dropped | Same as above | Design principle 4 (no false all clear) |
| Board Dashboard | Error: render while unreadable | Surface as today. No empty at-risk list | Download, Try Again, app sidebar | Design principle 4 |
| Contacts, Actors tab (roster and actor profile) | Error: render while unreadable | Contacts header and tab bar as normal; the surface in place of the tab panel. An open actor profile modal closes with it. No "0 productions" anywhere | Download, Try Again, other Contacts tabs, app sidebar | Jakob's Law (other tabs keep working, as other pages do); Design principle 4 |
| Actor portal (any page) | Error: loaded, or portal page changed, while unreadable | Limited, no-sidebar surface (parent C1 with parent C3) replaces the whole portal. Admin preview keeps the app's "Exit to Banquo" banner above it | Try Again; admins: Exit to Banquo | Hick's Law (one action for a role that can't fix it); Design principle 4 |
| Actor portal (any open page) | Data breaks, no page change | Page as loaded; sidebar keeps its last list; no "No productions yet" from the failure | Everything on the page as loaded; Messages accept works | Cognitive Load and WCAG 3.2 (no surprise context change from a refresh the user didn't start) |
| Actor personal calendar | Error: opened, or production filter changed, while unreadable | Limited, no-sidebar surface replaces the whole portal | Try Again | Design principle 4 |
| Any surface above | Success: Try Again, now readable | The content renders from saved data; status line gone; refused edits not replayed; focus to main (shipped) | Everything as today | Peak End Rule; Zeigarnik Effect (no leftover warning) |
| Any surface above | Try Again, still unreadable | C4 in the status line (shipped) | Download (staff), app sidebar | Doherty Threshold |
| Any surface above | Download | C1a or C1b in status line and toast (shipped) | Try Again, app sidebar | Peak End Rule |
| Any | Empty | Not applicable. No saved productions data at all is first use, not a failure (Business Rule 1) | | |
| Any | Loading | Not applicable. Every check is a synchronous read; no spinner | | Doherty Threshold met without a loader |
| Any | Disabled | No control is disabled. Saves are refused on press, not greyed out, because the check happens at the moment of saving | | |
| Actor and donor portals | Permission limited | Limited surface, no download (shipped, parent D4) | Try Again | Hick's Law |

## Validation

| Check | Rule (from ticket BR #) | When it shows | Copy slot |
|---|---|---|---|
| Productions readable before a save listed in BR2 | BR1, BR2, BR3 | At the moment of the save. Never cached | C1 in toast and status line; surface replaces the content |
| Productions readable before **Manage** opens the budget | BR5 | At the press | Parent C1 (surface); no C1 |
| Productions readable before a list, count or warning renders | BR4, BR6 | At render after load or a user action; a refresh the user didn't start may keep last loaded data instead | Parent C1 or parent C1 limited |
| Productions readable before the audition clean-up | BR3 (assumption) | At accept | None. Skipped silently; the accept continues |
| Break-even save refused vs production not found | BR2 | At save. Today `breakEvenService.saveSettings` returns `null` for both; only "unreadable" is a refused save. "Not found" keeps today's behavior | C1 only for unreadable |
| No productions data at all | BR1 | Never a refusal | None |

## Responsive Behavior

Desktop first, no `sm:`, `md:` or `lg:` modifiers (Phase 1). The surface is the shipped `max-w-2xl mx-auto` card with wrapping buttons, so it fits the Actors tab panel and the full content area the same way, and stays usable at 200% browser zoom and 400% zoom with no clipping. The actor portal surface fills the content area as the shipped boundary does today when the portal dashboard fails.

## Accessibility Annotations

- **Focus order:** unchanged on the surface: heading and body (not focusable), **Download Productions Data**, **Try Again**; limited and screen modes: **Try Again** only. On the Actors tab, the Contacts tab bar comes before the surface.
- **Focus on appearance (new rule, one line):** when keyboard focus was inside the content the surface replaces (the Save control, an auto-saving field, the **Manage** button, an Actors filter, an actor profile modal), focus moves to the surface's first button: **Download Productions Data** for staff, **Try Again** in the limited surface. When focus was elsewhere (page just loaded, focus on an app sidebar link), focus stays where it is, exactly as shipped. Reason: the control the user just used is gone, and dropping focus to the page start would lose their place (WCAG 2.4.3). It is the result of their own press, so it is not a surprise context change. The shipped C5 case (focus to **Try Again** after a failed retry) is the same rule, since **Try Again** is the first and only button there.
- **Labels and accessible names:** unchanged; native buttons named by their visible text; the section labelled by its heading.
- **Announcements (live regions):**
  - Surface appearance: the shipped `role="alert"` reads the parent C1 heading and first body line.
  - Refused save: C1 is set in the shipped `role="status"` line on mount, using its clear then set step, so it is announced after the alert. The toast is not announced (no live region, as found on the parent); the status line covers it. The repeat of "couldn't be read" between heading and C1 is deliberate (copywriter, as with parent C4).
  - Once per refusal: the boundary sends C1 when it catches the refusal, so two refused attempts that land before the screen changes (a double click, two quick slider steps) still give one toast and one status line. A second refused save can't come from a screen that has already been replaced, so no re-announce step is needed beyond the shipped one.
  - **Manage** and render cases: alert only, status line empty.
- **Contrast notes:** no new colors. Status line C1 uses the shipped status style: parchment-dim on velvet 10.68 (dark), `#374151` on `#F3F4F6` 9.37 (light). Error toast 4.83 passes (parent measurement). Buttons and focus ring as shipped (parent spec measurements).
- **Target sizes:** shipped buttons, at least 44px tall, 12px apart.
- **Reduced motion:** nothing animated is added. The toast fade is unchanged.
- **Color:** no state carried by color alone; C1 states the refusal in words.

## Copy Slots

| C# | Where | Must communicate | Max length |
|---|---|---|---|
| C1 | `error` toast and the surface's status line after a refused save (Business Rules 2 and 3), every role | Supplied in copy.md, main text. The "Reload the page" variant is **not used**, because the surface always follows the refusal | As supplied (about 95 characters) |
| Parent C1, parent C3, parent C1a, parent C1b, parent C4 | The shipped surface | Reused as approved, word for word | As shipped |

No new copy is needed.

## Tradeoffs and Flags

⚠️ Assumption (confirms the copywriter's surface assumption): C1 shows in the error toast and in the status line of the surface that replaces the screen straight after, with the same words. The variant is not used.

⚠️ Assumption (confirms Business Rule 3): after a refused save the content is replaced by the surface and the typed change is not kept. Keeping the screen with the edit on view would need a way to mark it unsaved, which is new UI, and it would invite more refused edits.

⚠️ Assumption (confirms Business Rule 3): C1 shows once per refusal; the boundary, not each save, sends it, so duplicates collapse. No extra re-announce step.

⚠️ Assumption (confirms Business Rule 5): **Manage** shows the surface over the whole Financial page, with no toast and no C1. Nothing was being saved, and the heading answers the press. The Financial page's other tabs wait with it, as they do today when the tab fails on load.

⚠️ Assumption (confirms Business Rule 6, with one addition): the actor portal is replaced on load and on any portal sidebar choice while unreadable. Addition: on a re-render the actor didn't start (unread count update after an accept), the portal sidebar keeps the productions it last listed instead of re-reading. Without this, accepting an invitation would flip the sidebar to "No productions yet" or replace the Messages page mid-task.

⚠️ Assumption: while the portal is replaced, its **Sign out** and "Back to Banquo" buttons are not shown, as today when the portal dashboard fails. Admins previewing keep the app's "Exit to Banquo" banner. Accepted on the parent (its Business Rule 11).

⚠️ Assumption: the admin wizard preview of the actor portal (no Productions item) is unchanged.

⚠️ Assumption: the Actors roster and actor profile get the surface inside the Actors tab panel, not over the whole Contacts page. The Contacts tab is saved (`scenestave_contacts_tab`), so a whole-page replacement would reopen on Actors every time and lock staff out of every Contacts tab until the data is fixed. This matches the ticket's "in place of their content" and reuses the shipped boundary the way Financial does. The parent C1 line "This screen needs them, so it can't be shown" reads as the Actors tab; no new copy.

⚠️ Assumption: Board Dashboard and the Financial production budgets view show the surface on any render while unreadable, on purpose, instead of by accident as today. Neither has a refresh the user didn't start.

⚠️ Assumption: the actor calendar's production filter counts as a user action that re-reads, so it brings the surface. A refresh after an accept keeps the events last loaded (today's behavior).

⚠️ Assumption (technical approach, for the Tech Lead to confirm or replace with any approach that gives the same behavior): a refusal inside a click or change handler reaches the boundary by re-throwing into render (for example a state update whose updater throws a `ProductionsSaveRefusedError`), which React 18 boundaries catch. The boundary keeps the error kind from `getDerivedStateFromError(error)` to pick C1 and the toast. The focus rule can read whether focus was inside the boundary's content just before the surface commits (for example `getSnapshotBeforeUpdate` with a wrapper element). The actor portal can check readability in its navigate step and in its first render.

❓ Gap (scope, for product-manager, non-blocking): the Props, Set Design and Wardrobe department views save scene data through `productionsService.updateProduction` in click and blur handlers. While unreadable, the parent guard refuses those saves with a console error only, and some apply the change on screen first (for example PropsView edits `production.acts` before saving), so a change can look saved. They were not in the inventory, which counted direct reads of the key. The same hand-off applies with no new copy if they are folded in; otherwise a follow-up candidate.

❓ Gap (non-blocking): the Create New Production modal, while unreadable, shows its own "Failed to create production. Please try again." The failure is visible, but "try again" is untrue until the data is restored. Not in the inventory; follow-up candidate.

❓ Gap (non-blocking, existing debt): the actor portal's sidebar items are clickable `div`s, not reachable by keyboard. Not changed here; Accessibility & Polish candidate.

## Review gate

- [x] User's goal and next action are obvious: a refused save says so in words (C1) on the surface whose one primary action is the safe first step; a press on **Manage** always gets a visible answer.
- [x] Each notable decision traces to a Law of UX or a Banquo design principle (Screens and States table).
- [x] Accessibility floor met: no new colors, C1 announced through the shipped status line, focus moved only when the user's control is gone, 44px targets, no color-only meaning, reflow at zoom. Existing portal keyboard debt flagged, not widened.
- [x] Required states covered: default, error (refused save, Manage, render), success (recovered, download), permission limited (shipped limited surface); empty, loading and disabled not applicable, with reasons.
- [x] Reuses existing components only: the shipped surface and boundary, the shipped toast. One new use of the boundary (Actors tab panel), following the Financial precedent.
- [x] Smallest change: one pattern, no new screen, no new copy beyond the supplied C1. Scope growth flagged, not taken: department views and the Create New Production modal.
