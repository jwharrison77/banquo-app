# Copy: App goes to a black screen when saved productions can't be read

Both messages sit on the app-wide recovery surface, in place of a screen's content. Each has a heading, a body and buttons. The heading and the first body line are what a screen reader should hear when the surface appears (live region and focus are for ux-ui to set).

Snippets checked for both: "Error, save failed" (not reused: nothing failed to save, and its "export a backup, then try again" steps don't fit) and "Save failed, input kept" (not reused: no input is involved). C1 follows the proposed "Couldn't read ..." pattern from C2 and C3 on "Budget cost totals empty when scenes live under acts": same opening verb, same closing fact.

## C1: Productions can't be read
- **Where:** App-wide recovery surface, in place of any screen's content while the saved productions data can't be read (Business Rules 4, 5 and 10). Includes the Productions page, where it replaces the list.
- **Reused snippet:** New. Follows the proposed "Error, saved data unreadable, nothing written" pattern
- **Limit:** Heading one line. Body three short paragraphs at most
- **Text:**
  Heading:
  > Couldn't read the saved productions

  Body:
  > This screen needs them, so it can't be shown. Nothing was changed or deleted.

  > Download a copy of the productions data first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.

  > Screens that don't use productions still work from the sidebar.

  Buttons (download first, as the primary action):
  > Download Productions Data

  > Try Again
- **Variant, no sidebar visible (actor portal, Business Rule 11):** drop the last body paragraph. Everything else stays the same.
- **Placeholders:** None
- **Why:** Leads with what failed in the same "Couldn't read" voice as the budget messages, then answers the user's first fear (is my work gone?) with the guard's promise. The download comes before the restore pointer and names resetting, because today a stuck user's likely move is **Reset All Data**, which would destroy the data. "Restore from Backup" is the card title in Settings, Data Management, so the user can find it. No line says retrying will help; **Try Again** is offered as a re-check, per D3, and the body never mentions it.

### C1a: Download finished (confirmation)
- **Where:** `success` toast after **Download Productions Data**, once the file has been handed to the browser
- **Reused snippet:** New. Plain fact, per the confirmations rule
- **Text:**
  > Downloaded a copy of the productions data. Nothing in Banquo was changed.
- **Why:** The browser's own download indicator is easy to miss, and the user needs to know the copy exists before they restore or reset (Peak End). The second sentence repeats the no-write promise because a download button next to "restore or reset" could look like it did something to the data.

### C1b: Download failed
- **Where:** `error` toast if the stored text can't be fetched or the file can't be created
- **Reused snippet:** New
- **Text:**
  > Couldn't download the productions data. Nothing was changed.
- **Why:** Same pattern as the rest. No "try again", since the likely cause (browser storage blocked) won't change on a second click.

### Downloaded file name (sample format)
- **Format:**
  > banquo-productions-unreadable-2026-12-14-1830.txt
- **Why:** Says what it is and when it was taken, so two downloads don't overwrite each other and the user can tell it from a full backup. `.txt`, not `.json`, because the contents aren't valid JSON and a `.json` name invites someone to try restoring it as a backup. Date and 24-hour time in the user's local time. The contents are the stored text exactly as stored (Business Rule 10).

## C2: A screen couldn't be shown
- **Where:** App-wide recovery surface, in place of a screen's content for any display failure other than unreadable productions data (Business Rule 3)
- **Reused snippet:** New. Shares the "Couldn't ..." opening with C1 so the two read as a pair
- **Limit:** Heading one line. Body one short paragraph
- **Text:**
  Heading:
  > Couldn't show this screen

  Body:
  > Something went wrong while loading it. Try again, or use the sidebar to go to another screen.

  Button:
  > Try Again
- **Variant, no sidebar visible (actor portal):**
  > Something went wrong while loading it. Try again.
- **Placeholders:** None. No error text, error name or stack is shown (today's Financial Dashboard boundary shows the raw error message; this surface must not)
- **Why:** Plain words, one sentence of cause, one of action. Here retrying can help, since a display failure may be passing, so "Try again" is honest.

⚠️ Assumption: C2 does not say "your data is unchanged" (the Financial Dashboard's boundary does). A display failure for an unknown reason can't promise that nothing was saved before it, so the line is left out rather than risk a false claim.

⚠️ Assumption: the restore pointer in C1 is the same for every role (Business Rule 11). Roles that can't open Settings read it as "a backup can be restored there", which stays true. If the Product Owner wants a role-specific line for actors and donors, that's a later change.

⚠️ Assumption: the download label is **Download Productions Data**, not the decision's working name "Download a copy of the damaged data". Button labels are verb + object, Title Case, no adjectives; the body line above the button already says it's a copy taken before restoring. The accessible name matches the visible label.

⚠️ Assumption: if the stored text can't be fetched at all (browser storage blocked), the download button is still shown and C1b explains the failure. ux-ui may choose to hide the button in that case instead; the C1 body still reads correctly without it except the "Download a copy" line, which would then need dropping. ux-ui to confirm.

⚠️ Assumption: the no-sidebar variants (actor portal) depend on ux-ui confirming that surface. If the actor portal gets the app sidebar after all, use the main text.

❓ Gap: the restore pointer only helps once "Data Management full backup calls an undefined productions method" ships. The wording stays true either way ("If you have a backup").

❓ Gap: the button text in Settings is "📂 Select Backup File" under the card title "Restore from Backup". C1 points at the card title. If that card is renamed, C1 must follow.

## Added after the UX spec (C3 to C5)

Checked against `ux-spec.md` on 2026-12-14. C1, C1a, C1b and C2 above stay word for word. The spec also shows C1a and C1b in the surface's status line; that is the same text in a second place, so no change. The spec confirms the no-sidebar variants (role `actor`) and keeps the download button when storage is blocked, which settles the two matching assumptions above.

Snippets checked for C3 to C5: none fit. "Error, save failed" and "Save failed, input kept" both end in "try again", which C4 must not say. Existing in-app lines for "ask someone" use "Contact your admin" (department screens) and "Contact your theatre administrator" (actor login). Neither is in the Snippet Library; C3 uses a plainer phrase (see Proposed glossary entries).

## C3: Productions can't be read, limited variant (only if D4 is answered B)
- **Where:** Recovery surface, C1 mode, limited variant for the actor portal and the donor portal. Goes in place of the C1 download paragraph ("Download a copy ... Settings, Data Management."). The C1 heading and first body paragraph stay; the sidebar paragraph stays where a sidebar is shown and drops for role `actor`, as in C1. **Try Again** is the only button.
- **Reused snippet:** New
- **Limit:** Two short sentences
- **Text:**
  > Let the person who manages Banquo for your theatre know. They'll need to restore the productions.
- **Placeholders:** None
- **Why:** An actor or donor can't fix this and shouldn't be sent to a download or to Settings, so the only useful step is who to tell. "The person who manages Banquo for your theatre" names a role anyone can identify without knowing Banquo's role names, and "They'll need to restore" says the fix is theirs without promising a backup exists.
- **Full limited C1, for reference (donor portal, sidebar shown):**
  > Couldn't read the saved productions

  > This screen needs them, so it can't be shown. Nothing was changed or deleted.

  > Let the person who manages Banquo for your theatre know. They'll need to restore the productions.

  > Screens that don't use productions still work from the sidebar.

  > Try Again
- **Variant, no sidebar visible (actor portal, role `actor`):** the same, without the sidebar paragraph.

## C4: Try Again, productions still can't be read
- **Where:** Recovery surface status line (C1 mode, main and limited variants), after **Try Again** when the productions data still can't be read. Replaces any earlier status text. Announced politely.
- **Reused snippet:** New
- **Limit:** One line
- **Text:**
  > Checked again and still couldn't read the saved productions. Nothing was changed.
- **Placeholders:** None
- **Why:** Confirms the press did something (the screen itself doesn't change), repeats the heading's own words so it reads as the same problem, and closes on the guard's promise. It doesn't suggest pressing again or waiting, since the damaged data won't fix itself.

## C5: Try Again, screen still couldn't be shown
- **Where:** Recovery surface status line (C2 mode), after **Try Again** when the screen fails again. Replaces any earlier status text. Announced politely.
- **Reused snippet:** New
- **Limit:** One line
- **Text:**
  > Still couldn't show this screen. Other screens are still available from the sidebar.
- **Variant, no sidebar visible (actor portal, role `actor`):**
  > Still couldn't show this screen.
- **Placeholders:** None
- **Why:** Reuses the C2 heading's words with "Still" so the user knows the second try happened and failed. Points to the sidebar as the way forward instead of another retry. The no-sidebar variant states the fact only; **Try Again** stays on screen, so the user can still choose it.

⚠️ Assumption: C3 says "your theatre" for both actors and donors. A donor gives to the theatre rather than working for it, but "your theatre" still reads naturally for a supporter.

⚠️ Assumption: C3 drops the C1 promise "before you restore or reset anything" along with the download paragraph, because actors and donors can't restore or reset from their portals.

⚠️ Assumption: C4 and C5 are the same for every role (apart from the C5 no-sidebar variant) and repeat word for word on a second press. ux-ui's clear-and-reset step re-announces them.

## Proposed snippets
- **Name:** Error, screen replaced, saved data unreadable
- **Use Case:** A screen can't show because saved data it needs can't be read, and nothing was written. Name the data, say nothing changed, give the safe next steps in order (keep a copy, then restore). No promise that retrying fixes it
- **Text:**
  > Couldn't read the saved {data}
  > This screen needs them, so it can't be shown. Nothing was changed or deleted.

- **Name:** Error, screen couldn't be shown
- **Use Case:** Any screen fails to display for an unknown reason. No technical text
- **Text:**
  > Couldn't show this screen
  > Something went wrong while loading it. Try again, or use the sidebar to go to another screen.

- **Name:** Confirmation, copy downloaded, nothing changed
- **Use Case:** A download of stored data that writes nothing
- **Text:**
  > Downloaded a copy of the {data}. Nothing in Banquo was changed.

- **Name:** Status, re-check found the same problem
- **Use Case:** Status line after a Try Again that re-reads saved data and still can't read it. Nothing was written. No promise that another press helps
- **Text:**
  > Checked again and still couldn't read the saved {data}. Nothing was changed.

- **Name:** Ask the person who manages Banquo
- **Use Case:** A role that can't fix a problem itself (actor, donor) needs to tell the theatre's Banquo manager
- **Text:**
  > Let the person who manages Banquo for your theatre know. They'll need to {fix}.

## Proposed glossary entries
```
Term or Concept: Stored data that can't be parsed
Preferred: "couldn't read" (in messages), "unreadable" (in file names and internal notes)
Avoid: "corrupted", "invalid", "JSON", "localStorage", "parse error" in anything a user sees
Context: Matches the approved budget messages. Users don't know the storage format and shouldn't need to.
```

```
Term or Concept: The person who runs Banquo for a theatre (named to actors, donors and other roles that can't fix something themselves)
Preferred: "the person who manages Banquo for your theatre"
Avoid: "admin", "administrator", "super admin", role key names
Context: Inconsistent today: department screens say "Contact your admin", the actor login says "Contact your theatre administrator". In a theatre, "administrator" can be a job title unrelated to Banquo. Aligning the existing lines would be a separate change.
```
