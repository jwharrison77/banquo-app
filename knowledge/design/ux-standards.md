# UX Standards (shared by the Conductor, ux-ui, and qa)

Every UI decision, spec, prototype, and test plan follows this file. Product specific tokens and components live in `design-system.md`; this file is the rules for using them.

## Laws of UX (name the law behind each notable decision)

| Law | Apply it as |
|---|---|
| Jakob's Law | Use patterns people already know from other apps. Convention beats novelty. |
| Hick's Law | Fewer choices per screen. One primary action. Progressive disclosure for the rest. |
| Fitts's Law | Large, reachable targets. Related actions close together, destructive actions apart. |
| Miller's Law | Chunk information into small groups. Paginate or filter long lists. |
| Cognitive Load | Do not make users remember things across screens. Clear labels, sensible defaults. |
| Tesler's Law | The system absorbs complexity: smart defaults, auto fill, inferred values. |
| Law of Proximity / Similarity | Group related items visually; style same function items the same way. |
| Von Restorff Effect | Exactly one thing per view stands out: the primary action or the key status. |
| Doherty Threshold | Feedback within 400ms: skeletons, spinners, optimistic updates. |
| Goal Gradient / Zeigarnik | Show progress in multi step flows; show what is left to finish. |
| Peak End Rule | Make the finish clear and satisfying: success state, next step. |
| Aesthetic Usability Effect | Consistent spacing, alignment, and type build trust. |

## Accessibility floor: WCAG 2.2 AA, organized by POUR

**Perceivable**
- Text contrast at least 4.5:1; large text and UI components at least 3:1
- Never color alone for meaning; pair with icon, text, or pattern
- Meaningful images have alt text; decorative images are hidden from assistive tech
- Layout reflows at 400% zoom and 200% text size without clipping

**Operable**
- Everything works by keyboard; focus is visible, logical, never trapped or hidden behind sticky UI
- Targets at least 24 by 24 CSS px (use the larger minimum in `design-system.md` if set), with spacing
- No hover only or drag only interactions without an alternative
- Respect `prefers-reduced-motion`; no motion only cues

**Understandable**
- Plain, consistent labels; every input has a visible label
- Errors appear next to the field, say what is wrong and how to fix it, and are announced
- No surprise context changes on focus or input

**Robust**
- Semantic HTML first; ARIA only where native elements fall short
- Custom controls expose role, state, and value
- Loading, saved, and error states are announced through live regions

## Required states for any screen

Default, empty, loading, error, success, disabled, and permission limited. Empty states say what this is, why it is empty, and what to do next. Destructive actions get stronger treatment and consequence text; do not add a confirm dialog to every low risk action.

## Review gate (run before calling any UI work done)

- [ ] User's goal and next action are obvious
- [ ] Each notable decision traces to a Law of UX
- [ ] Accessibility floor above is met
- [ ] All required states exist
- [ ] Reuses existing components from `design-system.md`; nothing invented without a reason
- [ ] Smallest change that solves the ticket; scope growth flagged back to product-manager

If a request would break one of these, flag the tradeoff and propose the accessible alternative instead of building it as asked.

## Banquo additions

Carried over from the archived `SCENESTAVE_UX_DESIGN_STANDARDS.md` (sections 1, 3 and 4). Anything already covered above is not repeated. Colors, type and target sizes come from `design-system.md`, which overrides any older number.

### The 12 Laws of UX, with Banquo examples

Each law's general rule is in the table above. These are the Banquo specifics, with the question to ask before shipping.

**1. Fitts's Law.** Primary actions (Save, Add, Import, Check In) are the largest interactive element in their zone. Put actions next to the data they act on, not in a remote toolbar. Keep Delete, Remove and Reset visually apart from primary actions. Row actions in tables get generous padding (`p-2` minimum). Ask: could a stage manager hit every button on this screen quickly, under pressure, in low light?

**2. Hick's Law.** No navigation group over 7 items. No more than 5 to 7 visible form fields before a section break. Dropdowns with more than 7 options get a search input. Toolbars hold at most 5 primary actions; the rest go in an overflow menu. CSV field mapping uses smart defaults and auto-detection, never manual mapping of every field. Ask: count every choice visible at once. Over 7? Break it up.

**3. Miller's Law.** Tables with more than 8 columns get column visibility toggles. Scene Builder fields are grouped (Identity, Action, Atmosphere, Technical), never one flat list. Long lists (props, donors, volunteers) paginate or virtualize past 50 rows. Financial dashboards group metrics into named cards, never a wall of numbers. Ask: can someone scan this and know what they're looking at?

**4. Jakob's Law.** Save is the primary button, Cancel is secondary. Clicking a table row opens detail or edit, as in Airtable or Google Sheets. The active sidebar item is highlighted. Modals close on Escape and backdrop click, with a close button top right. Deleting data asks for confirmation that names what will be removed. Ask: would someone coming from Google Sheets, Airtable or Notion be surprised by anything here?

**5. Aesthetic Usability Effect.** The register is a professional theatre office, not generic SaaS. Avoid default component library looks, heavy rounding and heavy shadows on dense data views, and inconsistent weights across similar elements. Prefer deliberate weight contrast (bold labels, regular values), depth through background tints and 1px borders, and theatre vocabulary (scene, act, cue, run sheet). Ask: would a board member presenting this to donors feel proud of it?

