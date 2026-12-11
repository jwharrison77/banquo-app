# Test Plan: Budget cost totals empty when scenes live under acts

**Scope:** The Production Budget cost sync reads scenes inside acts, falling back to the flat list. Every sync and save message tells the truth. Unreadable saved budget data is never overwritten. After a refused save the screen shows only what is stored, the tabs stay usable, and figures never cross between productions.
**Lane:** Bug (severity High)
**Built from ticket version:** Requirements current as of 2026-12-11. Reflects all decisions through 2026-12-11 (D1 to D19, Business Rules 1 to 20, C1 to C4).
**Where:** the real app. Run `npx http-server . -p 8080`, then open http://localhost:8080 in a desktop browser with DevTools open. Prototype skipped.
**Assumptions / Gaps:** listed at the end. Nothing blocks the run.

**Smoke subset for retests:** H1, H2, H5, M9, G1, G4, G5, G6, G7, G8, G11, P1, R1 (about 25 minutes). Run the full plan on the first pass and after any change to how budget data is loaded or saved.

## Messages under test

Each message appears once per click and contains no emoji (no "✅", no "🔄").

**C1a**, success:
> Synced costs from {count} scenes.

**C1b**, success:
> Synced costs from 1 scene.

**C1c**, info (never success):
> No scene costs found. Add costs in a department, such as Props or Lighting, then sync again.

**C2**, error:
> Couldn't read this production's scenes, so no costs were synced. Budget figures are unchanged.

**C3**, error:
> Couldn't read the saved budget data, so no costs were synced. Nothing was changed.

**C4**, error (the "main line"):
> Couldn't read the saved budget data, so your changes weren't saved. Nothing was changed.

**C4 fallback**, error, storage full only:
> Couldn't save your budget changes. Nothing was changed.

"Sync message" below means any of C1a, C1b, C1c, C2 or C3. **Only two moments may raise one: the sync when the budget first opens, and a click on Sync Costs.** Any sync message after adding, deleting, applying a template, editing a field or a refused save is a failure.

Fallback toast colours as the toast log records them: success `rgb(22, 163, 74)`, error `rgb(220, 38, 38)`, info `rgb(37, 99, 235)`, warning `rgb(217, 119, 6)`. Toasts vanish after about 3 seconds, so read them from `qa.toasts()`, not by eye.

## Setup (paste in the DevTools console)

All data is fake sample data. Run as Admin unless a check says otherwise: `localStorage.setItem('showsuite_user_role','admin')`, then reload.

### Step 0: helpers (paste after every page load; reloading clears them)

```js
window.qa = {
  B: 'showsuite_production_budgets', P: 'showsuite_productions',
  backup() { for (const k of ['B','P']) sessionStorage.setItem('qa_orig_'+k, localStorage.getItem(this[k]) ?? '__MISSING__'); console.log('Backed up both keys (this tab only)'); },
  restore() { for (const k of ['B','P']) { const v = sessionStorage.getItem('qa_orig_'+k); if (v === null) continue; v === '__MISSING__' ? localStorage.removeItem(this[k]) : localStorage.setItem(this[k], v); } console.log('Restored. Reload the page.'); },
  snap() { sessionStorage.setItem('qa_snap', JSON.stringify({ B: localStorage.getItem(this.B), P: localStorage.getItem(this.P) })); console.log('Snapshot taken'); },
  check() { const was = JSON.parse(sessionStorage.getItem('qa_snap')); const b = localStorage.getItem(this.B) === was.B, p = localStorage.getItem(this.P) === was.P; console.log(b ? 'PASS budgets byte-for-byte unchanged' : 'FAIL budgets CHANGED'); console.log(p ? 'PASS productions byte-for-byte unchanged' : 'FAIL productions CHANGED'); return { budgets: b, productions: p }; },
  corruptB(v) { localStorage.setItem(this.B, v); this.snap(); },
  corruptP(v) { localStorage.setItem(this.P, v); this.snap(); },
  stash() { sessionStorage.setItem('qa_stash', localStorage.getItem(this.B)); console.log('Stashed current budgets'); },
  unstash() { localStorage.setItem(this.B, sessionStorage.getItem('qa_stash')); console.log('Stashed budgets put back. Reload the page.'); },
  budget(id) { try { return JSON.parse(localStorage.getItem(this.B))[id]; } catch { return 'unreadable'; } },
  fill() { let i = 0, size = 1 << 20; while (size >= 1) { try { localStorage.setItem('qa_fill_' + i, 'x'.repeat(size)); i++; } catch { size = Math.floor(size / 2); } } console.log('Storage full (' + i + ' filler keys)'); },
  unfill() { Object.keys(localStorage).filter(k => k.startsWith('qa_fill_')).forEach(k => localStorage.removeItem(k)); console.log('Filler removed'); },
  watch() { window.__qaToasts = []; window.__qaObs?.disconnect(); window.__qaObs = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.style?.zIndex === '9999') window.__qaToasts.push({ text: n.textContent, colour: n.style.backgroundColor }); }))); window.__qaObs.observe(document.body, { childList: true }); },
  toasts() { console.table(window.__qaToasts); const out = window.__qaToasts.slice(); window.__qaToasts.length = 0; return out; }
};
qa.watch();
```

