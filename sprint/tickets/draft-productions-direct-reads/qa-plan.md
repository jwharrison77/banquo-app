# Test Plan: Screens that read saved productions on their own don't handle unreadable data

**Scope:** While the saved productions data can't be read, every save listed in Business Rule 2 writes nothing, says so once (C1, red pop-up and status line) and hands the screen to the recovery message; the display spots in Business Rule 4 and the **Manage** button show the recovery message with no C1 and no pop-up; and everything works exactly as before with healthy data.
**Lane:** Bug (severity Medium)
**Built from ticket version:** Requirements current as of 2026-12-15. Reflects all decisions through 2026-12-15 (D1 to D4, Business Rules 1 to 12, copy C1).
**Where:** the real app on branch `ticket/productions-direct-reads`, in the **Banquo QA** Chrome profile, with DevTools open. Prototype skipped.
**Assumptions / Gaps:** listed at the end. Nothing blocks the run.

**Smoke subset for retests:** Setup, S1, S4, S13, S18, S26, S29, S31, D2, D5, M1, B1, T1, A1, R1 (about 35 minutes). Full run about 2 hours, plus about 10 minutes in a Guest window for R3. A shorter 25 minute version is in `productions-direct-reads-quick-run.md` in the Banquo project folder.

## Messages under test

**C1, this ticket** (red pop-up and status line after a refused save, every role)
> Couldn't save your change because the saved productions couldn't be read. Nothing was changed.

Reused from "App goes to a black screen when saved productions can't be read", word for word (the helper compares them for you):

**Recovery heading**
> Couldn't read the saved productions

**Paragraph 1**
> This screen needs them, so it can't be shown. Nothing was changed or deleted.

**Paragraph 2** (full version, staff)
> Download a copy of the productions data first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.

**Limited version** (in place of paragraph 2: actor portal, donor portal, signed in as an actor)
> Let the person who manages Banquo for your theatre know. They'll need to restore the productions.

**Paragraph 3** (left out when the role is Actor)
> Screens that don't use productions still work from the sidebar.

**Try Again while still damaged** (status line)
> Checked again and still couldn't read the saved productions. Nothing was changed.

**After Download** (green pop-up and status line)
> Downloaded a copy of the productions data. Nothing in Banquo was changed.

**Buttons:** full version **Download Productions Data** (filled) then **Try Again** (grey). Limited version: **Try Again** only.

"Damaged" means `{broken` unless the row says otherwise. "Data PASS" means `qa.check()` prints `PASS productions byte-for-byte unchanged`. Any `FAIL productions CHANGED` is the most serious failure in this plan: stop and report it.

Pop-up colours as the helper records them: red `rgb(220, 38, 38)`, green `rgb(22, 163, 74)`. Pop-ups vanish after 3 seconds, so the helper reads them for you.

## Setup

### Step 0: run the new build (once)

1. After the sidebar focus and contrast runs, keep the server already running on port 8080. In a new Terminal tab in the banquo-app folder: `git fetch origin`, then `git checkout ticket/productions-direct-reads`. If git reports local changes would be overwritten, stop and report it. Start `npx http-server . -p 8080` only if nothing is running on 8080.
2. In the **Banquo QA** Chrome profile, open http://localhost:8080 and press **Cmd+Shift+R** (hard reload, so Chrome doesn't use old files).
3. Open the Console (**Cmd+Option+J**). If Chrome blocks your first paste, type `allow pasting`, press Enter, then paste again.
4. Type `typeof window.useProductionsRefusal` and press Enter. It must say `'function'`. If it says `'undefined'`, you're on the old build: repeat steps 1 and 2.
5. Run `localStorage.setItem('showsuite_user_role','admin')`, then reload. The dashboard shows your productions as usual.

Stay in this one browser tab for the whole run. The backup lives in this tab only and is lost if you close it.

### Step 1: helper (paste after every page load; reloading clears it)

This is the same `qa` helper you used for "App goes to a black screen when saved productions can't be read", with the same names (`qa.backup()`, `qa.damage()`, `qa.check()`, `qa.fixP()`, `qa.surface()`, `qa.focus()`, `qa.toasts()`, `qa.restore()`), plus a few new ones:

- `qa.seed()` adds one sample production, **QA Direct Reads**, with two acts, three scenes, two props, two costumes, two set pieces, two images, royalty and break-even settings that put it at risk, and your first sample actor cast as QA Witch.
- `qa.invite()` sends that sample actor a sample audition invitation for QA Direct Reads.
- `qa.makeCsv('props')` and `qa.makeCsv('wardrobe')` save small sample import files to Downloads.
- `qa.open()` opens QA Direct Reads.
- `qa.damageIn('{broken', 15)` damages the data 15 seconds from now, for the keyboard checks (so your hands can stay on the keyboard).
- `qa.refused('full')` checks everything a refused save must do in one go: the recovery message, C1 in the status line, exactly one red pop-up with C1, no green pop-up or "Saved", focus on the first button, and Data PASS. It ends with `ALL PASS` or `SOMETHING FAILED`.
- `qa.display('full')` checks a display spot or **Manage**: the recovery message, an empty status line, no pop-up, no C1 anywhere, and Data PASS. It also prints where focus is.
- `qa.fixP()` now puts back the healthy productions exactly as they were just before your last `qa.damage(...)`, so QA Direct Reads comes back too.

Tip: save it as a DevTools snippet (Sources tab > Snippets > **+ New snippet**, paste, name it `qa-direct-reads`). After each reload, open it and press **Cmd+Enter**.

