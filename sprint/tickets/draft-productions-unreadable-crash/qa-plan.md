# Test Plan: App goes to a black screen when saved productions can't be read

**Scope:** While the saved productions data can't be read, the app opens on every page with a working sidebar, screens that need productions show the recovery message (C1, full for staff and limited for actors and donors), any other display failure shows C2, the damaged data is never overwritten, and the download hands over an exact copy.
**Lane:** Bug (severity High)
**Built from ticket version:** Requirements current as of 2026-12-14. Reflects all decisions through 2026-12-14 (D1 to D5, Business Rules 1 to 12, copy C1 to C5).
**Where:** the real app on branch `ticket/productions-unreadable-crash`, in the **Banquo QA** Chrome profile, with DevTools open. Prototype skipped.
**Assumptions / Gaps:** listed at the end. Nothing blocks the run.

**Smoke subset for retests:** Setup, H1, H2, H3, H4, H6, H7, E4, E6, V1, G1, A1, R1 (about 25 minutes). Run the full plan on the first pass (about 85 minutes, plus about 10 minutes in a Guest window for E3 and R2).

## Messages under test

The helper `qa.surface()` (Setup, Step 1) compares the screen with these word for word, so you don't have to read them letter by letter.

**C1 heading**
> Couldn't read the saved productions

**C1 paragraph 1** (every version)
> This screen needs them, so it can't be shown. Nothing was changed or deleted.

**C1 paragraph 2** (full version, staff screens)
> Download a copy of the productions data first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.

**C3** (limited version, in place of paragraph 2: actor portal, donor portal, or signed in as an actor)
> Let the person who manages Banquo for your theatre know. They'll need to restore the productions.

**C1 paragraph 3** (left out when the role is Actor)
> Screens that don't use productions still work from the sidebar.

**Buttons:** full version **Download Productions Data** (filled, primary) then **Try Again** (grey, secondary). Limited version and C2: **Try Again** only, filled.

**C1a** (green toast and status line after a download)
> Downloaded a copy of the productions data. Nothing in Banquo was changed.

**C1b** (red toast and status line when the download fails)
> Couldn't download the productions data. Nothing was changed.

**C4** (status line, Try Again while still damaged)
> Checked again and still couldn't read the saved productions. Nothing was changed.

**C2 heading and body**
> Couldn't show this screen

> Something went wrong while loading it. Try again, or use the sidebar to go to another screen.

**C2 body, signed in as an actor**
> Something went wrong while loading it. Try again.

**C5** (status line, Try Again on C2 and the screen fails again)
> Still couldn't show this screen. Other screens are still available from the sidebar.

**C5, signed in as an actor**
> Still couldn't show this screen.

**Downloaded file name format**
> banquo-productions-unreadable-YYYY-MM-DD-HHMM.txt

The date and time are your Mac's local date and 24-hour clock at the moment you press the button (for example `banquo-productions-unreadable-2026-12-14-1830.txt`).

"Damaged" below means `{broken` unless the row says otherwise. "Data PASS" means `qa.check()` prints `PASS productions byte-for-byte unchanged`. Any `FAIL productions CHANGED` is the most serious failure in this plan: stop and report it.

Toast colours as the toast log records them: success `rgb(22, 163, 74)`, error `rgb(220, 38, 38)`. Toasts vanish after about 3 seconds, so read them from `qa.toasts()`, not by eye.

## Setup

### Step 0: run the new build (once)

1. In Terminal, in the banquo-app folder: `git checkout ticket/productions-unreadable-crash`.
2. If the server from the budget run is still going, stop it with Ctrl+C. Start it again: `npx http-server . -p 8080`.
3. In the **Banquo QA** Chrome profile, open http://localhost:8080 and press **Cmd+Shift+R** (hard reload, so Chrome doesn't use old files).
4. Open DevTools (View > Developer > JavaScript Console). Type `typeof window.AppErrorBoundary` and press Enter. It must say `'function'`. If it says `'undefined'`, you're on the old build: repeat steps 1 to 3.
5. In the console, run `localStorage.setItem('showsuite_user_role','admin')`, then reload. The dashboard should show your productions as usual.

Stay in this one browser tab for the whole run. The backup lives in this tab only and is lost if you close it.

### Step 1: helpers (paste after every page load; reloading clears them)

Tip: save this once as a DevTools snippet (Sources tab > Snippets > **+ New snippet**, paste, name it `qa-productions`). After each reload, open it and press **Cmd+Enter** to run it.

