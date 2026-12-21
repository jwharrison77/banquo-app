# Copy: Screens that read saved productions on their own don't handle unreadable data

Only C1 is written. C2, C3 and C4 were dropped with D2 (option A, safety only, decided 2026-12-15). Parent copy (parent C1 to parent C5) is reused as approved and not rewritten here.

Snippets checked for C1: "Error, save failed" (not reused: it blames full browser storage and ends in "try again", and neither is true here) and "Save failed, input kept" (not reused: the input is not kept under the Business Rule 3 assumption, and it also ends in "Try again"). C1 follows the parent's approved pattern instead: the "Couldn't ..." opening of parent C1 and C1b, the glossary verb "couldn't read" for the productions, and the closing fact "Nothing was changed." word for word from parent C1b and parent C4.

## C1: Change not saved, productions can't be read
- **Where:** Shown when a save is refused because the saved productions can't be read (Business Rules 2 and 3): a Scene Builder edit, adding or removing a production image, royalty settings and break-even settings in the Production Budget, and saving a production on the Productions page. Same text for every role. ⚠️ Assumption on the surface, for ux-ui to confirm: an `error` toast through `window.showToast`, plus the same words in the recovery surface's status line (parent C1 mode, full or limited by role) that replaces the screen straight after. See the assumptions below.
- **Reused snippet:** New. Follows the parent's "Couldn't ..." pattern and closing line
- **Limit:** One line, about 95 characters. Two short sentences
- **Text:**
  > Couldn't save your change because the saved productions couldn't be read. Nothing was changed.
- **Variant, only if ux-ui keeps the screen in place (no recovery message follows):**
  > Couldn't save your change because the saved productions couldn't be read. Nothing was changed. Reload the page to see what to do next.
- **Placeholders:** None
- **Why:** Says what failed (your change), why (the same words as the parent heading, so the recovery message that follows reads as the same problem) and answers the first fear (did I break something?) with the guard's promise. It never says "try again", because a second save will be refused the same way until the data is restored.

⚠️ Assumption: "your change" covers every surface, including one press that saves several fields (royalty and break-even settings) or one image. It reads as the user's own last action and doesn't name the record, so one string works on all five surfaces and for every role.

⚠️ Assumption: C1 does not say the typed change is gone. Under the Business Rule 3 assumption the recovery message replaces the screen, so the user sees the edit disappear; "Couldn't save your change" already tells them it isn't kept. If ux-ui keeps the screen and the edit on view instead, C1 stays true, but the screen must not look saved (Business Rule 3).

⚠️ Assumption (surface, ux-ui to confirm): C1 shows in two places, with the same words. (1) An `error` toast, the same channel parent C1b uses, so the message is tied to the press. (2) The status line of the recovery surface that replaces the screen, because the parent ux-spec found the toast has no live region; the status line (`role="status"`) is what screen readers hear. The status line sits under the parent C1 heading "Couldn't read the saved productions", so the repeat of "couldn't be read" is deliberate, as in parent C4. The next action (download, restore, or telling the person who manages Banquo) comes from the recovery message itself, full for staff and limited for actors and donors, so C1 carries no role-specific step.

⚠️ Assumption: the "Reload the page" variant is only for the case where no recovery message follows the refusal. It is true because a reload shows the recovery message (parent C1 or C3) with the right next step for the role. It is not a promise that reloading fixes the data. If the PM's working assumption holds, this variant is not used.

⚠️ Assumption: C1 shows once per refused save. A second refused save (for example a quick second click before the screen changes) shows the same words again; ux-ui decides whether to re-announce, as with parent C4.

## Proposed snippets
- **Name:** Error, save refused, saved data unreadable
- **Use Case:** A save is refused on purpose because saved data it would write over can't be read. Nothing was written. Name the data, say nothing changed, no "try again". Pairs with "Error, screen replaced, saved data unreadable" from the parent ticket
- **Text:**
  > Couldn't save your change because the saved {data} couldn't be read. Nothing was changed.