**6. Von Restorff Effect.** Status meaning: success for complete, confirmed or on budget; warning for pending or needs attention; danger for overdue, error, over budget or destructive; info for in progress; neutral for inactive or archived. Each comes with an icon or label (see `design-system.md`). Only one element per view uses the primary action color at full strength. Budget variance warnings use a warning border plus an icon, never a subtle cell tint. Pending items (volunteer applications, unacknowledged donations) surface as badged counts. Ask: squint at the screen. Does the right thing draw the eye first?

**7. Serial Position Effect.** Most-used navigation first, settings last. Production cards sort by most recently active (`updatedAt` descending). Scene Builder puts operational identity first (prop name, character, scene number), metadata later. Table columns: name first, status near the front, dates and IDs last or hidden. Required fields first, optional ones last or collapsed. Ask: does the order match how a theatre person thinks about this?

**8. Tesler's Law.** CSV imports auto-detect column matches. Budget variance is calculated, never typed. Scene Builder data reaches every department tool without re-entry. Error messages say exactly what to fix. Sensible defaults are prefilled (Status "Needed", Quantity 1). localStorage reads never crash the screen; if data can't be read, say so (see Principle 5). Ask: is the user doing work the system could do?

**9. Doherty Threshold.** Clicks show a loading or disabled state. Saves show a short confirmation toast, even though localStorage writes are instant. CSV imports show progress with a row count. Anything over 400ms (large renders, CSV parsing) gets a skeleton or progress bar, never a blank screen. Ask: after every interaction, is it obvious something happened?

**10. Peak End Rule.** Design the high-stakes moments: a finished CSV import shows a summary with counts ("47 props imported across 3 scenes"); a logged donation confirms donor and amount and offers the next action; publishing scenes shows which departments got the update; checking in a volunteer confirms at once; a casting decision confirms character and actor. Endings matter too: after save, show what was saved and what's next; after delete, confirm what was removed; after import, offer to review what came in. Ask: what is the most significant moment in this workflow, and does the UI match it?

**11. Progressive Disclosure.** Scene Builder shows core fields; technical and cue fields sit under "Technical Details". Set pieces show design fields; build fields sit under "Build Details". Props rows show name, status and character; dimensions, vendor and notes expand. Donor cards show name, total and segment; full history is behind "View History". Budget panels show total and variance; line items expand. Never more than 8 fields in a flat form, never more than 8 table columns shown by default. Ask: is everything here needed right now?

**12. Zeigarnik Effect.** Dashboard cards show actionable pending counts ("3 pending volunteer applications"). Scenes with missing fields get a quiet completion indicator, not an error. Productions with uncast roles show an "X roles uncast" badge. Props missing cost show an "X props missing cost" banner in the budget panel. Pending volunteer applications look different from processed ones. An import with incomplete field mapping can't be finished, and the screen says what's missing. Ask: is anything unfinished here that the user might miss?

### Banquo design principles

1. **Department data lives in one place and surfaces everywhere.** Scene Builder is the single source of truth. Lighting, Sound, Wardrobe, Props, Set and Stage Manager read and write scene-level data, never parallel structures. A change in Scene Builder shows up in every department. See `knowledge/banquo/data-contract.md`.
2. **Design for the worst moment, not the best.** A stage manager backstage in the dark during a run. A props master checking items as actors sprint on. A board member presenting live to donors. If it doesn't work under pressure, it doesn't work.
3. **Complexity belongs to the system, not the user.** CSV mapping, act and scene hierarchies, budget variance and donor segments are absorbed through defaults, detection and automation. A form with 14 unlabeled fields means the system has failed.
4. **Every rendered string has a fallback.** "Scene undefined" and a wrong "Active Productions: 0" come from rendering properties without null guards. Use patterns like `value?.title ?? value?.name ?? \`Item ${index + 1}\``. Counts are calculated live from data, never cached in a separate field.
5. **Errors are visible, recoverable and never silent.** A blank white screen destroys trust. React Error Boundaries wrap every major section and render a recovery surface: what went wrong in plain language, a "Try Again" button, and a way back to the dashboard.

### Banquo pre-ship checklist

Run with the review gate above.

UX laws:

- [ ] Every target meets the sizes in `design-system.md` (24 by 24px minimum, 44 by 44px for primary actions)
- [ ] No decision point shows more than 7 choices at once
- [ ] Information is chunked; no flat list of more than 7 items
- [ ] Interactions match spreadsheet and theatre-tool conventions
- [ ] The screen looks like a theatre office, not generic SaaS
- [ ] Status is differentiated with color plus icon or label
- [ ] Most important items come first in lists and navigation
- [ ] The user isn't doing work the system could do
- [ ] Every action shows feedback within 400ms
- [ ] Imports, saves and completions have clear confirmation with counts
- [ ] Detail is revealed progressively
- [ ] Incomplete or pending items are surfaced

Design system:

- [ ] Colors and type come from `design-system.md`; no more than 3 text sizes per screen
- [ ] Buttons have hover, focus and disabled states
- [ ] Every input has a visible label, not just a placeholder
- [ ] Every empty state has an icon, a headline, a line of text and an action
- [ ] Tables with more than 10 rows have sticky headers
- [ ] Modals close on Escape and have a visible close button

Data safety:

- [ ] Every localStorage read and write is in try/catch
- [ ] Every rendered string has a null fallback
- [ ] Deleting data asks for confirmation that states exactly what will be removed
- [ ] An Error Boundary wraps any component that reads localStorage or complex state
