# Test Plan: Toast messages signal type by colour alone and are not announced

**Scope:** Every pop-up message shows its type in words and an icon, is announced, stays long enough to read, can be dismissed by keyboard, and Save & Close shows one message.
**Lane:** Accessibility & Polish
**Built from ticket version:** Requirements current as of 2026-12-23.
**Where:** the real app on branch `ticket/toast-a11y`, served at http://localhost:8080, in the Banquo test profile in Chrome. About 15 minutes.

**Before you start:** save a copy of the profile's browser data (localStorage) and load a sample show, because the profile's saved productions can't be read. Put the saved copy back at the end.

**Handy check:** in the console, `window.showToast('Test message', 'warning')` shows a message of any type (`success`, `error`, `warning`, `info`).

## Run These First (most likely to break)
- H1, H3, E1

## Happy Path
| # | What to do | What should happen |
|---|---|---|
| H1 | Open a production's Production Budget and click **Sync Costs**. | A dark message appears top right with a green edge, a check icon and the word **Done:** before the text. No emoji at the start. |
| H2 | Show one message of each type with the handy check. | Each has its own icon and word: Done, Error, Warning, Note. They stack without covering each other, newest on top. |
| H3 | Show an error message and wait 30 seconds. | It stays until you click its X. |
| H4 | Show a success message and time it. | It stays about 6 seconds. A long message stays longer (up to 15). |
| H5 | Show a success message and keep the mouse over it. | It doesn't disappear while hovered, and leaves a few seconds after the mouse moves off. |
| H6 | Change something in the Production Budget, click **Save & Close**. | One "Done: Budget saved" message, not two. From the Financial page's budget list, one "Done: Budget updated". |

## Edge Cases
| # | Scenario | What should happen |
|---|---|---|
| E1 | Show `'✅ Budget saved'` and `'⚡ Budget split evenly'` with the handy check. | Both show without the emoji. A message starting with a number (`'3 props imported'`) keeps the number. |
| E2 | Show the same message twice in a row. | Two messages stack, and a screen reader announces both. |
| E3 | Switch to the light theme and show each type. | Messages look the same (dark card) and stay readable. |

## Accessibility
| # | Check | Pass looks like |
|---|---|---|
| A1 | Turn on VoiceOver (Cmd+F5) and click **Sync Costs**. | It reads "Done: Synced costs from…" without jumping focus away from the button. |
| A2 | With VoiceOver on, show an error. | It's read right away, starting "Error:". |
| A3 | With VoiceOver on, Tab to the Sync Costs button. | It's read as "Sync Costs, button", no emoji. |
| A4 | Show a message, then press Tab until the X button is focused. | A gold focus ring shows. Enter or Space dismisses it, and focus goes back to where it was (or to the next message's X). |
| A5 | Focus a message's X and press Escape. | That message closes. With a budget dialog open and focus inside it, Escape closes the dialog, not a message. |
| A6 | Turn on reduced motion (System Settings, Accessibility, Display, Reduce motion) and show a message. | It appears and leaves with no fade. |
| A7 | Zoom the browser to 200% and show a long message. | It wraps inside the card; nothing is cut off. |

## Cleanup
- Put the saved browser data back and reload.