Run `qa.backup()` once at the very start, before seeding. `qa.restore()` puts your original data back at the end. Call `qa.toasts()` after every click: it lists what showed since the last call, then clears the list.

### Step 1: seed sample productions and budgets

```js
(() => {
  const now = new Date().toISOString();
  const base = (id, title) => ({ id, title, status: 'Planning', director: 'Sam Sample', venue: 'Sample Hall', startDate: '2027-03-01', endDate: '2027-03-21', description: 'QA sample data', createdAt: now, updatedAt: now });
  const S = (name, d = {}) => ({ name, location: '', time: '', description: '', ...d });
  const I = (name, cost) => ({ id: 'qa_' + name.toLowerCase(), name, cost, quantity: 1, status: 'Needed' });
  const qaProds = [
    { ...base('qa_acts_basic', 'QA Acts Basic'), acts: [{ name: 'Act 1', scenes: [S('Scene 1', { props: { items: [I('Lantern', '25.00')] }, lighting: { fixtures: [I('Fresnel', '14.50')] } })] }] },
    { ...base('qa_two_acts', 'QA Two Acts'), acts: [
      { name: 'Act 1', scenes: [
        S('Scene 1', { sound: { cues: [I('Thunder', '12.25')] }, wardrobe: { costumes: [I('Cloak', '40.00')] }, set: { pieces: [I('Throne', '100.10')] } }),
        S('Scene 2', { sound: { cues: [I('Bell', '0')] }, props: { items: [I('Letter', '')] } }),
        S('Scene 3') ] },
      { name: 'Act 2', scenes: [
        S('Scene 4', { sound: { music: [I('Overture', '7.75')] }, wardrobe: { items: [I('Gloves', '9.99')] }, set: { elements: [I('Backdrop', '50.00')] }, props: { items: [I('Coin', '0.10')] }, lighting: { cues: [I('LX1', '1.25')] } }),
        S('Scene 5', { sound: { equipment: [I('Mic', '30.00')] }, props: { items: [I('Ring', '0.20')] }, lighting: { gels: [I('R02', '3.50')] } }),
        S('Scene 6', { wardrobe: { costumes: [I('Apron', '0.00')] } }) ] } ] },
    { ...base('qa_flat_only', 'QA Flat Only'), scenes: [S('Scene 1', { props: { items: [I('Cup', '15.00')] } }), S('Scene 2', { props: { items: [I('Plate', '5.00')] } }), S('Scene 3', { lighting: { fixtures: [I('Par', '2.50')] } })] },
    { ...base('qa_mixed', 'QA Mixed Shapes'), acts: [{ name: 'Act 1', scenes: [S('Scene 1', { props: { items: [I('Sword', '20.00')] } })] }], scenes: [S('Old Scene 1', { props: { items: [I('Shield', '50.00')] } })] },
    { ...base('qa_empty_acts', 'QA Empty Acts'), acts: [{ name: 'Act 1', scenes: [] }], scenes: [S('Old Scene 1', { props: { items: [I('Book', '12.00')] } })] },
    { ...base('qa_no_scenes', 'QA No Scenes') },
    { ...base('qa_zero_costs', 'QA Zero Costs'), acts: [{ name: 'Act 1', scenes: [S('Scene 1', { props: { items: [I('Chair', '0')] } }), S('Scene 2', { set: { pieces: [I('Door', '')] } })] }] },
    { ...base('qa_fresh_empty', 'QA Fresh Empty') }
  ];
  let prods, budgets;
  try { prods = JSON.parse(localStorage.getItem('showsuite_productions') || '[]'); budgets = JSON.parse(localStorage.getItem('showsuite_production_budgets') || '{}'); }
  catch { return console.error('A key is unreadable. Run qa.restore() and reload first.'); }
  if (!Array.isArray(prods) || !budgets || typeof budgets !== 'object' || Array.isArray(budgets)) return console.error('Wrong shape. Run qa.restore() first.');
  prods = prods.filter(p => !String(p.id).startsWith('qa_')).concat(qaProds);
  Object.keys(budgets).filter(k => k.startsWith('qa_')).forEach(k => delete budgets[k]);
  const depts = ['lighting','sound','wardrobe','props','set','marketing','venue','cast','crew','other'];
  budgets.qa_no_scenes = { totalBudget: 500, departments: Object.fromEntries(depts.map(d => [d, { allocated: 0, spent: 0, items: [] }])), revenue: { ticketSales: 0, donations: 0, grants: 0, sponsorships: 0, other: 0 }, notes: '', lastUpdated: now };
  budgets.qa_no_scenes.departments.props = { allocated: 100, spent: 7, items: [] };
  localStorage.setItem('showsuite_productions', JSON.stringify(prods));
  localStorage.setItem('showsuite_production_budgets', JSON.stringify(budgets));
  console.log('Seeded 8 QA productions. Reload, then paste Step 0 again.');
})();
```

