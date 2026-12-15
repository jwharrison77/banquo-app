Requirements current as of 2026-12-15. Reflects all decisions through 2026-12-15.

# Keyboard focus jumps to the top of the page after choosing a sidebar link

**Type:** Bug
**Lane:** Accessibility & Polish (D6 on "App goes to a black screen when saved productions can't be read", decided by Jeremy 2026-12-15)
**Severity:** Medium

## Summary

When someone uses the keyboard to move through the sidebar and presses Enter on a link, the new page opens but keyboard focus is thrown back to the start of the page. To reach the next sidebar link they have to Tab through everything again from the top. It affects every role that has the sidebar, with healthy data and damaged data alike. Mouse users don't notice it. It fails WCAG 2.2 AA 2.4.3 Focus Order (focus is lost after an action the user took).

## Steps to Reproduce

1. Open Banquo as Admin.
2. Click in the address bar, then press Tab until the focus outline is on **Contacts** in the sidebar.
3. Press Enter.
4. Press Tab once.

## Expected Behavior

The Contacts page opens and the focus outline stays on **Contacts**. One more Tab moves to **Messages**, the next sidebar link.

## Actual Behavior

The Contacts page opens but the focus outline disappears. The next Tab starts again from the top of the page.

## Cause

The sidebar links are built by a small component (`NavLink`) that is defined inside the main `App` function. React treats a component defined that way as brand new every time `App` redraws, and `App` redraws on every page change. So every sidebar link is thrown away and rebuilt, including the one that had focus, and the browser drops focus back to the page.

## Acceptance Criteria

- [ ] After Enter on any sidebar link (expanded or collapsed sidebar, including **Settings** at the bottom), the page changes and focus stays on that link.
- [ ] The next Tab goes to the next item in the sidebar, not the top of the page.
- [ ] Mouse clicks on sidebar links work exactly as before, and the highlighted link still moves to the current page.
- [ ] Row A2 of "App goes to a black screen when saved productions can't be read" now passes: with damaged productions data, Enter on **Productions** shows the recovery message and focus stays on the **Productions** link.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified. Which links each role sees is unchanged.
- **Data and reporting:** No impact identified. No stored data is read or written differently.
- **Integrations:** No impact identified.

## Regression Note

Not a recent break. The pattern has been in `src/app/App.jsx` since the sidebar was built.

## Edge Cases and Notes

- The sidebar links use the browser's own focus outline, not the gold ring from the design system. That is unchanged here and could be its own Accessibility & Polish candidate.
- ⚠️ Assumption: focus should stay on the pressed link rather than move to the new page's content. This matches what the recovery message ticket already specified (no surprise focus moves on sidebar navigation) and what screen reader users expect from a nav list.

## Open Items

None.

## Revision Log
2026-12-15 | All | Ticket written from QA row A2 and decision D6 | Decided by Jeremy
