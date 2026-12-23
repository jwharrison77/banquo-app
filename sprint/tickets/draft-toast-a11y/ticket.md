Requirements current as of 2026-12-23. Reflects all decisions through 2026-12-11.

# Toast messages signal type by colour alone and are not announced

**Type:** Bug
**Lane:** 🚨 pending (proposed: Accessibility & Polish, see D1)
**Severity:** Medium (⚠️ Assumption: every save, error and warning message in the app goes through this toast, and screen reader users miss all of them)

## Summary

The small pop-up messages in the top right corner ("toasts") are how Banquo says something saved, failed or needs attention. About 60 places use them. Checked on main 2026-12-23: the toast that actually runs is the simple one in `index.html` (the fuller toast component is switched off), and it has these problems:

- Success, error, warning and info differ only by background colour. No icon or label.
- Screen readers don't announce them.
- Every toast disappears after 3 seconds, errors included, and there's no way to dismiss or pause one.
- White text on the success green is 3.30:1 and on the warning amber 3.18:1, below the 4.5:1 minimum.

Related problems logged here by Jeremy (D6 on "Budget cost totals empty when scenes live under acts", 2026-12-11):

- Other budget messages still start with an emoji in their text (for example "✅ Budget saved", "⚡ Budget split evenly").
- The 🔄 emoji is read out as part of the Sync Costs button's name.

Who it affects: everyone, most of all screen reader users, people who can't tell red from green, and slower readers.

## Steps to Reproduce

1. Open Banquo and sign in as Admin.
2. Open a production's Production Budget and click Sync Costs. Watch the message in the top right.
3. Turn on a screen reader (on a Mac: VoiceOver, Cmd+F5) and click Sync Costs again.
4. Make an error happen (for example a refused save, see the QA plan of "Budget cost totals empty when scenes live under acts") and time how long the error stays.
5. With the screen reader on, move to the Sync Costs button and listen to its name.

## Expected Behavior

- Each toast shows its type as a word or icon, not just a colour.
- Success, info and warning toasts are announced politely; error toasts are announced right away.
- Error toasts stay until dismissed. Other toasts stay long enough to read and pause while hovered or focused.
- Every toast has a dismiss button that works by keyboard.
- All toast text meets 4.5:1 contrast.
- Button names are read without emoji.

## Actual Behavior

- Type is shown by colour only.
- Nothing is announced.
- Every toast disappears after 3 seconds, with no dismiss button.
- Success and warning text fail contrast (3.30:1 and 3.18:1).
- The Sync Costs button's name includes the 🔄 emoji, so a screen reader reads the emoji out before "Sync Costs".

## Acceptance Criteria

- [ ] Success, error, warning and info toasts each show a visible icon and a text label (copy C1) as well as colour.
- [ ] A screen reader announces success, info and warning toasts without interrupting, and error toasts right away.
- [ ] Error toasts stay until the user dismisses them (decided by Jeremy, 2026-12-11).
- [ ] Non-error toasts stay at least long enough to read (⚠️ Assumption: about 6 seconds, longer for long messages) and don't disappear while hovered or focused.
- [ ] Every toast has a dismiss button (copy C2 for its name) that works with Tab, Enter and Space, with a visible focus ring. Escape dismisses the newest toast.
- [ ] Opening a toast never moves keyboard focus.
- [ ] Every toast's text meets 4.5:1 against its background in both themes, and its colours come from `design-system.md`.
- [ ] Several toasts at once stack and stay readable; none covers another.
- [ ] Budget messages no longer start with an emoji (the type icon replaces it).
- [ ] The Sync Costs button's name is read as "Sync Costs".
- [ ] With reduced motion on, toasts appear and leave without animation.

## Impact Checks
- **Notifications and communications:** In-app messages change look and timing everywhere they're used. No outside messages.
- **Permissions:** No impact identified.
- **Data and reporting:** No impact identified. Display only.
- **Integrations:** No impact identified.

## Edge Cases and Notes

- ⚠️ Assumption: emoji at the start of messages outside the budget screens (about 26 messages in all start with one) stay for now; only budget messages change, as logged in D6. Say so if you want them all.
- ⚠️ Assumption: Save & Close with valid data shows "Budget saved" twice for one save (Production Budget's own message plus the Productions page's). It comes into this ticket, because with announcements on a screen reader would say it twice. Checked on main 2026-12-23: still happens.
- ⚠️ Assumption: the switched-off toast component in `src/components/ToastNotification.jsx` stays off; the fix goes where the running toast lives.
- "May not be small" signal: the change is in one place, but it changes every message in the app, so the retest covers many screens.

## Open Items

🚨 DECISION REQUIRED (D1)
Question: Confirm the lane.
Option A: Accessibility & Polish. Brings an existing message up to WCAG 2.2 AA without changing what it says.
Option B: Bug.
Recommendation: Option A. It's the lane for exactly this, and the current focus says to pay down accessibility debt.
Needs input from: Product Owner and Stakeholder
Blocks: Gate

## Revision Log
2026-12-23 | All | Ticket written from source note and D5, D6 and the error toast decision; checked against main (all still true) | Jeremy asked for the write-up
