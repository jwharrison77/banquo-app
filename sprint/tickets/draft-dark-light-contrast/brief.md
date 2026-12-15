# Implementation Brief: Text is hard to read in dark and light mode across the app

Built 2026-12-15 from `ticket.md`. Prototype skipped (the fix is styles only).

## Approach

1. Measure every text and background pair the app can render. A script read all 144 app files, worked out the text and background color of each element in both themes (including inside modals), and computed the WCAG ratio. Baseline: 12,548 pairs, 1,221 failing.
2. Fix shared causes in one block at the end of `style.css` ("Contrast fixes, both themes"), numbered 0 to 17 with a plain comment on each:
   - 0 status and accent text tokens per theme
   - 1 dark mode: pale tints become a 16% wash of the same hue
   - 2, 3 dark mode: colored text moves to the 300 shade; crimson and violet text becomes gold
   - 4 white text fills deepened so white passes
   - 5, 6 gray fills fixed per theme
   - 7 translucent white chips keep white text
   - 8 light muted text darkened (#5b6270)
   - 9 focus rings and input borders
   - 10 to 14 light mode: pale violet text, dark boxes, pale family text, text inside crimson headers, the sidebar
   - 15 screens built with fixed light colors moved to the theme tokens
   - 16 cue calling screen grays
   - 17 dark text on mid tone pills inside cards
3. Fix one-off inline colors in the components that set them (about 30 files), mostly by swapping a fixed hex for the matching theme token.

## Rules kept

- No localStorage keys touched. No new files, so no script tags. No `sm:`/`md:`/`lg:` added. No copy changed.
- `src/app/App.jsx` has 6 one-line color edits (sign-up form labels, Edit your submission heading, unread badge). The sidebar focus jump ticket also edits this file; expect a small merge.

## Result

After the fix: 45 pairs flagged, every one checked by hand:
- logo artwork, emoji and disabled buttons (exempt)
- colors set while the app runs (calendar event colors, production status badges)
- places the measuring script can't follow (a later rule, a hover, a `:not()`)
- the Branding preview (see ticket Out of Scope)