"Reseed" below means: run Step 1, reload, paste Step 0. Do not reload or change screens while `showsuite_productions` is corrupted: Productions and Financial read it without protection and may go blank (outside this ticket). Restore it first.

### Expected figures for the seeded productions

| Production | Lighting | Sound | Wardrobe | Props | Set | Header Spent | Sync Costs message |
|---|---|---|---|---|---|---|---|
| QA Acts Basic | 14.50 | 0 | 0 | 25.00 | 0 | 39.50 | C1b |
| QA Two Acts | 4.75 | 50.00 | 49.99 | 0.30 | 150.10 | 255.14 | C1a, "3 scenes" |
| QA Flat Only | 2.50 | 0 | 0 | 20.00 | 0 | 22.50 | C1a, "3 scenes" |
| QA Mixed Shapes | 0 | 0 | 0 | 20.00 (never 50 or 70) | 0 | 20.00 | C1b |
| QA Empty Acts | 0 | 0 | 0 | 12.00 | 0 | 12.00 | C1b |
| QA No Scenes | 0 | 0 | 0 | 7.00 (seeded, untouched) | 0 | 7.00 | C1c |
| QA Zero Costs | 0 | 0 | 0 | 0 | 0 | 0 | C1c |
| QA Fresh Empty | 0 | 0 | 0 | 0 | 0 | 0 | C1c |

Judge figures to the cent. "$39.5" for 39.50 is today's formatting (owned by "Money displays without two decimal places") and is not a failure. "$39.49", "$0.31" or "$0.30000000000000004" is.

## Run These First (most likely to break)

