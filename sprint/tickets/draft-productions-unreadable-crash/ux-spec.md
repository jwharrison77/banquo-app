# UX Spec: App goes to a black screen when saved productions can't be read

**Spec for ticket version:** 2026-12-14
**Artifact type:** Interactive

## Scope

One new UI surface, the **recovery surface**, used in three places, plus the download it triggers.

1. **App-wide recovery boundary** around the routed screen content inside the app's `<main>` (the `<Switch>` in `src/app/App.jsx`). The app sidebar, the admin preview banner and the notification bell sit outside it and keep working (Business Rules 2 and 3).
2. **Messages** (`#/messages`). The app's own productions read feeds this screen (`App.jsx`, the `productions` prop on `MessagesView`). While that read is unreadable, App shows the recovery surface in C1 mode in place of Messages, without waiting for a crash (Business Rule 5).
3. **Financial dashboard's existing boundary** (`FinancialDashboardErrorBoundary` in `src/components/FinancialDashboard.jsx`). It renders the same recovery surface instead of its own markup (see Tradeoffs).

What the surface shows:

- **C1 mode** when the productions data is unreadable at the moment the surface decides what to show (Business Rule 4).
- **C2 mode** for any other display failure (Business Rule 3).

Not touched: the sidebar and its links, every screen's normal look, Settings > Data Management (restore and reset stay as today), the toast implementation (`window.showToast` inline fallback in `index.html`), the roughly 40 direct reads (follow-up ticket, D2), and the actor portal's safe productions list (Business Rule 5 assumption).

Grounding from code reading on 2026-12-14:

- The black screen comes from `App.jsx` line 902: `JSON.parse(localStorage.getItem('showsuite_productions') || '[]')` is written as a prop inside the `/messages` route, so it runs on every App render whatever page is open. A boundary inside `<main>` can't catch it, so that read itself must stop throwing (ticket scope).
- Screens such as the main dashboard, Productions, Calendar, department dashboard and donor portal read productions in `useEffect`, so with the App read fixed they throw inside the boundary and get C1.
- Settings is drawn at the bottom of the app sidebar for **every role that has the app sidebar**. Only the `actor` role has no app sidebar (`userRole !== 'actor'` hides it); the actor portal draws its own sidebar inside the content area.
- The donor portal is a route, not a role. Signing in as a donor does not change `showsuite_user_role`, so the donor portal shows inside the app shell with the stored role's sidebar (admin by default).

## User Flow

1. User opens any page while the productions data is unreadable → the app shell loads with the sidebar. Screens that don't need productions (Contacts, Settings) show as normal. Screens that need productions show the recovery surface in C1 mode in place of their content. Screen readers hear the C1 heading and first body line.
2. User presses **Download Productions Data** → the browser receives `banquo-productions-unreadable-YYYY-MM-DD-HHMM.txt` holding the stored text exactly → C1a appears as a success toast and in the surface's status line. Nothing is written.
   - If the text can't be fetched or the file can't be made → C1b as an error toast and in the status line. Nothing is written.
3. User presses **Try Again** → the app reads the productions data again.
   - Still unreadable → C1 stays, the status line shows C4. Nothing is written.
   - Readable → the screen renders as normal, no leftover message, focus moves to the main content area (Business Rule 9).
4. User follows the restore pointer → opens **Settings** from the sidebar → Data Management → **Restore from Backup** (unchanged flow, existing confirmation) → reloads or presses Try Again on any screen → screens show as normal.
5. User clicks another sidebar link at any point → the boundary resets for the new page, which shows as normal or shows the surface again on its own merits.

Generic failure (C2): a screen fails to display for another reason → C2 in place of that screen → **Try Again** re-renders it. If it fails again, C2 stays and the status line shows C5. The sidebar works throughout.

## Screens and States

The surface is the same component in every place. "Screen" below means the routed content area.

