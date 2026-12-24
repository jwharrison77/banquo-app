# Implementation Brief: Hover states are hard to see or read in dark and light mode

Built 2026-12-24 from `ticket.md`. Prototype skipped (styles only).

## Approach

One block at the end of `style.css` ("Hover fixes, both themes"), H1 to H6:

- H1: new `--color-bg-hover` token. Dark `#2a1f17` (velvet with 8% gold, muted text 4.5:1), light `#E5E7EB` (muted text 4.95:1). Used by hover:bg-gray-50/100/200, contact table rows, Smart Allocate rows, and dark hover:bg-gray-700 without white text.
- H2: bordered items with a gray hover wash also get a gold-dim edge (`#8a6f3a`, 3.4:1 or more).
- H3: dark mode hover:text-gray-* follows the same ladder as the text-gray-* remap; light gray-400/500 hover text uses the muted token; department tab hover uses tokens.
- H4: white text on strong hover fills when the element asks for hover:text-white.
- H5: light mode red hover text uses red-700; red-900 hover wash becomes pale red.
- H6: light mode crimson text deepens on the pale crimson hover fill.

## Rules kept

No component files changed, no localStorage keys, no script tags, no responsive modifiers, no copy changes.

## Result

Same measurement after the fix: no hover state drops text below 4.5:1 where it passed at rest. The only remaining flags are the unused calendar color map and combinations whose white text is set in code the measurement can't read (checked by hand).