- **Guard, byte-for-byte (G1 to G9).** One `FAIL budgets CHANGED` means real users can lose every production's budget. Stop and report.
- **Must not happen, pass or fail (Business Rules 19 and 20).** G4 (tabs blank after typing a total under the guard), M9 and G7 (one production's figures, items or allocations showing on another). From reading the code before the fix, both were likely. Any occurrence is a failure, not an observation.
- **Delete under the guard (G11).** Delete stops before it tries to save, so a build that checks only the save result still shows "Budget item deleted". C4 must show.
- **Silent refresh (G5, G6, G11, P1).** Adding, deleting and applying a template all refresh the screen, and that refresh runs the sync. Under the guard it would naturally raise C3, and with unreadable production data C2. Neither may appear.
- **T10, which toast renders.** Every message check depends on it.

## Happy Path

| # | What to do | What should happen |
|---|---|---|
| H1 | Reseed. Productions, click **Budget** on QA Acts Basic. Do not click Sync Costs. | Header Spent 39.50. Departments tab: Props spent 25.00, Lighting spent 14.50. `qa.toasts()` is empty (open is silent). |
| H2 | Overview tab, click **Sync Costs**. | Exactly one toast: C1b "Synced costs from 1 scene.", success colour, no emoji. Figures unchanged. |
| H3 | Close. In the Props department for QA Acts Basic, change Lantern's cost to 30.00 and save it there. Reopen the budget, click Sync Costs. | Props spent 30.00, header Spent 44.50, one C1b. |
| H4 | Open the Props department view for QA Acts Basic. | Its budget panel shows Props spent $30.00, same as the Production Budget. |
| H5 | Open QA Two Acts budget, check the Departments tab, then Sync Costs. | Lighting 4.75, Sound 50.00, Wardrobe 49.99, Props exactly 0.30, Set 150.10, header 255.14 (never 255.13 or 255.15). One toast: "Synced costs from 3 scenes.", success colour. |
| H6 | Reseed. QA Acts Basic, Departments tab, select Props, **+ Add Item**: description "QA rental", actual cost 100. Submit. Then Overview, Sync Costs. Then change one Revenue tab field and leave it. | Add shows exactly one toast, "Budget item added", and no sync message. After Sync Costs: Props spent 125.00 (one C1b). Revenue edit: no toast at all. ⚠️ Between the add and the sync, Props shows 100.00 (line items only): today's behavior, not a failure. |
| H7 | Same budget: Delete on "QA rental", Cancel the prompt. Then Delete again and confirm. | Cancel: no toast, row stays. Confirm: exactly one toast, "Budget item deleted", no sync message. Row gone, and still gone after reload. |
| H8 | Overview, type 1000 in Total Budget Amount, Tab away. Departments, **⚡ Auto Allocate ▾**, choose "Evenly". Reload and reopen. | Exactly one toast, `Applied "Evenly" template`, success colour. No sync message. Allocations still there after reload. |
| H9 | **Save & Close**, opened from Productions. Then open it from Financial, "Production Budgets", "Manage →", and Save & Close again. | Budget closes each time. Today's toasts unchanged: from Productions "Budget saved" twice; from Financial "Budget saved" and "Budget updated". No sync message. |

## Edge Cases

### Scene source and money

| # | Scenario | What should happen |
|---|---|---|
| M1 | Open, then Sync Costs, on QA Flat Only, QA Mixed Shapes and QA Empty Acts. | Figures and messages match the expected table. Mixed Shapes Props is 20.00, never 50.00 or 70.00. No toast on any open. |
| M4 | QA No Scenes: `qa.budget('qa_no_scenes').departments.props` before, then open the budget, Sync Costs, and run it again. | Opens with no error and no toast. Props spent stays 7.00, allocated 100.00, total 500. Sync shows C1c in info colour, not success colour. |
| M5 | QA Zero Costs: open, then Sync Costs. | All five departments 0. No toast on open. Sync shows C1c, info colour, never success or error. |
| M7 | Scene data untouched: `qa.snap()`, open QA Two Acts, Sync Costs twice, close, `qa.check()`. Do not touch Royalties or Break-Even (they save to the production). | `PASS productions byte-for-byte unchanged`. Scene Builder and department views show the same items and costs. |
| M8 | After syncing QA Two Acts: Financial, "Production Budgets" tab; Super Admin dashboard budget widget. | QA Two Acts Spent 255.14 in both. |
| M9 | **Must not happen.** Reseed (fresh session). Open QA Acts Basic budget (Spent 39.50), Close. Without reloading, open QA Fresh Empty. Check header, Departments tab, then `qa.budget('qa_fresh_empty')`. | Spent 0 in the header, on every department card and in storage. Pass only if no 14.50, 25.00 or 39.50 appears anywhere. Any of them is a failure. |
| M10 | Production not found: open QA Acts Basic. Console: `localStorage.setItem(qa.P, JSON.stringify(JSON.parse(localStorage.getItem(qa.P)).filter(p => p.id !== 'qa_acts_basic'))); qa.snap()`. Click Sync Costs. Then reseed. | No toast. Figures unchanged. `qa.check()` budgets PASS. |

### Unreadable saved budget data (guard and C4)

Setup for G1 to G9: reseed, go to Productions, run `qa.corruptB('{broken')` (it takes the snapshot). Run `qa.check()` after every row and `qa.toasts()` after every click. In every row, "budgets PASS" and "no sync message unless stated" are part of the expected result.

| # | Scenario | What should happen |
|---|---|---|
| G1 | Click **Budget** on QA Acts Basic. | Exactly one toast: C3, error colour. Screen shows $0 defaults (expected in this state). Budgets PASS. |
| G2 | Overview, click Sync Costs. | Exactly one toast: C3. No success or info toast. Budgets PASS. |
| G3 | Field edits: switch Allocation mode to "$ Based", type 1000 in a department's dollar input, Tab away; move one slider; change a Revenue field; edit a line item through the console (no edit control exists): `budgetService.updateBudgetItem('qa_acts_basic','props','x',{actualCost:5})`. | Budgets PASS after each. No toast after any of them (no new message for field edits in this ticket, and no C3 from the refresh). |
| G4 | **Must not happen.** Overview, type 1000 in Total Budget Amount, Tab away. Open Departments, then Revenue. Repeat using the keyboard only (Tab, Enter, Space). | No toast. Departments shows every department card, the **⚡ Auto Allocate ▾** button, and the Props line items panel with **+ Add Item**. Revenue shows its fields. Both reachable and operable by mouse and keyboard. Any blank, white or partial tab is a failure. Budgets PASS. |
| G5 | Straight after G4: **⚡ Auto Allocate ▾**, choose "Evenly". Then choose any template again. Then type 1000 again, Tab away, and choose "Musical". | "Evenly": exactly one toast, C4 main line, error colour. No `Applied "Evenly" template`, no sync message. The screen then shows the stored state: total back to $0, every allocation $0, no even split. Second click: today's warning "Set a total budget first" and no C4. "Musical": same as "Evenly". Budgets PASS. |
| G6 | Departments, Props, **+ Add Item**: description "QA guard item", actual cost 10.00. Submit. | Form closes. Exactly one toast: C4 main line. No "Budget item added", no sync message. "QA guard item" does not appear in the list. Budgets PASS. |
| G7 | **Must not happen.** Straight after G5 and G6, click Close. Without reloading, open QA Fresh Empty's budget, then its Departments tab. | One toast on open: C3. No "QA guard item", no non-zero allocation, Spent $0 everywhere. Any trace of QA Acts Basic's actions is a failure. Budgets PASS. |
| G8 | Close, then open QA Acts Basic from Productions and click **Save & Close**. Repeat from Financial, "Production Budgets", "Manage →". Keyboard pass: Tab to Save & Close, press Enter; compare with Tab to Close, Enter. | Each time: exactly one toast after the click, C4 main line. No "Budget saved", no "Budget updated", no sync message. The budget closes. Focus lands in the same place as after Close, no trap. Budgets PASS. |
| G9 | Other writers: open the Props department view for QA Acts Basic; then Financial, "Production Budgets"; then the Super Admin dashboard. | No crash, no blank screen. Budgets PASS after each. |
| G10 | Repeat G1, G2, G4, G5 ("Evenly" only), G6 and G8 (Productions entry only) with `qa.corruptB('[]')`, then with `qa.corruptB('42')`. Then G1 and G2 with `qa.corruptB('null')`. | Same results as with `{broken`. ⚠️ `null` is treated as "parses but is not a set of budgets". |
| G11 | Delete under the guard, then the guard lifts. Reseed. Open QA Acts Basic, add Props item "QA delete me", actual 5.00 ("Budget item added"). Run `qa.stash(); qa.corruptB('{broken')` without closing the budget. Delete "QA delete me", Cancel. Delete again, confirm. `qa.check()`. Then `qa.unstash()`, reload, paste Step 0, reopen QA Acts Basic. Add "QA after restore", actual 10.00. Reload, reopen. | Cancel: no toast. Confirm: exactly one toast, C4 main line. No "Budget item deleted", no sync message. Budgets PASS. ⚠️ The row may vanish from view after the refresh (accepted mid-session case in the ticket); not a failure. After unstash: no error toast on open, "QA delete me" is still listed, "QA guard item" is not. "QA after restore" shows "Budget item added" and is still there after reload. |
| G12 | First use: `localStorage.removeItem(qa.B)`, reload, paste Step 0, open QA Acts Basic. | No toast. Spent 39.50. `qa.budget('qa_acts_basic')` returns an object. |

### Browser storage full (throwaway browser profile only)

Never run `qa.fill()` in your everyday profile. Use a new browser profile (or a fresh guest window), pass the access check as usual, then: Step 0, Step 1, reload, Step 0. Open QA Acts Basic, type 1000 in Total Budget Amount and Tab away (this saves normally). Note the Departments figures and run `qa.budget('qa_acts_basic')`. Then `qa.fill()`.

| # | Scenario | What should happen |
|---|---|---|
| F1 | **⚡ Auto Allocate ▾**, choose "Evenly". | Exactly one toast: C4 fallback "Couldn't save your budget changes. Nothing was changed.", error colour. Never the main "Couldn't read" line, never `Applied "Evenly" template`, no sync message. Screen shows the allocations noted before the click and matches `qa.budget('qa_acts_basic')`. ⚠️ If the screen matches storage but one department did save, that is the carried assumption on partial template saves, not a failure. |
| F2 | Props, **+ Add Item**: "QA full item", actual 10.00. | Exactly one toast: C4 fallback. No "Budget item added", no sync message. "QA full item" is not listed and not in `qa.budget('qa_acts_basic')`. |
| F3 | Clean up: `qa.unfill()`, then close the throwaway profile. | Filler removed. |

### Unreadable production data

| # | Scenario | What should happen |
|---|---|---|
| P1 | Reseed. Open QA Acts Basic (39.50). Run `qa.corruptP('{broken')`, click Sync Costs, `qa.check()`. Then, still on the budget, **+ Add Item** on Props ("QA p item", 1.00). Then `qa.restore()` and reseed before anything else. | Sync: exactly one toast, C2, error colour. No success or info. Figures stay 39.50. Budgets PASS. Add: exactly one toast, "Budget item added". No C2 from the refresh that follows. |
| P2 | C2 on open: on Productions with cards showing, `qa.corruptP('{broken')`, then click **Budget** on QA Acts Basic (do not reload). Restore afterwards. | One toast on open: C2. Figures are the saved ones. Budgets PASS. |
| P3 | Both unreadable: open QA Acts Basic, then `localStorage.setItem(qa.B,'{broken'); qa.corruptP('{broken')`. Click Sync Costs. Restore afterwards. | Exactly one toast: C3. No C2. Both keys PASS. |

### Messages and permissions

| # | Scenario | What should happen |
|---|---|---|
| T1 | Valid data: open each seeded production's budget once. | No toast on any open. |
| T4 | Click Sync Costs three times quickly on QA Acts Basic. | Three toasts, each C1b. Never two for one click. |
| T10 | Which toast renders: click Sync Costs on any budget. | Plain coloured box top right, no icon, no close button, gone after about 3 seconds (the `index.html` fallback), matching `build-notes.md`. If a different toast renders, the toast log stays empty: report it, then judge type by the toast's icon and label. |
| R1 | Permissions unchanged. Valid data. Set role to `accounting_manager`, reload, paste Step 0. Financial, "Production Budgets", "Manage →" on QA Acts Basic. Add a Props item and delete it. Then set role to `board_member` and repeat from Productions, **Budget**. | For both roles: **+ Add Item** and Delete are visible and work ("Budget item added", "Budget item deleted"), and Sync Costs, Save & Close and **⚡ Auto Allocate ▾** are visible, as before. |
| R2 | Set role to `props`, reload. Productions. | Production cards show no **Budget** button, as before. Restore role `admin` afterwards. |

## Accessibility

| # | Check | Pass looks like |
|---|---|---|
| A1 | Keyboard: Tab to Sync Costs, press Enter. Then `document.activeElement.textContent` in the console. | One toast. Focus is still on Sync Costs. |
| A2 | Keyboard under the guard (covered in G4, G8): after the refused template in G5 and the refused add in G6, press Tab. | Focus moves to a visible control on the budget screen. No trap, no focus lost behind the toast. Where it lands matches today's success path. |
| A3 | Read C2, C3, both C4 lines and C1c with colour ignored. | Every error starts with "Couldn't". C1c does not read as success. |
| A4 | Error toast colour from the log for C2, C3, C4. | `rgb(220, 38, 38)` with white text (4.83:1, passes). |
| A5 | 200% browser zoom: trigger C1c and C4; repeat G4 at 200%. | Full message text readable and wrapped. Departments and Revenue tabs usable, nothing cut off. |
| A6 | Do not fail on: toasts not announced, success contrast 3.30:1, 3 second timeout, motion. | Accepted under D6, owned by "Toast messages signal type by colour alone and are not announced". |

## Regression Recheck

- Valid data: total budget, department allocation in all three Allocation modes and Revenue fields save and survive a reload, with no toast after any of them.
- Royalties & Licensing and Break-Even edits still save (they write to the production, not the budget).
- Demo productions open their budget with no error and no toast on open.
- Lighting, Props and Set Design department views show the synced spent in their budget panels.
- Financial "Production Budgets" list: Spent column and On Track, Warning, Over Budget badges match the Production Budget.
- Scene Builder: adding, editing and deleting scenes unaffected.

## Communications Check

In-app toasts only. Verify: C1a, C1b and C1c after Sync Costs (H2, H5, M1 to M5); C2 and C3 on open and after Sync Costs (G1, G2, P1 to P3); C4 main line after a refused Save & Close, template, add or delete, one per click, with no parent "Budget saved" or "Budget updated" (G5, G6, G8, G11); C4 fallback only for storage full (F1, F2); no sync message from any refresh (H6 to H8, G3, G5, G6, G11, P1); success messages unchanged when nothing is refused (H6 to H9). No email, SMS, push or scheduled sends to test.

## Not Testable from UI

- Editing a line item: no edit control exists. G3 uses the console call.
- A role that can open the budget without edit rights: from reading the code, every role that sees the **Budget** button or the Financial tab is on the edit list, so no such role reaches the budget today. R1 covers the roles that can.
- C4 fallback on delete: deleting makes the stored data smaller, so full storage cannot refuse it.
- C1a fallback "Synced scene costs.": only reachable if `build-notes.md` records a case where the count cannot be worked out.
- Save & Close after a storage-full refusal on an earlier edit, and the mid-session "your changes weren't saved" overstatement: carried assumptions on "Unreadable budget data may be overwritten with a blank budget", not tested here.
- Whether real user data holds flat-only or mixed productions (ticket gap): covered by sample data only.

## Build Differences to Verify

`build-notes.md` does not exist yet. When it does, check before the run:
- Which `window.showToast` rendered on the Production Budget (T10 must match).
- What caused the G4 and M9 failures before the fix (brief rule 35). Rerun G4, G7 and M9 against whatever changed.
- How the screen learns the guard's recorded failed read (D18). If the build checks the save result instead, expect G11 to fail.
- Any other difference from the brief gets its own row here before the run.

## Retest Burden

High (about 40 criteria, one developer). Full run about 60 minutes with the snippets, plus about 10 minutes for the storage-full profile.
- Any change to how budget data is loaded, saved or defaulted: full plan.
- Change to message selection or the refresh only: H2, H6 to H9, M4, M5, G1, G2, G5, G6, G8, G11, P1 to P3, T4 (about 20 minutes).
- Change to the scene source only: H1 to H5, M1 to M9.
- Any other retest: the smoke subset at the top.

## Assumptions and findings

For "Unreadable budget data may be overwritten with a blank budget" (scope frozen, D14), already carried in the ticket and not tested here as failures:
- ⚠️ Assumption: allocating a donation while the guard is active saves the allocation on the donation but not the budget's donation revenue.
- ⚠️ Assumption: while the guard is active, the Props, Lighting and Set Design budget panels, the Financial list and the dashboard widget show $0 defaults.

No new findings on this pass.

For this plan:
- ⚠️ Assumption: Lighting costs are seeded through the console because a fixture cost field in the Lighting view was not confirmed. Props costs are also tested through the UI (H3).
- ⚠️ Assumption: `qa.fill()` fills storage to the last character, so any save that grows the stored data is refused. F1 and F2 rely on the template and the add making the data larger.