| Screen | State | What the user sees | What they can do | Law of UX |
|---|---|---|---|---|
| Any screen that needs productions (dashboard, Productions, production detail, Calendar, Messages, Financial, department dashboard, donor portal, actor portal) | Default with healthy data | The screen exactly as today. No surface | Everything as today | Jakob's Law (nothing changes for healthy data) |
| Same | Error: productions unreadable (C1) | Recovery surface, C1 mode: decorative icon, heading, body paragraphs, **Download Productions Data** (primary), **Try Again** (secondary), empty status line. Sidebar visible beside it | Download, Try Again, use the sidebar | Von Restorff Effect (one primary action, the download, because it is the safe first step); Hick's Law (two buttons); Peak End Rule (body opens with "nothing was changed") |
| Productions page | Error: productions unreadable (C1) | C1 replaces the whole page content, including the list and **New Production** | Same as above; no way to create a production (Business Rule 5) | Tesler's Law (the system blocks the action that would overwrite data, the user doesn't have to know) |
| Dashboard | Error: productions unreadable (C1) | C1 replaces the whole dashboard. No productions count, no "Active Productions: 0" | Same as above | Design principle 4 (no false counts) |
| Any screen | Success: download handed to the browser | C1 unchanged; status line under the buttons shows C1a; success toast shows C1a | Keep going: Try Again, sidebar, Settings | Peak End Rule (the user knows the copy exists before restoring or resetting); Doherty Threshold (feedback at once) |
| Any screen | Error: download failed | C1 unchanged; status line shows C1b; error toast shows C1b | Try Again, sidebar | Design principle 5 (errors never silent) |
| Any screen | Try Again, still unreadable | C1 unchanged; status line shows C4 (replaces any earlier status text) | Download, sidebar | Doherty Threshold (a press that changes nothing on screen still gets a visible answer) |
| Any screen | Success: Try Again, now readable | The screen renders as normal. Surface and status line gone | Everything as today | Peak End Rule; Zeigarnik Effect (no leftover warning once fixed) |
| Contacts, Settings | Productions unreadable | Normal content (they don't need productions) | Everything as today, including Restore from Backup and Reset All Data | Jakob's Law |
| Any screen | Error: other display failure (C2) | Recovery surface, C2 mode: icon, heading, body, one **Try Again** button (primary), empty status line. No error text, name or stack | Try Again, sidebar | Hick's Law (one action); Design principle 5 |
| Any screen | C2, Try Again fails again | C2 unchanged; status line shows C5 | Try Again, sidebar | Doherty Threshold |
| Actor portal (role `actor`, no app sidebar) | C1 or C2 | Surface replaces the whole portal, including the portal's own sidebar. No-sidebar variants of C1 and C2. For an admin previewing the portal, the "Exit to Banquo" banner stays above it | Download (unless D4 is B), Try Again; admins also have Exit to Banquo | Business Rule 11 (accepted rare case) |
| Actor portal and donor portal | Permission limited, only if D4 is answered B | C1 without the download paragraph and without **Download Productions Data**; C3 in their place. **Try Again** becomes the primary button (only action) | Try Again, sidebar where shown | Hick's Law; see D4 variants below |
| Any | Empty | Not applicable. No saved productions data at all is not a failure (Business Rule 1 assumption); first-run behavior as today | | |
| Any | Loading | Not applicable. The read and the download are synchronous; no spinner or skeleton | | Doherty Threshold met without a loader |
| Any | Disabled | No control on the surface is ever disabled | | |

### Surface layout (both modes)

Reuses the shape of the existing Financial boundary (centered card in the content area), with theme tokens instead of hard-coded greys.

- Card: `max-w-2xl mx-auto mt-16 p-8 rounded-lg`, background `var(--color-bg-elevated)`, 1px border `var(--color-border)`. Text left aligned for the multi-paragraph C1 body.
- Icon: one decorative icon above the heading, hidden from assistive tech. Meaning is carried by the heading text, not the icon or any color.
- Heading: `h2`, `text-xl font-bold`, color `var(--color-text-primary)`.
- Body: `text-base` (16px, line height 1.5), color `var(--color-text-secondary)`. Never `var(--color-text-muted)` (fails on light elevated). Paragraphs spaced `mt-3`.
- Buttons row: `mt-6 flex flex-wrap gap-3`. Existing `btn-primary` and `btn-secondary` classes, `px-5 rounded-lg text-sm font-medium`, `min-h-[44px]` on both.
  - C1: **Download Productions Data** (`btn-primary`) first, then **Try Again** (`btn-secondary`).
  - C2, and C1 under D4 variant B: **Try Again** alone, `btn-primary`.
- Status line: one `p` under the buttons, `mt-4 text-sm`, color `var(--color-text-secondary)`. Empty until a button is pressed; holds the latest result only.
- Three text sizes on the surface: 20px heading, 16px body, 14px buttons and status.

### Download behavior (Business Rule 10)

- Read the raw stored string for `showsuite_productions` inside try/catch. No parsing, no trimming, no re-encoding.
- If the read throws or returns `null` (the key vanished after the surface was drawn): C1b, nothing else.
- Otherwise make a `text/plain` Blob, an object URL and a temporary link with the `download` attribute set to `banquo-productions-unreadable-YYYY-MM-DD-HHMM.txt` (local date, 24-hour local time, zero padded), click it, remove the link and revoke the URL. Any throw in these steps: C1b.
- After the click succeeds: C1a. Each press downloads again; a later press in a new minute gets a new name.
- Writes nothing to localStorage at any point.

### Try Again behavior

- C1 mode: re-run the safe productions read. Unreadable: stay on C1 and set the status line to C4, without re-rendering the failed screen (so it can't throw again or attempt a save). Readable: clear the surface and render the screen. For Messages (App's own read), the press must make App read again and re-render.
- C2 mode: reset the boundary and re-render the screen. If it throws again, the boundary shows C2 with C5 in the status line. The boundary keeps a count of presses so it knows the second failure followed a Try Again.
- If a Try Again in C2 mode fails while the productions data has become unreadable, show C1 (cause known wins), with an empty status line.

### Boundary reset

The app boundary resets when the route path changes (for example keyed on `location.pathname`), so a sidebar link always gets a fresh attempt at the new page. Clicking the link of the page already showing does not reset it; Try Again does.

### D4 variants (open, Product Owner)

The build follows whichever answer lands. Both are small.

- **Option A (every role):** every surface in C1 mode shows the full C1 text and **Download Productions Data**.
- **Option B (only roles that can open Settings):** in code terms, everyone except the actor portal and the donor portal, because Settings is in every app sidebar and donors are not a role. The surface uses the limited variant when either is true:
  - the user's role is `actor` (app sidebar hidden), or
  - the current route is `/actor-portal` or `/donor-portal`.

  Limited variant: drop the C1 download paragraph ("Download a copy ... Settings, Data Management.") and the **Download Productions Data** button; show C3 in place of that paragraph; **Try Again** becomes the only, primary button. The sidebar paragraph still follows the sidebar rule (dropped when the role is `actor`).
  - Fact for D4: under B, a donor on the donor portal still sees the stored role's app sidebar (admin by default, with Productions and Settings), so the full C1 and the download are one click away. Option B keeps the download off the portal pages but does not keep it from someone using a donor login on a staff browser. That exposure exists today for all productions data and is not changed by this ticket.

## Responsive Behavior

Desktop first; no `sm:`, `md:` or `lg:` modifiers. The card is `max-w-2xl` and fills narrower content areas. The buttons row wraps (`flex-wrap`), so at 200% browser zoom and 400% zoom the buttons stack and no text clips. Text uses relative sizes, so 200% text size reflows inside the card. The content area scrolls as today (`main` is `overflow-y-auto`).

## Accessibility Annotations

- **Focus order:** heading and body (not focusable), **Download Productions Data**, **Try Again**. In C2 and the D4 B variant, **Try Again** only. Nothing on the surface traps focus. The sidebar comes before the surface in tab order, as today.
- **Focus on appearance:** focus is not moved when the surface first appears (page load or sidebar navigation), so a keyboard user's place in the sidebar is kept (no surprise context change). The alert below announces it instead.
- **Focus after Try Again:** still failing, focus stays on **Try Again** (it is still there). Now readable, the button disappears, so focus moves to the app's `<main>` (given `tabindex="-1"`, no visible outline needed on a non-interactive container) so keyboard users aren't sent back to the top of the page.
- **Focus after Download:** stays on **Download Productions Data**.
- **Labels and accessible names:** buttons are native `<button type="button">` with visible text as the accessible name (C1 and C2 button labels). No `aria-label` override. The surface is a `section` with `aria-labelledby` pointing at its heading. The icon has `aria-hidden="true"`.
- **Announcements (live regions):**
  - Surface appearance: a wrapper with `role="alert"` around the heading and the first body paragraph only, so screen readers hear exactly the heading and first body line (ticket acceptance criteria), not the buttons or the rest of the body.
  - Status line: `role="status"` (polite), present and empty from first render so later text is announced. It carries C1a, C1b, C4 and C5. To re-announce the same text on a repeat press, clear it and set it again on the next frame.
  - Toasts: C1a and C1b are still sent to `window.showToast` as the ticket requires (`'success'` and `'error'`). The toast is not announced today; the status line covers the announcement, so no toast change is needed here.
- **Contrast notes** (WCAG 2.x formula, `design-system.md` script):
  - Dark: heading parchment on velvet 15.58; body parchment-dim on velvet 10.68; status line same as body.
  - Light: heading `#111827` on `#F3F4F6` 16.12; body `#374151` on `#F3F4F6` 9.37.
  - Primary button: white on `--btn-primary-bg` `#7C3AED` 5.70 (hover `#6D28D9` 7.10); button fill against velvet 3.18, so the control edge passes 3:1.
  - Secondary button: white on `#374151` 10.31; its border `#6B7280` against velvet 3.75, passes 3:1.
  - Card border `#374151` on ink 1.76 to 1.95: decorative container edge, not a control, so 3:1 does not apply.
  - Focus ring: ghost-glow `#f5d97c` on velvet 13.03 (dark); crimson `#7a1f24` on `#F3F4F6` 9.31 (light).
  - Toast colors are unchanged: error 4.83 passes; success 3.30 fails for 14px text. Every toast message also appears in the status line at full contrast, so no information depends on the success toast.
- **Focus ring:** neither button class sets a focus style today. Add a 2px outline with 2px offset on the surface's buttons: ghost-glow on dark, crimson under `[data-theme="light"]` (design-system rule 4).
- **Target sizes:** both buttons at least 44px tall and well over 44px wide (primary action size per `design-system.md`), 12px apart.
- **Reduced motion:** the surface adds no animation. The existing toast opacity fade is a simple fade, which reduced motion allows.
- **Color:** no state is shown by color alone. Status line text says what happened in words.

## Copy Slots

| C# | Where | Must communicate | Max length |
|---|---|---|---|
| C1 | Recovery surface, C1 mode | Supplied (copy.md). Heading, three body paragraphs, two buttons; no-sidebar variant drops the last paragraph | As supplied |
| C1a | Success toast and status line after download | Supplied | As supplied |
| C1b | Error toast and status line when download fails | Supplied | As supplied |
| C2 | Recovery surface, C2 mode | Supplied. Heading, body, one button; no-sidebar variant | As supplied |
| C3 | Recovery surface, C1 mode, limited variant (only if D4 is B), in place of the download paragraph | The productions data needs someone who manages Banquo for the theatre to restore it; who to tell. No mention of downloading or Settings. Must read correctly for actors and donors | One or two short sentences |
| C4 | Status line after **Try Again** in C1 mode when the data still can't be read | Checked again, the productions still can't be read, nothing was changed. No promise that another press helps | One line |
| C5 | Status line after **Try Again** in C2 mode when the screen fails again | The screen still couldn't be shown; the sidebar still works (main) or just the fact (no-sidebar variant) | One line |

## Tradeoffs and Flags

⚠️ Assumption (confirms copywriter): the actor portal surface uses the no-sidebar variants. For role `actor`, App hides its sidebar and the portal draws its own sidebar inside the content area, which the boundary replaces. The variant is chosen by `userRole === 'actor'`. An admin who opens `#/actor-portal` with an admin role still has the app sidebar, so the main text is used. A previewing admin with role `actor` keeps the "Exit to Banquo" banner, which sits outside the boundary.

⚠️ Assumption (confirms copywriter): when the stored text can't be fetched (storage blocked), **Download Productions Data** still shows and C1b explains the failure. Hiding it would need a new C1 body variant for a rare case. Note for QA: fully blocked storage likely still blanks the app through other start-up reads (role, contacts) that this ticket leaves alone (Edge Cases), so trigger C1b another way, for example by making `URL.createObjectURL` throw from the console.

⚠️ Assumption: C1a and C1b also show in a status line on the surface, not only in the toast. Accessibility exception: the live toast has no live region (ticket acceptance criteria require announcement) and the success toast is 3.30:1. Same words, no new copy, no change to the toast itself.

⚠️ Assumption: **Try Again** gets a status line result (C4, C5) when nothing changes on screen. Without it the press looks broken (Doherty Threshold). Two new copy slots, no new component.

⚠️ Assumption: the Financial dashboard's existing boundary renders the shared recovery surface (C1 or C2 by cause) instead of its own markup. Otherwise it would catch productions failures on the Financial page first and show its raw error text and violet "Try Again", breaking Business Rules 3 and 4 and the Financial acceptance check. This drops its "Go to Dashboard" button (the sidebar does that) and its "Your data is unchanged" line (matches the C2 copy assumption). Smaller fallback if the Product Owner prefers: it re-throws only while productions are unreadable and keeps its own look otherwise.

⚠️ Assumption: the restore pointer stays plain text, not a link. Settings opens on its Overview tab and has no route for Data Management, so a link would need a Settings change. Users reach it through the sidebar's Settings link.

⚠️ Assumption: screens that read productions in `useEffect` paint their first frame (for example an empty list) before the read throws and the surface replaces them. That frame is not perceivable and is not announced; no extra guard is specced.

⚠️ Assumption: a screen that reads productions only inside a sub-view (for example Settings > User Management's add-user form) can still throw there; the boundary then replaces the whole Settings page with C1. Try Again remounts Settings on its Overview tab, from where Data Management is reachable. Accepted for this ticket; the read itself belongs to the follow-up.

⚠️ Assumption: buttons use the existing `btn-primary` and `btn-secondary` classes, so the primary fill is today's violet (or the organization's button theme), not brand crimson. Moving those classes to brand tokens is design-system follow-up 1.

❓ Gap: under D4 option B, the donor portal shows inside the staff app shell with the stored role's sidebar, so B hides the download on the portal page only. Recorded under D4 variants for the Product Owner. Non-blocking for the spec.

❓ Gap: the restore pointer depends on "Data Management full backup calls an undefined productions method" (already in the ticket's Dependencies). Non-blocking.

## Review gate

- [x] User's goal and next action are obvious: one primary action (download), then Try Again, restore pointer and sidebar.
- [x] Each notable decision traces to a Law of UX (table above).
- [x] Accessibility floor met: contrast measured, alert and status regions, keyboard order, visible focus ring added, 44px targets, no color-only meaning, reflow at zoom. Toast gaps covered by the status line, not by changing the toast.
- [x] Required states covered: default, error (C1, C2, C1b), success (C1a, recovered), permission limited (D4 B); empty, loading and disabled not applicable and stated why.
- [x] Reuses existing components: the Financial boundary's card shape, `btn-primary`, `btn-secondary`, theme tokens, `window.showToast`. One shared surface component, no new pattern.
- [x] Smallest change: one surface in three places, no new screen, no routing changes. Growth flagged: C3 (only on D4 B), C4 and C5 copy slots, and the Financial boundary swap.
