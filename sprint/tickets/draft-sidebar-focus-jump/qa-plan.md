# Test Plan: Keyboard focus jumps to the top of the page after choosing a sidebar link

**Scope:** After choosing a sidebar link with the keyboard, focus stays on that link, and nothing else about the sidebar changes.
**Lane:** Accessibility & Polish
**Built from ticket version:** Requirements current as of 2026-12-15.
**Where:** the real app on branch `ticket/sidebar-focus-jump`, served at http://localhost:8080, in the **Banquo QA** Chrome profile. About 10 minutes.

**Handy check:** to see where focus is at any moment, open the console and type `document.activeElement.textContent` then press Enter. On a sidebar link it prints the link's name, for example `📋Contacts`. If it prints a long block of page text, focus is on the whole page (that's the bug).

## Run These First (most likely to break)
- H1, H2, A2

## Happy Path
| # | What to do | What should happen |
|---|---|---|
| H1 | Sign in as Admin (Settings, User Role, Super Admin). Go to the Dashboard. Click in the address bar, then press Tab until the focus outline is on **Contacts** in the sidebar. Press Enter. | The Contacts page opens. The focus outline is still on **Contacts**. The handy check prints `📋Contacts`. |
| H2 | Straight after H1, press Tab once. | Focus moves to **Messages**, the next sidebar link. It does not start again from the top of the page. |
| H3 | Press Enter on **Messages**, then press Shift+Tab three times and Enter on **Productions**. | Each page opens and focus stays on the link you pressed each time. |
| H4 | Tab down to **Settings** at the bottom of the sidebar and press Enter. | Settings opens and focus stays on **Settings**. |
| H5 | Click the **←** button at the top of the sidebar to collapse it (icons only). Tab to the 📋 icon and press Enter. | Contacts opens and focus stays on the 📋 icon. Click **☰** to expand the sidebar again afterwards. |

## Edge Cases
| # | Scenario | What should happen |
|---|---|---|
| E1 | Settings, User Role, switch to **Stage Manager**, pick any staff member in **Viewing as**. Tab to a sidebar link and press Enter. | That page opens and focus stays on the link. Switch back to Super Admin afterwards. |
| E2 | Press Enter on the link for the page you're already on (for example **Contacts** while on Contacts). | Nothing changes and focus stays on the link. |

## Accessibility
| # | Check | Pass looks like |
|---|---|---|
| A1 | Repeat H1 and H2 using only the keyboard, without touching the mouse. | You can move from page to page through the whole sidebar without ever losing your place. |
| A2 | Recheck of row A2 from the crash fix QA. In the console run `localStorage.setItem('qa_backup', localStorage.getItem('showsuite_productions'))`, then `localStorage.setItem('showsuite_productions', '{broken')`, and reload. Go to Contacts. Tab to **Productions** in the sidebar and press Enter. Then put the data back: `localStorage.setItem('showsuite_productions', localStorage.getItem('qa_backup'))` and reload. (If the `qa` helpers from the crash fix QA are loaded, `qa.corruptP('{broken')` and `qa.restore()` do the same.) | The "Couldn't read the saved productions" message appears and focus is still on **Productions** (the handy check prints `🎬Productions`). After putting the data back, your productions show as normal. |

## Regression Recheck
- Click each sidebar link with the mouse: every page opens and the highlighted link moves to the page you're on.
- Collapse and expand the sidebar with the mouse: the icons and labels look the same as before.
- Reload on any page: the right link is highlighted.

## Communications Check
No communications impact to test.

## Retest Burden
Low. One file changed. If H1 or H2 fails, rerun the whole plan after the fix; anything else only needs its own row rerun.
