Requirements current as of 2026-12-24.

# Hover states are hard to see or read in dark and light mode

**Type:** Bug
**Lane:** Accessibility & Polish (⚠️ Assumption: proposed, Jeremy to confirm)
**Severity:** Medium

## Summary

Jeremy reported on 2026-12-24 that hover has contrast issues in both light and dark mode, starting from the Resources cards on Settings, About Banquo. The Dec 15 contrast fix ("Text is hard to read in dark and light mode across the app") measured resting colors only; its brief lists hovers as a place its script could not follow.

Measured on main 2026-12-24 by rendering every hover class combination in the app (189 combinations, 3 surfaces, both themes) in Chrome with the real styles:

- **Hover barely shows.** The gray hover wash (hover:bg-gray-50, 100, 200) is used about 100 times. In dark mode it was ink (the darkest color, so cards on a dark panel got darker by a hair) or matched the resting fill exactly. In light mode it was 1.04:1 against white. This is what the About Banquo cards show.
- **Text goes dark on dark.** In dark mode hover:text-gray-500 to 800 kept Tailwind's dark grays, for example Scene Builder's section toggles and the department tabs (1.2:1 to 1.8:1).
- **Filled menu items keep the wrong text color.** The Actions menu on volunteer applications fills with crimson or red on hover, but the text stays gold, pink or dark (2.5:1 to 3.7:1) in both themes.
- **Light mode red hover text.** hover:text-red-300 on the donation remove button is near invisible; red-400 to 600 are under 4.5:1 on light surfaces.
- **Light mode + Add Prop.** Crimson text on the pale crimson hover fill is 3.98:1.

## Expected Behavior

- Hovering anything shows a change you can see on any surface, in both themes.
- Text under the pointer stays at 4.5:1 or better.

## Out of Scope

- The Privacy Policy and Terms links on About Banquo (separate ticket in progress).
- Calendar event color classes in `CalendarView.jsx` (`getEventColorClasses` is never called).
- Resting state colors already covered by the Dec 15 contrast ticket.

## Follow-up (2026-12-30)

After PR 35 merged, Jeremy found the Privacy Policy and Terms of Use links on About Banquo still barely change on hover: no change in light mode, a faint brightening in dark mode. Their hover color lost to the card text rule. He asked for crimson #7a1f24 on hover in light mode and bold gold #c9a14a in dark mode. Fixed on `ticket/legal-links-hover` (H7 in `style.css`, plus a `legal-link` class on the two links).
