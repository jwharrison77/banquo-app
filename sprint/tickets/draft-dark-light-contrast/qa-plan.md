# Test Plan: Text is hard to read in dark and light mode across the app

**Where:** the real app on branch `ticket/dark-light-contrast`, in the Banquo QA Chrome profile. Prototype skipped.
**How to switch theme:** Settings > User Preferences > Appearance, then Dark or Light.
**Pass means:** you can read every word without leaning in, in both themes. Nothing moved, no wording changed, no data changed.

Run each section twice: once in Dark, once in Light.

## 1. The original report

1. Open a production, then Budget > Departments.
2. Look at the Smart Allocate box: the label, the help text and the typed amount are all clear.
3. Push one department over its budget (or find one that is). The "Over Budget" badge is clear.
4. Lock a department. The locked button text is clear.

## 2. Budget and money

5. Budget overview: the over budget warning title and detail are clear.
6. Royalties and Donation Allocations: the crimson header text is light and clear, and the small close button is visible.
7. Financial dashboard: filter chips, the clear filter x, and every card label read clearly.

## 3. Productions

8. Productions page in all three card modes (poster, thumbnail, list). Cards are not white boxes in dark mode; titles, meta lines and the ACTIVE badge are clear.
9. Open a production hub. The big buttons are not white boxes in dark mode.
10. Scene Builder: the filter bar, Clear filters, the Previous and Next scene buttons, and the GhostLight panels in Lighting, Sound, Props, Set and Wardrobe.
11. Production images: add form, category chips, card buttons (Set as poster, Remove).
12. Cue sheet: type @ in a note. The mention menu is readable. Open the calling screen at full brightness: the header line, counter, Exit, Next label, nav buttons and the jump to scene list read clearly.

## 4. People, settings and portals

13. Settings: every tab. Look at Save and Delete buttons (white text on a solid color), badges, and the Branding "Custom Theme Active" pill.
14. Volunteers: dashboard, Shift Scheduler (opens as a box), Opportunities, Reports, Communication. The page titles are visible in Light.
15. Donor portal: the welcome header and the gold Top Donor badge. Donor dashboard giving cards.
16. Actor portal: personal calendar header (Light: text stays light on crimson), roster hover overlay, Intention and Bad Actor wizards.
17. Messages and the notification bell: unread counts, names, timestamps.
18. Sidebar in Light: the collapse button and links are light on the dark sidebar.

## 5. Fields and focus

19. Click into any text field. The field edge is visible before you click, and the focus ring is clear after.
20. Tab through one screen. The focus ring is gold in Dark and crimson in Light.

## Expected leftovers (not bugs)

- Branding preview in Settings shows your own brand colors exactly as picked. With the default gold accent, the Accent Button text is hard to read. That is the preview of your choice.
- The cue calling screen dims on purpose when you lower brightness, and past cues fade.
- Disabled buttons are faint on purpose.

## Optional: automated scan on your Mac

Paste into the Claude panel in VS Code, in the banquo-app folder:

> Check out the branch ticket/dark-light-contrast. Serve the app with npx http-server . -p 8080. Using a headless browser and the axe-core color-contrast rule, open each main page (dashboard, productions, a production's scenes and budget, contacts, calendar, financial, messages, settings, volunteer, donor and actor portals) in dark mode and again in light mode (set localStorage scenestave_theme_mode to dark or light, then reload). List every contrast failure with the page, theme, text and ratio. Don't change any files. Ask me before installing anything.
