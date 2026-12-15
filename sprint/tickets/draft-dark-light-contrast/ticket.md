Requirements current as of 2026-12-15. Reflects all decisions through 2026-12-15.

# Text is hard to read in dark and light mode across the app

**Type:** Bug
**Lane:** Accessibility & Polish (proposed, see D1)

## Summary

In dark mode, light text sits on white or pale boxes and almost disappears. The report that started this: Production Budget > Departments, where the Smart Allocate box and the "Over Budget" badge are unreadable. In light mode the reverse happens in places: white or near white text on light backgrounds, and dark text on crimson headers.

Jeremy asked on 2026-12-15 for every dark and light mode contrast problem in the app to be found and fixed, measured against WCAG 2.2 AA rather than judged by eye.

## Cause

`style.css` has a dark mode rule that forces light text inside anything marked `bg-white` or `bg-gray-50`. The pale Tailwind tints (`bg-red-50`, `bg-yellow-100` and so on) are not darkened in dark mode, so the forced light text lands on a near white box. A matching light mode rule forces near black text inside light surfaces, and it also reached into crimson headers and filled buttons. A few dozen screens also used fixed colors written for one theme only.

## Expected Behavior

1. Every piece of text meets 4.5:1 against what is behind it, in both themes (3:1 for large text: 24px and up, or about 19px bold).
2. Input and select borders meet 3:1 so the field edge is visible.
3. Status colors (danger, success, warning, info) pass on every surface in both themes.
4. Nothing changes layout, wording, behavior or stored data.

## Out of Scope

- Changing any copy.
- The org Branding preview in Settings shows the colors the user picked, as picked. With the default gold accent, white text on the Accent Button preview is 2.4:1. Left as is because it previews the user's own choice.
- The cue calling screen dims on purpose (brightness slider, faded past and far ahead cues). Contrast was fixed at full brightness only.

## Decisions

- **D1** Lane Accessibility & Polish (proposed; Jeremy asked for the full fix on 2026-12-15). Open, blocks nothing.