The helper only ever changes these keys, and `qa.restore()` puts each one back exactly as it was (or removes it if it wasn't there): `showsuite_productions`, `showsuite_production_budgets`, `showsuite_contacts`, `showsuite_user_role`, `showsuite_staff_contact_id`, `showsuite_actor_session`, `donor_session_id`, `scenestave_theme_mode`, `scenestave_messages`, `calendar_events_qa_direct_reads`, `showsuite_active_department_tab`.

```js
window.qa = {
  P: 'showsuite_productions',
  ID: 'qa_direct_reads',
  KEYS: ['showsuite_productions', 'showsuite_production_budgets', 'showsuite_contacts', 'showsuite_user_role', 'showsuite_staff_contact_id', 'showsuite_actor_session', 'donor_session_id', 'scenestave_theme_mode', 'scenestave_messages', 'calendar_events_qa_direct_reads', 'showsuite_active_department_tab'],
  COPY: {
    save: "Couldn't save your change because the saved productions couldn't be read. Nothing was changed.",
    c1h: "Couldn't read the saved productions",
    p1: "This screen needs them, so it can't be shown. Nothing was changed or deleted.",
    p2: "Download a copy of the productions data first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.",
    p3: "Screens that don't use productions still work from the sidebar.",
    c3: "Let the person who manages Banquo for your theatre know. They'll need to restore the productions.",
    c2h: "Couldn't show this screen",
    c2: "Something went wrong while loading it. Try again, or use the sidebar to go to another screen.",
    c2a: "Something went wrong while loading it. Try again.",
    c1a: "Downloaded a copy of the productions data. Nothing in Banquo was changed.",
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
  RED: 'rgb(220, 38, 38)', GREEN: 'rgb(22, 163, 74)',
  norm(t) { return (t || '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim(); },
  orig() { return JSON.parse(sessionStorage.getItem('dr_orig') || 'null'); },
  readable() { return !window.productionsService || productionsService.isReadable(); },

  backup() {
    if (this.orig()) return console.warn('A backup already exists in this tab. Not overwritten.');
    if (!this.readable()) return console.error('Productions are unreadable right now. Not backed up. Put your saved copy back first.');
    const o = {}; this.KEYS.forEach(k => { o[k] = localStorage.getItem(k); });
    sessionStorage.setItem('dr_orig', JSON.stringify(o));
    console.log('Backed up ' + this.KEYS.length + ' keys (this tab only). Productions: ' + (o[this.P] === null ? 'none' : o[this.P].length + ' characters'));
  },
  restore() {
    const o = this.orig(); if (!o) return console.error('No backup in this tab. Nothing restored.');
    Object.entries(o).forEach(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v));
    sessionStorage.removeItem('dr_healthy');
    const ok = Object.entries(o).every(([k, v]) => localStorage.getItem(k) === v);
    console.log(ok ? 'PASS restored byte-for-byte. Reload the page.' : 'FAIL restore did not match the backup');
  },
  forget() { ['dr_orig', 'dr_snap', 'dr_healthy'].forEach(k => sessionStorage.removeItem(k)); console.log('QA backup cleared from this tab.'); },

  seed() {
    if (!this.orig()) return console.error('Run qa.backup() first, so qa.restore() can take the sample away again.');
    if (!this.readable()) return console.error('Productions are unreadable right now. Run qa.fixP() first.');
    const actor = (window.actorsService?.loadActors() || [])[0];
    if (!actor) console.warn('No actors found. Skip the actor rows and report it.');
    const now = new Date().toISOString();
    const S = (name, extra = {}) => ({ name, location: '', time: '', description: '', ...extra });
    const prop = (id, name, cost) => ({ id, name, description: '', category: '', quantity: 1, status: 'Needed', cost });
    const costume = (id, description) => ({ id, description, category: '', quantity: 1, status: 'Needed', cost: '' });
    const piece = (id, name) => ({ id, name, description: '', type: '', dimensions: '', materials: '' });
    const prod = {
      id: this.ID, title: 'QA Direct Reads', status: 'Planning', director: 'Sam Sample', venue: 'Sample Hall',
      startDate: '2027-03-01', endDate: '2027-03-21', description: 'QA sample data', createdAt: now, updatedAt: now,
      characters: actor ? [{ id: 'qa_char_1', name: 'QA Witch', actorId: actor.id }] : [],
      images: [
        { id: 'qa_img_1', url: 'https://example.com/qa-poster.jpg', category: 'poster', label: 'QA Poster', isPrimary: true },
        { id: 'qa_img_2', url: 'https://example.com/qa-rehearsal.jpg', category: 'rehearsal', label: 'QA Rehearsal', isPrimary: false }
      ],
      royalties: { seatingCapacity: 100, numberOfPerformances: 10, avgTicketPrice: 20, attendancePct: 50 },
      breakEven: { weeklyRunningCost: 5000, weeksInRunOverride: 3, capitalizationOverride: 10000 },
      acts: [
        { name: 'Act 1', scenes: [
          S('Scene 1', {
            props: { items: [prop('qa_prop_1', 'QA Lantern', '25.00'), prop('qa_prop_2', 'QA Letter', '')], notes: '' },
            wardrobe: { items: [costume('qa_cos_1', 'QA Cloak'), costume('qa_cos_2', 'QA Gloves')], notes: '' },
            set: { pieces: [piece('set_qa_1', 'QA Throne'), piece('set_qa_2', 'QA Door')] }
          }),
          S('Scene 2') ] },
        { name: 'Act 2', scenes: [S('Scene 3')] }
      ]
    };
    const all = productionsService.getAll().filter(p => p.id !== this.ID);
    localStorage.setItem(this.P, JSON.stringify([prod, ...all]));
    console.log('Added sample production "QA Direct Reads"' + (actor ? ', with sample actor ' + actor.firstName + ' cast as QA Witch' : '') + '. Reload, then paste the helper again.');
  },
  invite() {
    const a = (window.actorsService?.loadActors() || [])[0];
    if (!a || !window.messagesService) return console.error('No actor or no messages service. Skip the Messages row and report it.');
    messagesService.createThread({
      senderUser: { id: 'qa_director', name: 'Sam Sample', role: 'director' },
      recipientUsers: [{ id: a.id, name: ((a.firstName || '') + ' ' + (a.lastName || '')).trim(), role: 'actor' }],
      subject: 'Audition Invitation: QA Direct Reads',
      body: 'You have been invited to audition for QA Direct Reads.',
      productionId: this.ID, productionTitle: 'QA Direct Reads', messageType: 'audition_invitation',
      invitation: { productionId: this.ID, productionTitle: 'QA Direct Reads', slots: [{ date: '2027-02-01', time: '18:00', duration: 30 }], location: 'Sample Hall', notes: '', status: 'pending', respondedAt: null, acceptedSlot: null }
    });
    console.log('Sample audition invitation sent to ' + a.firstName + ' for QA Direct Reads.');
  },
  makeCsv(kind) {
    const w = kind === 'wardrobe';
    const csv = w ? 'Costume Description,Act,Scene,Status\nQA Imported Shawl,Act 1,1,Needed\n' : 'Prop Name,Act,Scene,Cost\nQA Imported Bell,Act 1,1,4.50\n';
    const name = w ? 'banquo-qa-costumes.csv' : 'banquo-qa-props.csv';
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    console.log('Saved ' + name + ' to Downloads (sample data only).');
  },

  clearLogs() { if (window.__qaToasts) window.__qaToasts.length = 0; if (window.__pqStatus) window.__pqStatus.length = 0; },
  damage(v) {
    const now = localStorage.getItem(this.P);
    if (this.readable()) sessionStorage.setItem('dr_healthy', now === null ? '__MISSING__' : now);
    localStorage.setItem(this.P, v); sessionStorage.setItem('dr_snap', v); this.clearLogs();
    console.log('Productions damaged with ' + v + '. Go back to the page (click the page, do not reload) and do the step.');
  },
  damageIn(v, seconds = 10) {
    console.log('Productions will be damaged with ' + v + ' in ' + seconds + ' seconds. Get the keyboard focus ready on the page now.');
    setTimeout(() => { this.damage(v); console.log('DAMAGED NOW. Press the key.'); }, seconds * 1000);
  },
  fixP() {
    let v = sessionStorage.getItem('dr_healthy');
    if (v === null) { const o = this.orig(); if (!o) return console.error('No healthy copy and no backup in this tab.'); v = o[this.P] === null ? '__MISSING__' : o[this.P]; }
    v === '__MISSING__' ? localStorage.removeItem(this.P) : localStorage.setItem(this.P, v);
    this.clearLogs();
    console.log('Healthy productions put back exactly as they were just before the damage. Now press Try Again (or reload).');
  },
  snap() { sessionStorage.setItem('dr_snap', localStorage.getItem(this.P)); this.clearLogs(); console.log('Snapshot taken of the productions as they are now.'); },
  check() { const now = localStorage.getItem(this.P), was = sessionStorage.getItem('dr_snap'); const ok = now === was; console.log(ok ? 'PASS productions byte-for-byte unchanged' : 'FAIL productions CHANGED. Now starts: ' + String(now).slice(0, 60)); return ok; },
  go(path) { location.hash = '#' + path; },
  open() { location.hash = '#/productions/' + this.ID; },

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
    checks.push(['only one recovery surface on the page', document.querySelectorAll('.recovery-surface').length === 1]);
    checks.push(['alert holds the heading and first paragraph only', !!alertEl && squash(alertEl.textContent) === squash(got.heading + got.paragraphs[0])]);
    checks.push(['status line present', !!s.querySelector('[role=status]')]);
    checks.push(['icon hidden from screen readers', !!s.querySelector('[aria-hidden="true"]')]);
    checks.push(['section named by its heading', document.getElementById(s.getAttribute('aria-labelledby')) === s.querySelector('h2')]);
    checks.push(['buttons at least 44px tall', [...s.querySelectorAll('button')].every(b => b.getBoundingClientRect().height >= 44)]);
    checks.push(['text sizes 20px heading, 16px body, 14px buttons and status', px(s.querySelector('h2')) === '20px' && [...s.querySelectorAll('p:not([role=status])')].every(p => px(p) === '16px') && [...s.querySelectorAll('button')].every(b => px(b) === '14px') && px(s.querySelector('[role=status]')) === '14px']);
    checks.push(['no technical error text on the page', !/QA forced failure|TypeError|SyntaxError|Unexpected token|JSON|undefined|could not be read/.test((document.querySelector('main') || document.body).innerText || '')]);
    checks.forEach(([name, ok]) => console.log((ok ? 'PASS ' : 'FAIL ') + name));
    return checks.every(c => c[1]);
  },
  refused(v = 'full') {
    const n = t => this.norm(t), msg = n(this.COPY.save);
    const surfaceOk = this.surface(v);
    const s = document.querySelector('.recovery-surface'), first = s?.querySelector('button');
    const toasts = (window.__qaToasts || []).splice(0);
    if (toasts.length) console.table(toasts);
    const checks = [
      ['status line shows the refused save message', !!s && n(s.querySelector('[role=status]')?.textContent) === msg],
      ['exactly one pop-up message (got ' + toasts.length + ')', toasts.length === 1],
      ['the pop-up is red and says the refused save message', toasts.length === 1 && n(toasts[0].text) === msg && toasts[0].colour === this.RED],
      ['no green success pop-up', !toasts.some(t => t.colour === this.GREEN)],
      ['no "Saved" tick or import summary on the page', !/✓ Saved|Successfully imported|Changes saved/.test(document.body.innerText || '')],
      ['keyboard focus moved to "' + n(first?.textContent) + '"', !!first && document.activeElement === first]
    ];
    checks.forEach(([name, ok]) => console.log((ok ? 'PASS ' : 'FAIL ') + name));
    const dataOk = this.check();
    const all = !!surfaceOk && dataOk && checks.every(c => c[1]);
    console.log(all ? 'ALL PASS' : 'SOMETHING FAILED: note the FAIL lines above');
    return all;
  },
  display(v = 'full') {
    const n = t => this.norm(t);
    const surfaceOk = this.surface(v);
    const s = document.querySelector('.recovery-surface');
    const toasts = (window.__qaToasts || []).splice(0);
    if (toasts.length) console.table(toasts);
    const checks = [
      ['status line empty', !!s && !n(s.querySelector('[role=status]')?.textContent)],
      ['no pop-up message (got ' + toasts.length + ')', toasts.length === 0],
      ['refused save message not shown anywhere', !n(document.body.innerText).includes(n(this.COPY.save))]
    ];
    checks.forEach(([name, ok]) => console.log((ok ? 'PASS ' : 'FAIL ') + name));
    this.focus();
    const dataOk = this.check();
    const all = !!surfaceOk && dataOk && checks.every(c => c[1]);
    console.log(all ? 'ALL PASS' : 'SOMETHING FAILED: note the FAIL lines above');
    return all;
  },
  focus() { const a = document.activeElement; console.log('Focus is on: ' + a.tagName + ' "' + this.norm(a.textContent || a.value).slice(0, 40) + '"'); return a.tagName; },

  watch() { window.__qaToasts = []; window.__qaObs?.disconnect(); window.__qaObs = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.style?.zIndex === '9999') window.__qaToasts.push({ text: n.textContent, colour: n.style.backgroundColor }); }))); window.__qaObs.observe(document.body, { childList: true }); },
  toasts() { console.table(window.__qaToasts); const out = window.__qaToasts.slice(); window.__qaToasts.length = 0; if (!out.length) console.log('No pop-up messages.'); return out; },
  watchStatus() { window.__pqStatus = []; window.__pqStatusObs?.disconnect(); window.__pqStatusObs = new MutationObserver(ms => ms.forEach(m => { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el?.matches?.('.recovery-surface [role=status]')) window.__pqStatus.push(el.textContent || '(empty)'); })); window.__pqStatusObs.observe(document.body, { subtree: true, childList: true, characterData: true }); },
  statusLog() { console.log(window.__pqStatus); const out = window.__pqStatus.slice(); window.__pqStatus.length = 0; return out; },

  breakScreen(name) { this._broken = this._broken || {}; if (!(name in this._broken)) this._broken[name] = window[name]; window[name] = function QABrokenScreen() { throw new Error('QA forced failure'); }; console.log(name + ' will fail to display until qa.fixScreen() or a reload.'); },
  fixScreen() { Object.entries(this._broken || {}).forEach(([k, c]) => { window[k] = c; }); this._broken = {}; console.log('Screens put back.'); }
};
qa.watch(); qa.watchStatus();
```

### Step 2: back up, add the sample data, sign in the sample portals (once, with healthy data)

1. `qa.backup()`. It prints how many characters your productions hold.
2. Extra safety: `copy(localStorage.getItem('showsuite_productions'))`, then paste into a new TextEdit file and save it as `banquo-productions-before-direct-reads-qa.txt`.
3. `qa.seed()`. Reload, paste Step 1 again.
4. `qa.actorIn()`, `qa.donorIn()` and `qa.invite()`. Each prints the sample name it used.
5. `qa.makeCsv('props')` and `qa.makeCsv('wardrobe')`. Two files land in Downloads: `banquo-qa-props.csv` and `banquo-qa-costumes.csv`.
6. Quick look with healthy data: Productions shows **QA Direct Reads** first. Open it (`qa.open()`), click **Scenes**: Act 1 (Scene 1, Scene 2) and Act 2 (Scene 3). The **Props** tab lists QA Lantern (25.00) and QA Letter in Act 1, Scene 1. **Wardrobe** lists QA Cloak and QA Gloves. **Set** lists QA Throne and QA Door. If anything is missing, stop and report it.

### At the very end

`localStorage.setItem('showsuite_user_role','admin')`, `qa.restore()`, reload, check the dashboard and Productions look like they did at the start, then `qa.forget()`.

## How every refused save is tested (read this once)

A refused save can only happen when the screen was opened with **healthy** data and the data breaks **while the screen stays open**. If you damage first and then open or reload the screen, you'll get the recovery message straight away and never reach the save. So the order is always:

1. **Healthy data, open the screen.** Get to the exact control the row names (field, button, tab) and stop there. Don't reload from here on.
2. **Damage from the console.** Click into the console and paste `qa.damage('{broken')`.
3. **Back to the page, one action.** Click the control on the page (not the reload button) and do the action in the row once.
4. **Check.** In the console: `qa.refused('full')` (or the version the row names).
5. **Get ready for the next row.** `qa.fixP()`, then click **Try Again** on the page. The screen comes back from the saved data, and your change from step 3 is **not** there. Try Again may land you on the production's start page or the Financial Overview tab; click your way back.

Every refused save row expects all of these, unless the row says otherwise:

- Data PASS.
- The screen's content is replaced by the recovery message, full version for staff. The app sidebar stays.
- The status line under the buttons shows C1.
- Exactly one red pop-up, with C1. No green pop-up, no "✓ Saved" or "Saved", no "Changes saved", no import summary, no confirm box ("Delete this prop?" and the like).
- Your change is nowhere on screen.
- Keyboard focus is on **Download Productions Data** (staff) or **Try Again** (limited version).
- `qa.refused(...)` ends with `ALL PASS`.

## Run These First (most likely to break)

- **Nothing overwrites the damaged data (every S row, E3).** One `FAIL productions CHANGED` means a real user can lose every production. Stop and report.
- **The change never looks saved (S13 to S28).** Props, Wardrobe and Set Design used to keep an edited value on screen after a refused save. Any leftover edit, green "Changes saved" or "Successfully imported" is a fail.
- **No second red pop-up when you move on (B1).** The build changed when the recovery message resets. Two C1 pop-ups for one refusal is a fail.
- **Focus after leaving a field (S14, S25, A3).** The plan first flagged that a save made as you leave a field could drop focus to the page body. The build now counts a blur from inside the screen as focus inside, so focus should land on **Download Productions Data**. Record what `qa.focus()` prints.
- **`{}` and `42` (E3).** Both read as valid data to code that only checks for broken text, so they are the values most likely to slip through as an empty list or a zero count.
- **Actor portal sidebar keeps its list (E4).** Accepting an audition invitation must not empty the portal's Productions list or replace the page.

## Happy Path

### Refused saves, Admin role (Business Rules 2 and 3)

Follow the routine above for every row. "Open X" is step 1 with healthy data. Rows marked ★ are run again with `{}` and `42` in E3.

| # | What to do | What should happen |
|---|---|---|
| S1 ★ | Productions page. On QA Direct Reads click **✏️ Details**. Damage. Change the title to "QA Renamed", click **Save Changes**. `qa.refused('full')`. | Standard refused save. The Edit Production Details window is gone with the page. After `qa.fixP()` and **Try Again**, the card still says QA Direct Reads. |
| S2 | Productions page, **✏️ Details** on QA Direct Reads. Damage. In the Cast List section click **+ Add Character**. `qa.refused('full')`. | Standard refused save. After recovery, the cast list has only QA Witch. |
| S3 | `qa.open()`, **Scenes**. Damage. Click in Scene 1's name and type one letter. `qa.refused('full')`. | Standard refused save, at your first letter. After recovery, the scene is still "Scene 1". |
| S4 ★ | `qa.open()`, **Scenes**. Damage. Click **+ Add Scene** under Act 1. `qa.refused('full')`. | Standard refused save. After recovery, Act 1 still has two scenes. |
| S5 | `qa.open()`, **Scenes**. Damage. Click **+ Add Act**. `qa.refused('full')`. | Standard refused save. After recovery, still two acts. |
| S6 | `qa.open()`, **Scenes**. Damage. Click in "Act 1" (the act name) and type one letter. `qa.refused('full')`. | Standard refused save. Act name unchanged after recovery. |
| S7 | `qa.open()`, **Scenes**. Damage. Click the **Duplicate scene** button on Scene 1. `qa.refused('full')`. | Standard refused save. No copy of Scene 1 after recovery. |
| S8 | `qa.open()`, **Scenes**. Damage. Click the 🗑 **Delete scene** button on Scene 2. `qa.refused('full')`. | Standard refused save. Scene 2 still there after recovery. |
| S9 | `qa.open()`, **Scenes**. Damage. Delete Act 2. `qa.refused('full')`. | No "delete act" confirm box at all. Standard refused save. Act 2 still there after recovery. |
| S10 ★ | `qa.open()`, **Images**. Damage. Paste `https://example.com/qa-new.jpg` in the image address box, click **+ Add Image**. `qa.refused('full')`. | Standard refused save. After recovery: two images only (QA Poster, QA Rehearsal). |
| S11 | `qa.open()`, **Images**. Damage. Click **Remove** on QA Rehearsal. `qa.refused('full')`. | Standard refused save. Both images still there after recovery. |
| S12 | `qa.open()`, **Images**. Damage. Click **Set Primary** on QA Rehearsal. `qa.refused('full')`. | Standard refused save. QA Poster is still the one marked Primary after recovery. |
| S13 ★ | `qa.open()`, **Scenes**, **Props** tab. Damage. Click in QA Letter's name and type one letter. `qa.refused('full')`. | Standard refused save at your first letter. No green "Changes saved". After recovery: QA Letter unchanged. |
| S14 | Props tab. Damage. Click in QA Lantern's Cost field (25.00), don't type, press **Tab**. `qa.refused('full')`, then `qa.focus()`. | Standard refused save. ⚠️ See Run These First about focus: record what `qa.focus()` prints. |
| S15 ★ | Props tab. Damage. Click **+ Add Prop** in Act 1, Scene 1. `qa.refused('full')`. | Standard refused save. No new empty prop row after recovery. |
| S16 | Props tab. Damage. Click **Delete** on QA Letter. `qa.refused('full')`. | No "Delete this prop?" box. Standard refused save. QA Letter still there after recovery. |
| S17 | Props tab. Tick **Select for bulk delete** on both props (healthy). Damage. Click **🗑️ Delete Selected**. `qa.refused('full')`. | No "Delete 2 selected props?" box. Standard refused save. Both props still there after recovery. |
| S18 ★ | Props tab. Damage. Click **📤 Import CSV/Excel**, choose `banquo-qa-props.csv` from Downloads. `qa.refused('full')`. | No "⏳ Importing...", no "Successfully imported", no "Saved productions could not be read" text, no page reload. Standard refused save. No QA Imported Bell after recovery. |
| S19 | `qa.open()`, **Scenes**, **Wardrobe** tab. Damage. Click in QA Cloak's description and type one letter. `qa.refused('full')`. | Standard refused save at your first letter. QA Cloak unchanged after recovery. |
| S20 | Wardrobe tab. Damage. Click **+ Add Costume** in Act 1, Scene 1. `qa.refused('full')`. | Standard refused save. No new costume row after recovery. |
| S21 | Wardrobe tab. Damage. Click **Delete** on QA Gloves. `qa.refused('full')`. | No "Delete this costume?" box. Standard refused save. QA Gloves still there after recovery. |
| S22 | Wardrobe tab. Tick both costumes (healthy). Damage. **🗑️ Delete Selected**. `qa.refused('full')`. | No confirm box. Standard refused save. Both costumes still there. |
| S23 ★ | Wardrobe tab. Damage. **📤 Import Costumes CSV**, choose `banquo-qa-costumes.csv`. `qa.refused('full')`. | Same as S18 for costumes. No QA Imported Shawl after recovery. |
| S24 | `qa.open()`, **Scenes**, **Set** tab. Damage. Click in QA Throne's name and type one letter. `qa.refused('full')`. | Standard refused save at your first letter. QA Throne unchanged after recovery. |
| S25 | Set tab. Damage. Click in QA Door's name, don't type, press **Tab**. `qa.refused('full')`, then `qa.focus()`. | Standard refused save. ⚠️ Record where focus lands (as S14). |
| S26 ★ | Set tab. Damage. Click **+ Add Set Piece** in Act 1, Scene 1. `qa.refused('full')`. | Standard refused save. Only QA Throne and QA Door after recovery. |
| S27 | Set tab. Damage. Delete QA Door. `qa.refused('full')`. | No "Delete this set piece?" box. Standard refused save. QA Door still there. |
| S28 | Set tab. Tick both pieces (healthy). Damage. **🗑️ Delete Selected**. `qa.refused('full')`. | No confirm box. Standard refused save. Both pieces still there. |
| S29 ★ | Productions page, **💰 Budget** on QA Direct Reads, **Royalties & Licensing** tab. Damage. Click in the **Performances** number box (10) and press the Up arrow once. `qa.refused('full')`. | The budget window closes and the Productions page content is replaced. Standard refused save, no "✓ Saved". After recovery, reopen: Performances is still 10. |
| S30 ★ | Productions page, **💰 Budget**, **Break-Even** tab. Damage. Click in **Weekly Running Cost** (5000) and press the Up arrow once. `qa.refused('full')`. | Budget window closes, Productions page content replaced. Standard refused save, no "Saved". After recovery, reopen: Weekly Running Cost still 5000. |
| S31 ★ | Sidebar **Financial**, **Production Budgets** tab, **Manage →** on QA Direct Reads, **Royalties & Licensing**. Damage. Performances, Up arrow once. `qa.refused('full')`. | The budget window closes and the **whole Financial page** (its tab bar included) is replaced. Standard refused save. |
| S32 | Same as S31 on the **Break-Even** tab, Weekly Running Cost. `qa.refused('full')`. | Same as S31. |

### Recovery and healthy saves afterwards (Business Rule 8)

| # | What to do | What should happen |
|---|---|---|
| T1 | After S4: `qa.fixP()`, click **Try Again**, then `qa.focus()`. Go back to **Scenes** and click **+ Add Scene** under Act 1. Reload, paste Step 1, `qa.open()`, **Scenes**. | Try Again shows the production with no leftover message and no "New Scene". `qa.focus()` prints `MAIN`. The new click adds "New Scene" at once, with no pop-up, and it's still there after the reload. |
| T2 | Repeat S13, but before `qa.fixP()` click **Try Again** once while still damaged. `qa.toasts()`. | The status line changes from C1 to "Checked again and still couldn't read the saved productions. Nothing was changed." No new pop-up. Data PASS. |
| T3 | Repeat S4. Then click **Download Productions Data**. `qa.toasts()`. | The status line changes from C1 to the download message, one green pop-up with the download message, a `.txt` file in Downloads. Data PASS. Then `qa.fixP()` and **Try Again** as usual. |
| T4 | After S31: `qa.fixP()`, **Try Again**. | Financial comes back (it may open on Overview). **Production Budgets** lists QA Direct Reads. No leftover message. |

## Edge Cases

### Display spots and Manage (Business Rules 4 and 5): no pop-up, no C1

| # | Scenario | What should happen |
|---|---|---|
| M1 ★ | **Manage.** Financial, **Production Budgets** tab with healthy data: note the ⚠️ next to QA Direct Reads. Damage. Click **Manage →** on QA Direct Reads. `qa.display('full')`. | The whole Financial page is replaced by the full recovery message. Status line empty, no pop-up, no C1. `qa.focus()` line shows `BUTTON "Download Productions Data"`. `ALL PASS`. |
| D1 ★ | **Financial break-even warning.** Damage. Sidebar **Financial**, then click the **Production Budgets** tab. `qa.display('full')`. | Recovery message over the Financial page, never the list without the ⚠️. `ALL PASS`. |
| D2 ★ | **Board Dashboard at-risk list.** `qa.fixP()` (or start healthy). Settings, User Role (Testing): **Board Member**. Sidebar **Dashboard**: note the "⚠️ Productions at Risk" card listing QA Direct Reads. Damage. Click **Contacts**, then **Dashboard**. `qa.display('full')`. | The Board Dashboard is replaced by the full recovery message. Never a dashboard without the at-risk card. `ALL PASS`. Set the role back to Admin. |
| D3 ★ | **Scene Builder cast list.** Damage. `qa.open()`. `qa.display('full')`. | Full recovery message in place of the production page. Never a production page with an empty cast. `ALL PASS`. |
| D4 ★ | **Actors roster, damaged on arrival.** Damage. Sidebar **Contacts**, then the **Actors** tab. `qa.display('full')`. Then click **All**, **Donors**, **Staff**, **Volunteers**, **Board**, and **Actors** again. | The Contacts header and tab bar stay. Only the panel under them shows the full recovery message. No actor card showing "0 productions". Every other tab opens as normal; back on Actors the message shows again. `ALL PASS`. |
| D5 ★ | **Actors roster, already open.** Healthy: Contacts, **Actors**. Note your sample actor's card says at least "1 production". Damage. Type a letter in "Search by name or email...". `qa.display('full')`. | The panel shows the full recovery message. `qa.focus()` line shows `BUTTON "Download Productions Data"` (focus was in the search box). `ALL PASS`. |
| D6 | Same as D5, but after the damage click **📋 Table** (instead of typing). Then repeat, clicking your sample actor's card to open their profile. | Recovery message in the panel each time. An open profile closes with the panel. Never "0 productions". |
| D7 ★ | **Actor portal on arrival.** Damage. Settings, User Role (Testing): **Actor**. `qa.display('actor')`. | The banner "You are previewing the Actor Portal." with **← Exit to Banquo** stays. Below it the limited message replaces the whole portal (no portal sidebar, no **Sign out**, no "Back to Banquo"): heading, paragraph 1, the limited sentence, **Try Again** only. Never "No productions yet". `ALL PASS`. |
| D8 ★ | **Actor portal, sidebar choice.** `qa.fixP()`, **Try Again** (portal loads; the portal sidebar's Productions list shows QA Direct Reads). Damage. Click **Messages** in the portal sidebar. `qa.display('actor')`. Repeat (fixP, Try Again, damage) clicking **Calendar**, then **Dashboard**, then **QA Direct Reads** under Productions, then the **Productions** heading itself. | Each click shows the limited message over the whole portal, never an empty list. `ALL PASS` each time. Focus line: anything (the portal sidebar items can't take keyboard focus today; known separate issue). |
| D9 ★ | **Actor's personal calendar.** Healthy, as Actor, portal sidebar **Calendar** ("My Calendar"). Damage. Change the **All Productions** filter to QA Direct Reads. `qa.display('actor')`. | Limited message over the whole portal, never an empty calendar. Focus line shows `BUTTON "Try Again"` (focus was in the filter). `ALL PASS`. |
| D10 | Damage. Back to Admin (**← Exit to Banquo**). `qa.go('/actor-portal')`. `qa.display('limited')`. | Limited message with the app sidebar visible (three paragraphs, **Try Again** only). `ALL PASS`. |
| D11 | Recovery: from D8 or D9, `qa.fixP()`, **Try Again**. Then D4's panel: `qa.fixP()`, **Try Again**. | Portal comes back with QA Direct Reads in its sidebar. Actors panel comes back with real production counts. No leftover message either time. |

### Roles (Business Rule 7)

| # | Scenario | What should happen |
|---|---|---|
| V1 | **Department role.** Settings, User Role (Testing): **Props Manager**; under "Viewing as" choose **🧪 Test Manager (all departments)**. Open QA Direct Reads from Productions, then its Props department. Damage. **+ Add Prop**. `qa.refused('full')`. | Standard refused save with the **full** version (Download Productions Data first). `ALL PASS`. |
| V2 | Same role, **Wardrobe** and **Set** departments: one add each (S20, S26). | Same as V1. |
| V3 | **Board Member.** Productions, **💰 Budget** on QA Direct Reads, Royalties. Damage. Performances Up arrow. `qa.refused('full')`. | Same as S29, full version. |
| V4 | **Donor.** Damage. Admin role, sidebar **Donor Portal**. `qa.display('limited')`. Repeat with `{}` and `42`. | Limited message as today (no Download, no Restore from Backup sentence). `ALL PASS`. |
| V5 | **Actor.** D7 to D9. | Limited version only. C1 never appears for an actor (no save an actor can make is refused with a message; see E4). |

Set the role back to Admin after this section.

### Other edge cases

| # | Scenario | What should happen |
|---|---|---|
| E1 | **Double click.** S4, but double click **+ Add Scene**. `qa.refused('full')`. | One red pop-up, not two ("exactly one pop-up message (got 1)"). One status line. `ALL PASS`. |
| E2 | **Two quick changes.** S29, but drag the Performances slider left and right quickly instead of the arrow key. `qa.refused('full')`. | One red pop-up. `ALL PASS`. |
| E3 | **Other damaged values.** Run every row marked ★ again after `qa.damage('{}')` in place of `{broken`, then again with `qa.damage('42')`. Use `qa.refused` or `qa.display` exactly as in the row. | Same result as with `{broken` every time. Data PASS every time. No empty list, zero count, missing warning or "No productions yet" anywhere. |
| E4 | **Audition accept on an open Messages page.** Healthy, as Actor, portal sidebar **Messages**, open "Audition Invitation: QA Direct Reads". Note the portal sidebar lists QA Direct Reads. Damage. Click **✓ Accept**. Then `qa.surface()`, `qa.toasts()`, `qa.check()`, and `localStorage.getItem('calendar_events_qa_direct_reads')`. | The invitation shows "✓ Accepted" and an "accepted the audition invitation" reply appears in the thread. The page stays. The portal sidebar still lists QA Direct Reads (never "No productions yet"). `qa.surface()` says "No recovery surface on screen." No red pop-up and no message about a clean-up. Data PASS. The calendar key holds one audition entry. To repeat with `{}` or `42`: `qa.fixP()`, reload, paste Step 1, `qa.invite()`. |
| E5 | **Break-even settings for a production that doesn't exist, readable data.** Healthy. `qa.snap()`, then `breakEvenService.saveSettings('qa_none', { weeklyRunningCost: 1 })`, then `qa.check()`. | The console prints `null`, no red error, no recovery message. Data PASS. |
| E6 | **Drag an act.** S4's screen, damage, drag Act 2 above Act 1. `qa.refused('full')`. | Standard refused save; act order unchanged after recovery. If dragging doesn't work with your mouse, skip and note it. |
| E7 | **Calendar Refresh button.** D9's screen with healthy data. Damage. Click **🔄 Refresh**. `qa.surface()`. | Record what you see. ⚠️ From reading the code, Refresh keeps the events already shown and shows no message. The ticket's rule names opening the calendar and changing the filter, not Refresh, so this is not a fail; report it so the Product Owner can decide. |

## Accessibility

| # | Check | Pass looks like |
|---|---|---|
| A1 | **Keyboard refused save.** Healthy, `qa.open()`, **Scenes**. In the console: `qa.damageIn('{broken', 15)`. Click in Scene 1's name field. When the console says `DAMAGED NOW`, type one letter. `qa.refused('full')`. | Focus lands on **Download Productions Data** with a 2px pale yellow ring and a small gap. `ALL PASS`. Press Tab: focus goes to **Try Again**. Shift+Tab: back to Download. No trap. |
| A2 | **Keyboard Manage.** Healthy, Financial, **Production Budgets** tab. `qa.damageIn('{broken', 20)`. Click the **Production Budgets** tab button, then press Tab until **Manage →** on QA Direct Reads has the ring. On `DAMAGED NOW` press Enter. `qa.display('full')`. | Focus on **Download Productions Data** with the ring. `ALL PASS`. |
| A3 | **Keyboard, leaving a field.** Healthy, Props tab. `qa.damageIn('{broken', 15)`. Click in QA Lantern's Cost field. On `DAMAGED NOW`, press Tab. `qa.refused('full')`, `qa.focus()`. | Expected: focus on **Download Productions Data**. ⚠️ See Run These First; record exactly what `qa.focus()` prints. |
| A4 | **Limited version by keyboard.** Healthy, as Actor, **Calendar**. `qa.damageIn('{broken', 15)`. Click the **All Productions** filter so its list opens, and press the Down arrow until QA Direct Reads is highlighted (don't press Enter yet). On `DAMAGED NOW`, press Enter. `qa.focus()`. | Focus on **Try Again** with the ring. Enter on Try Again shows the "Checked again" line. |
| A5 | **Focus stays when it was outside.** Healthy, Contacts, **All** tab. `qa.damageIn('{broken', 15)`. Press Tab until the **Actors** tab button has the ring. On `DAMAGED NOW` press Enter. `qa.focus()`, then press Tab once and `qa.focus()` again. | The panel shows the recovery message. First `qa.focus()`: still on the Actors tab button. After one Tab: the next control in the tab bar or, after the tab bar, **Download Productions Data**. The tab bar always comes before the message in Tab order. |
| A6 | **Screen reader.** VoiceOver on (Cmd+F5). Repeat S4 (mouse is fine). Then M1. VoiceOver off (Cmd+F5). | S4: VoiceOver reads the heading "Couldn't read the saved productions" and "This screen needs them, so it can't be shown. Nothing was changed or deleted.", then C1. M1: heading and first line only, no C1. It never reads the buttons or paragraph 2 as part of the alert. |
| A7 | **Structure.** Every `qa.refused` and `qa.display` run. | The `qa.surface` lines all PASS: one surface, alert holds heading and first paragraph only, status line present, icon hidden, section named by its heading, buttons at least 44px tall, text sizes 20, 16 and 14px. |
| A8 | **Zoom.** Repeat D4 and S4 at 200% (Cmd+Plus), then 400%. Cmd+0 to reset. | The message fits inside the Actors panel and the content area. C1 wraps and is fully readable. Nothing cut off; the page scrolls to reach everything. |
| A9 | **Motion and colour.** Any refused save. | No new animation (the pop-up's short fade is the existing one). The refusal is said in words (C1), never shown by colour alone. |

## Regression Recheck

- **R1, healthy saves still work and still say saved.** Healthy data, Admin. Do each once and reload afterwards (paste Step 1 after each reload); `qa.surface()` must print "No recovery surface on screen." and `qa.toasts()` must show no red pop-up:
  - Productions, **✏️ Details**, rename to "QA Renamed", **Save Changes**: the card shows QA Renamed, still there after reload. Rename it back.
  - Scenes: **+ Add Scene**, rename it, **Duplicate scene**, delete the copy: each shows at once and survives a reload.
  - Images: **+ Add Image** `https://example.com/qa-new.jpg`, **Set Primary** on it, **Remove** it.
  - Props: type one letter in QA Letter's name: one green "Changes saved" pop-up per letter (it saves as you type). Click in QA Lantern's Cost field and press Tab: one green "Changes saved". **+ Add Prop** and **Delete** an empty prop: green "Changes saved" each time. **📤 Import CSV/Excel** with `banquo-qa-props.csv`: the page reloads and QA Imported Bell (4.50) is in Act 1, Scene 1.
  - Wardrobe: same as Props, with `banquo-qa-costumes.csv`: QA Imported Shawl appears.
  - Set: type in QA Throne's name and Tab, **+ Add Set Piece**, delete it: each sticks after reload.
  - **💰 Budget**, Royalties: Performances Up arrow: "✓ Saved" appears near "Changes save automatically". Break-Even: Weekly Running Cost Up arrow: "Saved" appears. Both stick after reopening.
  - As Actor, Messages: `qa.invite()`, accept it with healthy data: accepted as today.
- **R2, fully replaced screens as today.** Damage, Admin. Reload each and paste Step 1: Dashboard, Productions, Financial **Production Budgets** tab, sidebar **Donor Portal**, and the department dashboard (Props Manager with Test Manager), Board Dashboard (Board Member), actor portal (Actor), Add Donation form. Each shows the recovery message in place of its content, exactly as after "App goes to a black screen when saved productions can't be read". `qa.display(...)` with `full`, `limited` or `actor` as fits: `ALL PASS`.
- **R3, first run.** Chrome profile menu > **Guest**. Open http://localhost:8080, pass the access check. The app loads with demo productions, no recovery message. Close the Guest window.
- **R4, the parent plan.** Run the smoke subset of the plan for "App goes to a black screen when saved productions can't be read" (H1, H2, H3, H4, H6, H7, E4, E6, V1, G1, A1, R1). Use that plan's own Step 1 helper (it replaces this one), and finish with this plan's `qa.restore()` afterwards.
- **R5, budget data while productions are damaged (Business Rule 10).** Healthy, **💰 Budget** on QA Direct Reads, stay on **Overview**. Damage. Click **Sync Costs**. Then Departments, Props, **+ Add Item** "QA p item" at 1.00. `qa.toasts()`, `qa.surface()`, `qa.check()`. Expected: Sync Costs gives its own red message "Couldn't read this production's scenes, so no costs were synced. Budget figures are unchanged." The item gives "Budget item added". The budget window stays open and no recovery message appears. Data PASS. If the window is replaced instead, report it.
- **R6, unchanged spots.** Sound, Lighting and the department dashboard focus refresh (Business Rule 9) weren't touched by the change; no separate check. The Create New Production window's own "Failed to create production. Please try again." (parent E7) is unchanged.

## Communications Check

No outbound communications. Nothing is emailed, texted or sent outside Banquo. Verify only:
- C1 as a red pop-up and in the status line after every refused save (every S row, V1 to V3), and nowhere else (M1, D rows, E4).
- The in-app audition reply in the thread still appears when an actor accepts (E4, R1).
- No green success pop-up anywhere while the data is damaged.

## Not Testable from UI

- A refused save in the limited version: no save that actors or donors can reach is refused with a message (the only actor save, the audition clean-up, is skipped on purpose with no message). C1 wording is the same for every role, so V1 to V3 cover it.
- Browser storage blocked entirely: needs a blocked-storage browser setup.
- Damage made in a second tab or by an extension: the console damage in the same tab leaves storage in exactly the same state.
- A refresh the actor didn't start, other than E4: unread-count and calendar updates fire on their own timing.
- Production build (`index.production.html`): not deployed, not run here. No new files were added.
- A list that reads but holds one damaged entry: out of scope (follow-up candidate).

## Build Differences to Verify

From `build-notes.md`:

| # | Check | What should happen |
|---|---|---|
| B1 | **No second red pop-up after moving on.** Do S4 and `qa.refused('full')`. Then click **Dashboard** in the sidebar. `qa.display('full')`. Then click **Contacts**, then `qa.toasts()`. Then `qa.fixP()`, click **Productions**, `qa.toasts()`. Repeat the whole row after S31 (Financial), clicking **Dashboard** then **Contacts**. | Dashboard: recovery message with an **empty** status line and "no pop-up message (got 0)". Contacts: normal page, "No pop-up messages." Productions after the fix: normal list, "No pop-up messages." Never a second C1. |
| B2 | **Try Again on a screen failure still works as shipped.** Healthy. `qa.breakScreen('BudgetDashboardWidget')`. Click **Contacts**, then **Dashboard**. `qa.surface('c2')`. Click **Try Again**, then `qa.focus()`. Then `qa.fixScreen()`, **Try Again**, `qa.focus()`. | "Couldn't show this screen" with **Try Again** only. After the failed Try Again: status line "Still couldn't show this screen. Other screens are still available from the sidebar." and `BUTTON "Try Again"`. After the fix: the dashboard shows, `MAIN`. |
| B3 | **Moving away resets the screen failure.** Healthy. `qa.breakScreen('BudgetDashboardWidget')`, Dashboard, **Try Again** (the "Still couldn't" line). Click **Contacts**, then **Dashboard**. `qa.surface()`. `qa.fixScreen()`, **Contacts**, **Dashboard**. | Back on Dashboard: the failure card with an **empty** status line. After the fix and the round trip: the dashboard shows normally. |
| B4 | **Try Again on the recovery message still works as shipped.** Damage, Productions, reload, paste Step 1. **Try Again** twice, `qa.statusLog()`, `qa.toasts()`. `qa.fixP()`, **Try Again**, `qa.focus()`. | The "Checked again" line after each press (the log shows `(empty)` then the line), no pop-up. After the fix: the Productions list, `MAIN`. |
| B5 | **Royalties open with real values.** Healthy, **💰 Budget** on QA Direct Reads, Royalties & Licensing. | Performances 10, seating 100, ticket price 20, attendance 50 (the sample values), not an empty form. |

## Retest Burden

High (about 70 rows, one developer). Full run about 2 hours, plus E3's repeats.
- Any change to `AppRecovery.jsx`: every S row once with `{broken`, B1 to B4, M1, D4, D7, A1 to A6, plus the parent smoke subset (R4).
- Any change to one screen's save guard (Props, Wardrobe, Set Design, Scene Builder, images, Productions page, Production Budget): that screen's S rows with all three values, its R1 line, and B1.
- Any change to `breakEvenService.js` or `actorsService.js`: S30, S32, M1, D1, D2, D4 to D6, E5, R1 budget lines.
- Any change to `App.jsx` (actor portal): D7 to D11, E4, V5.
- Any other retest: the smoke subset at the top.

## Assumptions and findings

- ⚠️ Assumption: the sample production, actor session, donor session and audition invitation are made with the console helpers, because the demo data has no production with every department filled in and the demo actors have no passwords.
- ⚠️ Assumption: props and costume file imports count as saves (ticket Business Rule 2), so S18 and S23 expect C1, not an import message.
- ⚠️ Assumption: a field that saves as you type is refused at the first letter (S3, S6, S13, S19, S24). The ticket says "edit a field and move out of it"; leaving a field is covered on its own in S14, S25 and A3.
- ⚠️ Assumption: in Chrome a mouse click puts keyboard focus on the button or field clicked, so the focus line in `qa.refused` applies to mouse rows too. If only that line fails on a mouse row, repeat the row by keyboard (A1 style) before reporting it.
- Leaving a field (S14, S25, A3): fixed in the build after code reading flagged it; confirm focus lands on **Download Productions Data** (Business Rule 12).
- Finding from code reading, to confirm in the run: the actor calendar's **🔄 Refresh** keeps the events on screen with no message while the data is damaged (E7). Possible enhancement for the product-manager, not a failure against the ticket as written.

## QA results (2026-12-21)

Run by Jeremy in the Banquo QA Chrome profile (quick run steps 8 to 19), then by Claude through Claude in Chrome in a second profile with fresh sample data (steps 16, 20, 21, 22 and a healthy save). Branch at 8c9f351 (includes main cf80600).

| Quick run step | Result |
|---|---|
| 11 Productions page refused save | Pass (button height FAIL only at browser zoom below 100%; pass at 100%) |
| 12 Try Again | Pass (title not renamed, focus MAIN) |
| 13 Scene Builder double click | Pass except focus line; single click recheck ALL PASS. Second click of a double click lands on the surface and takes focus off the button (test artifact) |
| 14 No second pop-up when moving on | Pass |
| 15 Props typing (as Props manager) | Pass |
| 16 Props import (as Props manager, file sent by script) | Pass, no import, no summary, C1 status and one red pop-up, data unchanged, QA Imported Bell not stored. Focus not checked (script, no real focus) |
| 17 Set Design (as Set manager) | Pass |
| 18 Break-even | Pass |
| 19 Contacts Actors tab | Pass on clean recheck (first run caught a refused save left open from step 18) |
| 20 Manage | Pass, whole Financial page replaced, no pop-up, focus Download Productions Data |
| 21 Actor portal | Pass, short version, banner stays, no sidebar or Sign out, no "No productions yet" |
| 22 Actor Try Again | Pass |
| 23 Healthy save | Pass (QA Letter2 saved, green "Changes saved"); a healthy Set Design add also saved normally |

Notes for follow-up (not failures): the quick run said Props and Set tabs sit under Scenes; they only show for Props or Set managers (fixed in the quick run). After `qa.fixP()` and before Try Again, an app refresh can switch the message to the general "Couldn't show this screen" wording (from the earlier black screen fix). Actor calendar Refresh gives no visible answer while damaged (enhancement suggestion).