The helpers only ever change these keys, and `qa.restore()` puts each one back exactly as it was (or removes it if it wasn't there): `showsuite_productions`, `showsuite_contacts`, `showsuite_user_role`, `showsuite_staff_contact_id`, `showsuite_actor_session`, `donor_session_id`, `scenestave_theme_mode`. They never touch any other key.

```js
window.qa = {
  P: 'showsuite_productions',
  KEYS: ['showsuite_productions', 'showsuite_contacts', 'showsuite_user_role', 'showsuite_staff_contact_id', 'showsuite_actor_session', 'donor_session_id', 'scenestave_theme_mode'],
  COPY: {
    c1h: "Couldn't read the saved productions",
    p1: "This screen needs them, so it can't be shown. Nothing was changed or deleted.",
    p2: "Download a copy of the productions data first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.",
    p3: "Screens that don't use productions still work from the sidebar.",
    c3: "Let the person who manages Banquo for your theatre know. They'll need to restore the productions.",
    c2h: "Couldn't show this screen",
    c2: "Something went wrong while loading it. Try again, or use the sidebar to go to another screen.",
    c2a: "Something went wrong while loading it. Try again.",
    c1a: "Downloaded a copy of the productions data. Nothing in Banquo was changed.",
    c1b: "Couldn't download the productions data. Nothing was changed.",
    c4: "Checked again and still couldn't read the saved productions. Nothing was changed.",
    c5: "Still couldn't show this screen. Other screens are still available from the sidebar.",
    c5a: "Still couldn't show this screen."
  },
  VARIANTS: {
    full: ['c1h', ['p1', 'p2', 'p3'], ['Download Productions Data (primary)', 'Try Again (secondary)']],
    limited: ['c1h', ['p1', 'c3', 'p3'], ['Try Again (primary)']],
    actor: ['c1h', ['p1', 'c3'], ['Try Again (primary)']],
    c2: ['c2h', ['c2'], ['Try Again (primary)']],
    c2actor: ['c2h', ['c2a'], ['Try Again (primary)']]
  },
  norm(t) { return (t || '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim(); },
  orig() { return JSON.parse(sessionStorage.getItem('pq_orig') || 'null'); },

  backup() {
    if (this.orig()) return console.warn('A backup already exists in this tab. Not overwritten.');
    if (window.productionsService && !productionsService.isReadable()) return console.error('Productions are unreadable right now. Not backed up. Put your saved copy back first.');
    const o = {}; this.KEYS.forEach(k => { o[k] = localStorage.getItem(k); });
    sessionStorage.setItem('pq_orig', JSON.stringify(o));
    console.log('Backed up ' + this.KEYS.length + ' keys (this tab only). Productions: ' + (o[this.P] === null ? 'none' : o[this.P].length + ' characters'));
  },
  restore() {
    const o = this.orig(); if (!o) return console.error('No backup in this tab. Nothing restored.');
    Object.entries(o).forEach(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v));
    const ok = Object.entries(o).every(([k, v]) => localStorage.getItem(k) === v);
    console.log(ok ? 'PASS restored byte-for-byte. Reload the page.' : 'FAIL restore did not match the backup');
  },
  fixP() {
    const o = this.orig(); if (!o) return console.error('No backup in this tab.');
    o[this.P] === null ? localStorage.removeItem(this.P) : localStorage.setItem(this.P, o[this.P]);
    console.log('Original productions put back byte-for-byte (nothing else changed).');
  },
  sameAsOriginal() { const ok = localStorage.getItem(this.P) === this.orig()?.[this.P]; console.log(ok ? 'PASS productions match the original' : 'FAIL productions differ from the original'); return ok; },
  damage(v) { localStorage.setItem(this.P, v); sessionStorage.setItem('pq_snap', v); console.log('Productions damaged with ' + v + ' (snapshot taken).'); },
  check() { const now = localStorage.getItem(this.P), was = sessionStorage.getItem('pq_snap'); const ok = now === was; console.log(ok ? 'PASS productions byte-for-byte unchanged' : 'FAIL productions CHANGED. Now starts: ' + String(now).slice(0, 60)); return ok; },
  removeContacts() { localStorage.removeItem('showsuite_contacts'); console.log('Saved contacts removed (qa.restore() puts them back).'); },
  go(path) { location.hash = '#' + path; },
  detail() { let id; try { id = JSON.parse(this.orig()[this.P])[0].id; } catch (e) {} if (!id) return console.error('No saved production to open.'); location.hash = '#/productions/' + id; },

  actorIn() {
    const a = (window.actorsService?.loadActors() || [])[0];
    if (!a) return console.error('No actors found. Skip the actor rows and report it.');
    localStorage.setItem('showsuite_actor_session', JSON.stringify({ actorId: a.id, token: 'qa', email: a.email || '', firstName: a.firstName || '', lastName: a.lastName || '', expiresAt: Date.now() + 3 * 3600000, createdAt: Date.now() }));
    console.log('Actor portal signed in as sample actor ' + a.firstName + ' for 3 hours.');
  },
  donorIn() {
    const d = (window.contactsService?.loadContacts() || []).find(c => c.isDonor);
    if (!d) return console.error('No donor contacts found. Skip the donor rows and report it.');
    window.donorAuthService.createSession(d.id);
    console.log('Donor portal signed in as sample donor ' + d.firstName + '.');
  },

  surface(v) {
    const s = document.querySelector('.recovery-surface');
    if (!s) { console.log('No recovery surface on screen.'); return null; }
    const n = t => this.norm(t), C = this.COPY, squash = t => n(t).replace(/\s/g, '');
    const got = {
      heading: n(s.querySelector('h2')?.textContent),
      paragraphs: [...s.querySelectorAll('p:not([role=status])')].map(p => n(p.textContent)),
      buttons: [...s.querySelectorAll('button')].map(b => n(b.textContent) + (b.classList.contains('btn-primary') ? ' (primary)' : ' (secondary)')),
      status: n(s.querySelector('[role=status]')?.textContent) || '(empty)'
    };
    console.log(got);
    const checks = [], alertEl = s.querySelector('[role=alert]'), px = el => el ? getComputedStyle(el).fontSize : 'missing';
    if (v) {
      const [h, ps, bs] = this.VARIANTS[v];
      checks.push(['heading matches ' + v, got.heading === C[h]]);
      checks.push(['body paragraphs match ' + v, JSON.stringify(got.paragraphs) === JSON.stringify(ps.map(k => C[k]))]);
      checks.push(['buttons match ' + v, JSON.stringify(got.buttons) === JSON.stringify(bs)]);
    }
    checks.push(['alert holds the heading and first paragraph only', !!alertEl && squash(alertEl.textContent) === squash(got.heading + got.paragraphs[0])]);
    checks.push(['status line present', !!s.querySelector('[role=status]')]);
    checks.push(['icon hidden from screen readers', !!s.querySelector('[aria-hidden="true"]')]);
    checks.push(['section named by its heading', document.getElementById(s.getAttribute('aria-labelledby')) === s.querySelector('h2')]);
    checks.push(['buttons at least 44px tall', [...s.querySelectorAll('button')].every(b => b.getBoundingClientRect().height >= 44)]);
    checks.push(['text sizes 20px heading, 16px body, 14px buttons and status', px(s.querySelector('h2')) === '20px' && [...s.querySelectorAll('p:not([role=status])')].every(p => px(p) === '16px') && [...s.querySelectorAll('button')].every(b => px(b) === '14px') && px(s.querySelector('[role=status]')) === '14px']);
    checks.push(['no technical error text on the page', !/QA forced failure|TypeError|SyntaxError|Unexpected token|JSON|undefined/.test(document.querySelector('main')?.innerText || '')]);
    checks.forEach(([name, ok]) => console.log((ok ? 'PASS ' : 'FAIL ') + name));
    return checks.every(c => c[1]);
  },
  focus() { const a = document.activeElement; console.log('Focus is on: ' + a.tagName + ' "' + this.norm(a.textContent).slice(0, 40) + '"'); return a.tagName; },

  watch() { window.__qaToasts = []; window.__qaObs?.disconnect(); window.__qaObs = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.style?.zIndex === '9999') window.__qaToasts.push({ text: n.textContent, colour: n.style.backgroundColor }); }))); window.__qaObs.observe(document.body, { childList: true }); },
  toasts() { console.table(window.__qaToasts); const out = window.__qaToasts.slice(); window.__qaToasts.length = 0; return out; },
  watchStatus() { window.__pqStatus = []; window.__pqStatusObs?.disconnect(); window.__pqStatusObs = new MutationObserver(ms => ms.forEach(m => { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el?.matches?.('.recovery-surface [role=status]')) window.__pqStatus.push(el.textContent || '(empty)'); })); window.__pqStatusObs.observe(document.body, { subtree: true, childList: true, characterData: true }); },
  statusLog() { console.log(window.__pqStatus); const out = window.__pqStatus.slice(); window.__pqStatus.length = 0; return out; },

  spyDownload() {
    if (!this._url) this._url = URL.createObjectURL; if (!this._click) this._click = HTMLAnchorElement.prototype.click;
    const self = this; self.downloads = [];
    URL.createObjectURL = function (b) { const r = { type: b.type }; self.downloads.push(r); b.text().then(t => { r.text = t; }); return self._url.call(URL, b); };
    HTMLAnchorElement.prototype.click = function () { const r = self.downloads[self.downloads.length - 1]; if (this.download && r && !r.name) r.name = this.download; return self._click.call(this); };
    console.log('Recording downloads.');
  },
  lastDownload() {
    const d = this.downloads?.[this.downloads.length - 1]; if (!d) return console.log('No download recorded. Run qa.spyDownload() before pressing the button.');
    const pad = x => String(x).padStart(2, '0'), t = new Date();
    console.log('File name: ' + d.name + (/^banquo-productions-unreadable-\d{4}-\d{2}-\d{2}-\d{4}\.txt$/.test(d.name || '') ? '  PASS format' : '  FAIL format'));
    console.log('Local time now: ' + t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()) + '-' + pad(t.getHours()) + pad(t.getMinutes()) + ' (the name should match this, or the minute before)');
    console.log('Type: ' + d.type + (d.type === 'text/plain' ? '  PASS' : '  FAIL'));
    console.log('Contents: ' + JSON.stringify(d.text) + (d.text === localStorage.getItem(this.P) ? '  PASS matches the stored value exactly' : '  FAIL differs from the stored value'));
  },
  breakDownload() { if (!this._url) this._url = URL.createObjectURL; URL.createObjectURL = () => { throw new Error('QA: file creation blocked on purpose'); }; console.log('File creation will fail until qa.fixDownload() or a reload.'); },
  fixDownload() { if (this._url) URL.createObjectURL = this._url; if (this._click) HTMLAnchorElement.prototype.click = this._click; console.log('Downloads back to normal (recording off).'); },
  makeBackupFile() {
    const o = this.orig(); if (!o || !o[this.P]) return console.error('No backed-up productions in this tab.');
    const file = JSON.stringify({ version: 'qa-restore-test', data: { productions: JSON.parse(o[this.P]) } });
    const url = (this._url || URL.createObjectURL).call(URL, new Blob([file], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'banquo-qa-restore-test.json'; document.body.appendChild(a); (this._click || a.click).call(a); a.remove();
    console.log('Saved banquo-qa-restore-test.json to Downloads. It holds only your backed-up productions.');
  },

  breakScreen(name) { this._broken = this._broken || {}; if (!(name in this._broken)) this._broken[name] = window[name]; window[name] = function QABrokenScreen() { throw new Error('QA forced failure'); }; console.log(name + ' will fail to display until qa.fixScreen() or a reload.'); },
  fixScreen() { Object.entries(this._broken || {}).forEach(([k, c]) => { window[k] = c; }); this._broken = {}; console.log('Screens put back.'); },

  tryWrites() {
    const s = window.productionsService;
    if (s.isReadable()) return console.error('Productions are readable. Not run (it would really save). Damage them first.');
    const out = {}, tries = {
      getAll: () => s.getAll(), getById: () => s.getById('qa_none'), getProductionById: () => s.getProductionById('qa_none'),
      create: () => s.create({ title: 'QA must not save', status: 'Planning' }), update: () => s.update('qa_none', { title: 'x' }),
      updateProduction: () => s.updateProduction('qa_none', { title: 'x' }), delete: () => s.delete('qa_none')
    };
    for (const [k, f] of Object.entries(tries)) { try { f(); out[k] = 'NOT refused'; } catch (e) { out[k] = 'refused'; } }
    console.table(out); this.check();
    return Object.values(out).every(r => r === 'refused');
  },
  forget() { ['pq_orig', 'pq_snap'].forEach(k => sessionStorage.removeItem(k)); console.log('QA backup cleared from this tab.'); }
};
qa.watch(); qa.watchStatus();
```

### Step 2: back up, make the restore test file, sign in the sample portals (once, with healthy data)

1. `qa.backup()`. It prints how many characters your productions hold. If it warns that a backup exists, that's fine: you already have one in this tab.
2. Extra safety: `copy(localStorage.getItem('showsuite_productions'))`, then paste into a new TextEdit file and save it as `banquo-productions-before-qa.txt`.
3. `qa.makeBackupFile()`. A file `banquo-qa-restore-test.json` lands in Downloads (used in H8).
4. `qa.donorIn()` and `qa.actorIn()`. Each prints the sample name it used.
5. Note your current theme (Settings > User Preferences shows 🌙 Dark or ☀️ Light). `qa.restore()` puts it back at the end anyway.

### At the very end

`qa.restore()`, reload, check the dashboard and Productions look like they did at the start, then `qa.forget()`.

## Run These First (most likely to break)

- **Nothing overwrites the damaged data (H1 to H9, E1 to E8).** One `FAIL productions CHANGED` means a real user can lose every production. Stop and report.
- **First-run sample data with contacts missing (E3).** Before the fix this replaced the damaged data with demo data at page load. Run it in a Guest window.
- **The productions service refuses every write (E6, E7).** `qa.tryWrites()` must show `refused` on every line for all three damaged values.
- **Status line and announcement carry over between pages (E9).** From reading the code, when one page with C1 leads to another page with C1, the card may stay in place and keep the earlier page's C4 status line and not announce again.
- **Focus after a failed Try Again on C2 (G1, A4).** From reading the code, the card is rebuilt after each failed retry, so focus may drop to the page body instead of staying on **Try Again**.
- **Download contents (H4, E2).** The file must hold the stored text exactly, with nothing added (no quotes, no line break).

## Happy Path

Admin role, damaged with `{broken` unless stated. After every row: `qa.check()` (Data PASS) and `qa.toasts()`.

| # | What to do | What should happen |
|---|---|---|
| H1 | `qa.damage('{broken')`. Go to the dashboard (`qa.go('/')`) and press **Cmd+R**. Paste Step 1. `qa.surface('full')`. | No black screen. Sidebar visible with all its links. The content area shows C1, full version: icon, heading, three paragraphs, **Download Productions Data** then **Try Again**, empty status line. No productions count and no "Active Productions" figure anywhere on the page. Every `qa.surface` line PASS. Data PASS. |
| H2 | Click **Productions** in the sidebar. Then Cmd+R and paste Step 1. | C1 full replaces the whole page. No production cards, no empty "no productions" state, no **Create New Production** button anywhere (`document.body.innerText.includes('New Production')` returns `false`). Data PASS. |
| H3 | Click **Contacts**, then **Settings**, then in Settings open **Data Management**. | Contacts shows your contacts as normal. Settings opens on Overview as normal. Data Management shows its cards, including **Restore from Backup**, **Restore Demo Data** and **Reset All Data**. No recovery card on any of them. Data PASS. |
| H4 | Back to **Productions**. `qa.spyDownload()`. Click **Download Productions Data**. Then `qa.lastDownload()`. Open Chrome's downloads (Cmd+Shift+J), then open the file in TextEdit. In Finder, select the file and press Cmd+I. | One toast: C1a, success colour. The status line under the buttons shows C1a. `qa.lastDownload()`: name format PASS, name matches local time now (or the minute before), type PASS, contents `"{broken"` PASS. TextEdit shows exactly `{broken` and nothing else. Finder Get Info says **7 bytes**. Data PASS. |
| H5 | Click **Download Productions Data** a second time. | A second file downloads (if it's in the same minute, Chrome names it `... (1).txt`; that's Chrome, not a failure). C1a toast again, status line still C1a. ⚠️ If Chrome asks to allow multiple downloads, click Allow; not a failure. Data PASS. |
| H6 | Click **Try Again**. Then click **Try Again** again. Then `qa.statusLog()`. | C1 stays. Nothing else on screen changes. Status line shows C4 after each press. `qa.statusLog()` shows the line was emptied and set again on the second press (it lists `(empty)` then the C4 text). No toast. Data PASS. |
| H7 | Recovery: `qa.fixP()`. Click **Try Again**. Then `qa.focus()`. | The Productions list appears with your productions, no recovery card, no leftover message. `qa.focus()` prints `MAIN`. Reload: everything normal. Click **Dashboard**, **Messages**, **Calendar**, **Financial**: all normal. |
| H8 | Create, edit and delete after recovery. On Productions, **Create New Production**: title "QA Recovery Test", fill the required fields, save. Edit its title to "QA Recovery Test 2". Delete it in the console (no delete button exists): `productionsService.delete(productionsService.getAll().find(p => p.title === 'QA Recovery Test 2').id)`. Reload. | Create and edit show as today and survive a reload. After the delete and reload, "QA Recovery Test 2" is gone and your other productions are still there. |
| H9 | Restore from Backup while damaged. `qa.damage('{broken')`. Settings, **Data Management**, **📂 Select Backup File** under Restore from Backup. Click OK on the warning. Choose `banquo-qa-restore-test.json` from Downloads. | The existing warning appears first. Then "Backup restored. The page will reload now." and the page reloads. Dashboard and Productions show your productions. Paste Step 1, then `qa.sameAsOriginal()`: PASS. |

## Edge Cases

### E1: every page while damaged

`qa.damage('{broken')` first. For each row: go there, press **Cmd+R**, wait for the page, then paste Step 1 only where the row runs a helper. Finish with `qa.check()` (Data PASS) and `qa.toasts()` (empty).

| # | Page and how to get there | What should happen |
|---|---|---|
| E1a | Dashboard: `qa.go('/')` | C1 full. Sidebar works. |
| E1b | Productions: sidebar **Productions** | C1 full, no **Create New Production**. |
| E1c | A production's detail page: `qa.detail()` | C1 full in place of Scene Builder. Sidebar works. |
| E1d | Calendar: sidebar **Calendar** | C1 full. |
| E1e | Messages: sidebar **Messages** | C1 full. |
| E1f | Financial: sidebar **Financial** | Opens on Overview with its normal content (⚠️ Overview doesn't use productions). Click the **Production Budgets** tab: C1 full replaces the Financial page, with no raw error text, no "Go to Dashboard" button and no "Your data is unchanged" line. `qa.surface('full')` all PASS. |
| E1g | Contacts and Settings | Normal content (as H3). |
| E1h | Donor portal: sidebar **Donor Portal** (donor signed in at Step 2) | C1 **limited**: heading, paragraph 1, C3, the sidebar paragraph, **Try Again** only (filled). No download button and no restore pointer. `qa.surface('limited')` all PASS. Sidebar works. |
| E1i | Actor portal as admin: `qa.go('/actor-portal')` (actor signed in at Step 2) | C1 limited, same as E1h, with the app sidebar visible. `qa.surface('limited')` all PASS. |
| E1j | Department dashboard. Settings, **User Role (Testing)**: choose **Props Manager**. Under "Viewing as", choose **🧪 Test Manager (all departments)**. | The app moves to the department dashboard: C1 **full** with **Download Productions Data**. `qa.surface('full')` all PASS. Settings still worked while damaged. |
| E1k | Board member. Settings, User Role: **Board Member**. Click **Dashboard** in the sidebar. | C1 full. |
| E1l | Signed in as an actor. Settings, User Role: **Actor**. | The app moves to the actor portal. No app sidebar. The banner "You are previewing the Actor Portal." with **← Exit to Banquo** stays at the top. The card replaces the whole portal (no portal sidebar either): heading, paragraph 1, C3, **Try Again** only. No sidebar paragraph. `qa.surface('actor')` all PASS. Click **Try Again**: C4. |
| E1m | From E1l, click **← Exit to Banquo**. | Role is admin again. Dashboard shows C1 full with the sidebar. Data PASS. |

### Other edge cases

| # | Scenario | What should happen |
|---|---|---|
| E2 | Other damaged values. `qa.damage('{}')`, then repeat E1a, E1b, E1c, E1e, E1f (Production Budgets tab), E1h and E1i, then H4 (download) and H6 (Try Again). Then all of it again with `qa.damage('42')`. | Same screens as with `{broken`. Download: `qa.lastDownload()` contents `"{}"` (then `"42"`) PASS, and Finder says **2 bytes** each time. Data PASS after every row. |
| E3 | **First-run sample data never replaces damaged data** (Guest window only). Chrome profile menu > **Guest**. Open http://localhost:8080, pass the access check, let the app load (R2 is this first load). Paste Step 1, `qa.backup()`, `qa.removeContacts()`, `qa.damage('{broken')`. Reload. Paste Step 1. `qa.check()`. Then `localStorage.getItem('showsuite_contacts')`. Repeat from `qa.damage` with `{}` and `42`. | Data PASS each time. The console shows the warning "Saved productions could not be read. Skipping first-run sample data so nothing is overwritten." The dashboard shows C1 full. Contacts stays `null` (the first-run seed is skipped as a whole). Keep the Guest window open for E3b. |
| E3b | Deliberate replacements still work (Guest window, still damaged). Settings, Data Management, **🔄 Restore Demo Data**, confirm. Then `qa.damage('{broken')` again, reload, Settings, Data Management, **🗑 Reset All Data**, confirm every prompt. Close the Guest window when done (that deletes everything in it). | Restore Demo Data replaces the damaged data after its confirmation, exactly as today: the dashboard and Productions show the demo productions, no recovery card. Reset All Data clears data after its confirmations, as today. Never run these two in the Banquo QA profile. |
| E4 | **C1b, download fails.** Banquo QA profile, `qa.damage('{broken')`, Productions. `qa.breakDownload()`. Click **Download Productions Data**. Click it again. Then `qa.fixDownload()`. | No file downloads. One toast per click: C1b, error colour. Status line shows C1b. C1 stays as it was. Data PASS. After `qa.fixDownload()`, a click downloads again with C1a. |
| E5 | **Messages recovers.** Damaged, on **Messages** (C1 full). Click **Try Again** (C4). `qa.fixP()`. Click **Try Again**. `qa.focus()`. | First press: C4, nothing else changes. After `qa.fixP()`: Messages shows your conversations as normal, no recovery card, `qa.focus()` prints `MAIN`. |
| E6 | **The service refuses every write.** Damaged with `{broken`: `qa.tryWrites()`. Repeat after `qa.damage('{}')` and `qa.damage('42')`. | Every line says `refused`, the function returns `true`, and Data PASS each time. |
| E7 | **A write started before the damage is refused.** Healthy data (`qa.fixP()`, reload, paste Step 1). Productions, **Create New Production**, title "QA must not save", fill the required fields but don't save. In the console: `qa.damage('{broken')`. Click **Create Production**. | The form shows its existing error line "Failed to create production. Please try again." No success toast. "QA must not save" never appears. Data PASS. |
| E8 | **Scene Builder edit after the damage.** Healthy data, open any production's Scene Builder. `qa.damage('{broken')`. Rename a scene or add one. Then `qa.check()` and `qa.toasts()`. | Data PASS. No success toast. ⚠️ The change may still show on screen: that is Scene Builder's own save, left for the follow-up ticket. Record what you saw; not a failure here. Reload: C1 full on the production page. |
| E9 | **Status line on a new page.** Damaged. Role **Board Member** (Settings, User Role). Sidebar **Productions** (C1), click **Try Again** (C4 shows). Then sidebar **Dashboard**. `qa.surface('full')`. Repeat as admin: Productions, Try Again, then **Dashboard**. | On the new page the status line is empty (`status: '(empty)'`) and C1 is announced again (A5). ⚠️ From reading the code, the board member path may keep showing C4 from the Productions page. Report what you see. |
| E10 | **Settings sub-screen.** Damaged, admin. Settings, open **User Management** (Users) and start adding a user. | Settings either stays normal or the whole Settings page shows C1 full (accepted edge case). If C1 shows: click **Contacts**, then **Settings**: Settings opens on Overview and Data Management is reachable. Data PASS. |

### C2: a screen fails for another reason

Healthy data (`qa.fixP()`, reload, paste Step 1), admin role. Each forced failure lasts until `qa.fixScreen()` or a reload.

| # | Scenario | What should happen |
|---|---|---|
| G1 | Dashboard. `qa.breakScreen('BudgetDashboardWidget')`. Click **Contacts**, then **Dashboard**. `qa.surface('c2')`. Tab to **Try Again**, press Enter. `qa.surface()` and `qa.focus()`. Press Enter again. Then `qa.fixScreen()`, press **Try Again** once more, `qa.focus()`. | C2 in place of the dashboard: heading, body, **Try Again** only (filled), empty status line, sidebar works. No technical error text (no "QA forced failure"). `qa.surface('c2')` all PASS. After each failed Try Again: C2 stays, status line shows C5, and `qa.focus()` prints `BUTTON "Try Again"`. After the fix: the dashboard shows as normal and `qa.focus()` prints `MAIN`. |
| G2 | Sidebar resets the screen. `qa.breakScreen('BudgetDashboardWidget')`, Dashboard (C2), click **Try Again** (C5). Click **Contacts**, then **Dashboard**. `qa.fixScreen()`. Click **Contacts**, then **Dashboard**. | Contacts shows normally. Back on Dashboard: C2 with an empty status line (fresh attempt). After the fix and another round trip: the dashboard shows normally. |
| G3 | Financial uses the same card. `qa.breakScreen('FinancialFilters')`, then sidebar **Financial**. `qa.surface('c2')`. **Try Again**. `qa.fixScreen()`, **Try Again**. | C2 (not the old card): no raw error text, no "Go to Dashboard" button, no "Your data is unchanged" line, no violet "↺ Try Again". `qa.surface('c2')` all PASS. Try Again while broken: C5. After the fix: Financial shows, on its Overview tab. |
| G4 | Signed in as an actor. `qa.breakScreen('ActorSelfDashboard')`. Settings, User Role: **Actor**. `qa.surface('c2actor')`. **Try Again**. Then `qa.fixScreen()`, **Try Again**. Then **← Exit to Banquo**. | C2 replaces the whole portal, body "Something went wrong while loading it. Try again." (no sidebar sentence). Try Again while broken: status line "Still couldn't show this screen." only. After the fix: the actor portal shows. Exit returns to the admin dashboard. |
| G5 | Cause known wins. `qa.breakScreen('BudgetDashboardWidget')`, Dashboard (C2). `qa.damage('{broken')`. Click **Try Again**. `qa.surface('full')`. | The card switches to C1 full with an empty status line (not C2, not C5). Data PASS. Then `qa.fixScreen()` and `qa.fixP()`. |

### Roles and the limited version

| # | Scenario | What should happen |
|---|---|---|
| V1 | Smoke check of the limited version: damaged, admin, sidebar **Donor Portal**. | Same as E1h. No **Download Productions Data** and no "Restore from Backup" sentence anywhere on the page (`document.body.innerText.includes('Restore from Backup')` returns `false`). |
| V2 | Full version on every staff screen: Dashboard, Productions and Financial (Production Budgets tab) as admin; department dashboard as Props Manager (E1j). | Each shows **Download Productions Data** and paragraph 2. |
| V3 | Healthy data, no damage: Donor Portal and actor portal (admin) with the Step 2 sessions. | Both show their normal content, no recovery card. |

## Accessibility

| # | Check | Pass looks like |
|---|---|---|
| A1 | Keyboard only. Damaged, Productions, reload. Click the address bar, then press Tab repeatedly. Press Enter on **Download Productions Data**, then `qa.focus()`. Tab to **Try Again**, press Space, then `qa.focus()`. | Tab goes through the sidebar links first, then **Download Productions Data**, then **Try Again**. Headings and paragraphs are skipped. Each button shows a 2px pale yellow ring with a small gap when focused by keyboard (a mouse click shows no ring; that's expected). Download works by Enter (C1a), Try Again by Space (C4). Focus stays on the pressed button both times. No trap: Tab continues past the buttons. |
| A2 | Focus isn't moved when the card appears. Damaged, Contacts. Tab to the **Productions** sidebar link, press Enter, then `qa.focus()`. | C1 appears. Focus is still on the Productions link (`A "Productions"`). |
| A3 | Focus after recovery (covered in H7 and E5). | `MAIN`, and the next Tab goes into the page content. |
| A4 | Focus after a failed Try Again on C2 (covered in G1). | `BUTTON "Try Again"`, not `BODY`. |
| A5 | Screen reader. Turn on VoiceOver (Cmd+F5). Damaged, Productions, reload. Press **Try Again** twice. Press **Download Productions Data**. Repeat E9's page change. Then G1's failed Try Again. Turn VoiceOver off (Cmd+F5). | On load VoiceOver reads the C1 heading and "This screen needs them, so it can't be shown. Nothing was changed or deleted." Each Try Again press reads C4, the second press too. Download reads C1a. A new page with C1 reads the heading again. Failed C2 retry reads C5. It never reads the buttons or paragraph 2 as part of the alert. |
| A6 | Structure (every `qa.surface()` run). | All PASS: alert holds only the heading and first paragraph, status line present, icon hidden, section named by its heading, buttons at least 44px tall, three text sizes (20, 16, 14). |
| A7 | Light theme. Settings, User Preferences, **☀️ Light**. Damaged, Productions. Look at the card, then Tab to both buttons. Then **🌙 Dark** again. | Light grey card, dark heading and dark grey body text, easy to read. Focus ring is dark red with a small gap. **Download Productions Data**: violet with white text; **Try Again**: dark grey with white text. Nothing is shown by colour alone: the status line says what happened in words. Back in Dark: pale yellow ring. |
| A8 | Zoom. Damaged, Productions, press Cmd+Plus until Chrome shows 200%. Click Download. Then zoom to 400%. Cmd+0 to reset. | At 200% and 400%: no text cut off, the buttons stack when there isn't room, the status line text wraps and is fully readable, the page scrolls to reach everything. |
| A9 | Motion. | The card appears without any new animation (the toast's existing short fade is unchanged). |

## Regression Recheck

- **R1, healthy pages.** `qa.restore()`, reload, paste Step 1. Visit Dashboard, Productions, a production's Scene Builder, Calendar, Messages, Financial (every tab, including Production Budgets), Contacts, Settings and Data Management, Donor Portal and actor portal (admin), and the department dashboard as Props Manager with Test Manager. Each looks and works exactly as before this ticket. `qa.surface()` prints "No recovery surface on screen." on every one. `qa.toasts()` shows nothing new. Set the role back to Super Admin afterwards.
- **R2, first run.** In the Guest window from E3, before any helper: the app loads, the dashboard shows the demo productions, Productions lists them, no recovery card.
- **R3, create, edit, delete** (H8).
- **R4, budget ticket P1 to P3.** After this plan's final `qa.restore()` and a reload, run P1, P2 and P3 exactly as written in the plan for "Budget cost totals empty when scenes live under acts": paste that plan's Step 0 (it replaces this plan's helpers), its `qa.backup()`, Step 1 (reseed), reload, Step 0 again, then P1 to P3, then its `qa.restore()` and a reload. Expected results are that plan's, unchanged (C2 and C3 toasts on the Production Budget, budgets and productions PASS). ⚠️ In P1 to P3 the budget stays open on the Productions page while productions are damaged. If the Productions page and the open budget get replaced by C1 during those steps, report it: it would stop P1's last step.
- **R5, Financial with healthy data.** Switching between all six Financial tabs works as before; nothing about the page looks different.

## Communications Check

No outbound communications. Nothing is emailed, texted or sent. Verify only the on-screen messages: C1a and C1b as toasts and in the status line (H4, H5, E4), C4 (H6, E1l, E5), C5 (G1, G3, G4). No other success toast appears anywhere while the data is damaged (`qa.toasts()` after every row).

## Not Testable from UI

- Browser storage blocked entirely (some privacy settings): needs a blocked-storage browser setup, and other start-up reads outside this ticket may blank the app first. E4 covers C1b with the console trigger instead.
- Download when the stored value disappears between drawing the card and pressing the button: needs the key removed at that exact moment.
- Deleting a production: no delete control exists in the app. H8 and E6 use the console.
- Damage made in a second tab while this tab is open: E7 and E8 damage the data from the console of the same tab, which leaves storage in the same state.
- Production build (`index.production.html`): not deployed; the new script tag is there in the change, but the built app isn't run in this plan.
- A list that reads but holds one damaged entry, and damaged contacts, donations, campaigns or donor levels: out of scope (follow-up tickets).

## Build Differences to Verify

From `build-notes.md`:
- **Limited version keeps the sidebar paragraph** unless the role is Actor: E1h and E1i show three paragraphs, E1l shows two.
- **C5 only after a failed Try Again on C2.** If Try Again on C1 finds the data readable but the screen then fails for another reason, C2 shows with an empty status line. Check: damaged, Dashboard (C1). `qa.breakScreen('BudgetDashboardWidget')`, `qa.fixP()`, click **Try Again**. Expect C2 with an empty status line. Note where `qa.focus()` lands (record it; the spec doesn't say). Then `qa.fixScreen()`, **Try Again**: the dashboard shows.
- **First-run seed skipped as a whole** while productions are present but unreadable (E3: contacts stay `null`).
- **Financial uses the shared boundary** without the route details, so it works out the full or limited version from the stored role and the address. E1f and G3 cover it.
- **Icons:** 📂 on C1 and ⚠️ on C2, both hidden from screen readers (A6).

## Retest Burden

Moderate to high (about 30 criteria, one developer). Full run about 85 minutes with the snippets, plus about 10 minutes in the Guest window.
- Any change to `productionsService.js` or `dataInitializer.js`: E3, E6, E7, H1 to H9, plus the smoke subset.
- Any change to `AppRecovery.jsx` or the boundary in `App.jsx`: E1, E9, G1 to G5, V1, A1 to A8, plus the smoke subset.
- Any change to copy only: `qa.surface()` on one page per version (full, limited, actor, c2, c2actor), plus H4 to H6 for the status lines.
- Any other retest: the smoke subset at the top.

## Assumptions and findings

- ⚠️ Assumption: the build uses curly apostrophes (’) where the approved copy shows straight ones ('). The helper treats them as the same, so the words count as matching. The budget ticket's messages use straight apostrophes, so the two tickets differ in that one character.
- ⚠️ Assumption: Financial opening on its Overview tab with normal content while the data is damaged is correct, because Overview doesn't use productions (Business Rule 2). The Financial C1 check is on the Production Budgets tab.
- ⚠️ Assumption: the sample actor and donor sessions are made with `qa.actorIn()` and `qa.donorIn()`, because the demo actors have no passwords. Without a session, the actor portal shows its login screen and the donor portal its landing page, and neither reads productions.
- ⚠️ Assumption: on a new page that also shows C1, the status line should start empty (E9), matching the spec's "empty until a press" and "every sidebar link gets a fresh attempt".
- ⚠️ Assumption: a Scene Builder edit made after the damage may still show on screen though it wasn't saved (E8). It belongs to the follow-up ticket for the direct reads.
- ❓ Gap: there is no way to delete a production in the app, so the "deleting a production works" criterion is tested from the console (H8).
- Finding from code reading, to confirm in the run: E9 (status line and announcement may carry over between pages) and G1 or A4 (focus may drop after a failed C2 retry).
