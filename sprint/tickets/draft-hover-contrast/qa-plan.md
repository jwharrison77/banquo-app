# Test Plan: Hover states are hard to see or read in dark and light mode

**Where:** the real app on branch `ticket/hover-contrast`, Banquo test Chrome profile, `http://localhost:8080` (hard reload first).
**Pass means:** every hover shows a visible change and the text under the pointer reads clearly. Run each step in Dark, then in Light.

1. Settings, About Banquo: hover each Resources card. The card fills and gets a gold edge; title and description stay clear.
2. Settings left menu: hover several items. A fill shows behind each; text stays clear.
3. Contacts: hover table rows. Each row shows a fill.
4. A production, Scene Builder: hover the section toggles (Cues and others) and the department tabs. Text gets brighter (Dark) or darker (Light), never fades.
5. Props: hover + Add Prop. Text stays clear.
6. Volunteers, an application, Actions menu: hover each item. White text on the filled row.
7. Donations, add a donation with two lines, hover Remove. Text stays red and clear.
8. Production Budget, Smart Allocate rows: hover shows a fill.
