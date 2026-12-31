/**
 * Cloud saving, step 2: copies the theatre's saved data to Supabase.
 *
 * Banquo keeps working from localStorage exactly as before. This file watches
 * saves to Banquo's data keys and, once this browser is linked to a theatre,
 * sends each changed key to the theatre_data table a moment later.
 * Keys are never renamed or reshaped: each row holds one key's stored text.
 *
 * Left out on purpose: sign in sessions, screen layout memory, and removing a
 * whole key (so Delete All Data on one computer never empties the cloud copy).
 */
(function (global) {
  'use strict';

  const LINK_KEY = 'banquo_cloud_link';
  const PENDING_KEY = 'banquo_cloud_pending';
  const SYNCED_KEY = 'banquo_cloud_synced';
  const ROLE_KEY = 'banquo_cloud_role';
  const RELOAD_FLAG = 'banquo_cloud_reloaded';
  const USERS_KEY = 'showsuite_users';
  const UPLOAD_DELAY = 1500;
  const MAX_BATCH_CHARS = 1500000;

  // Same saved areas as the full backup (DataManagementSettings), plus every showsuite_ key
  const DATA_KEYS = [
    'showsuite_production_budgets', 'scenestave_alloc_mode', 'scenestave_locked_depts',
    'showsuite_actors', 'showsuite_users', 'showsuite_venues',
    'showsuite_organization', 'showsuite_branding_version', 'showsuite_org_runway',
    'showsuite_user_preferences', 'scenestave_theme_mode', 'scenestave_button_theme',
    'showsuite_notifications', 'showsuite_report_history', 'showsuite_donorLevels',
    'scenestave_cue_sheets', 'scenestave_custom_field_values', 'scenestave_messages',
    'calendarEvents',
    'contacts', 'volunteerOpportunities', 'volunteerShifts', 'volunteerApplications', 'volunteerEmailTemplates',
    'banquo_pledges'
  ];
  const DATA_PREFIXES = [
    'calendar_events_', 'actor_calendar_', 'tools_inventory_', 'consumables_inventory_', 'rentals_'
  ];
  // showsuite_ keys that belong to one person or one screen, not to the theatre
  const NOT_SYNCED = [
    'showsuite_actor_session', 'showsuite_current_user', 'showsuite_current_role', 'showsuite_user_role',
    'showsuite_staff_contact_id', 'showsuite_staff_notifications_seen_at', 'showsuite_active_production',
    'showsuite_active_department_tab', 'showsuite_cast_list_collapsed', 'showsuite_crew_list_collapsed',
    'showsuite_dashboard_panel_collapsed_v1', 'showsuite_dept_managers_collapsed',
    'showsuite_import_draft_mapping', 'showsuite_import_progress', 'showsuite_last_backup',
    'showsuite_scene_role_display_mode', 'showsuite_wizard_actor_preview', 'showsuite_data_version'
  ];

  function isSyncedKey(key) {
    if (typeof key !== 'string' || !key) return false;
    if (NOT_SYNCED.includes(key)) return false;
    return key.startsWith('showsuite_') || DATA_KEYS.includes(key) ||
      DATA_PREFIXES.some(prefix => key.startsWith(prefix));
  }

  // ---------- Raw storage (never queues an upload) ----------
  const proto = global.Storage && global.Storage.prototype;
  const rawSetItem = proto ? proto.setItem : null;
  const rawRemoveItem = proto ? proto.removeItem : null;

  function rawGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function rawSet(key, value) {
    rawSetItem.call(localStorage, key, value);
  }
  function rawRemove(key) {
    try { rawRemoveItem.call(localStorage, key); } catch (e) { /* storage unavailable */ }
  }
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeJSON(key, value) {
    try { rawSet(key, JSON.stringify(value)); } catch (e) { console.error('cloudSyncService: could not save', key, e); }
  }

  function localDataKeys() {
    const keys = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (isSyncedKey(key)) keys.push(key);
      }
    } catch (e) { /* storage unavailable */ }
    return keys;
  }

  // ---------- Invited users' temporary passwords never leave the browser ----------
  function withoutTempPasswords(raw) {
    try {
      const users = JSON.parse(raw);
      if (!Array.isArray(users)) return raw;
      return JSON.stringify(users.map(user => {
        if (!user || typeof user !== 'object' || !('tempPassword' in user)) return user;
        const { tempPassword, ...rest } = user;
        return rest;
      }));
    } catch (e) {
      return raw;
    }
  }
  function withLocalTempPasswords(raw) {
    try {
      const current = JSON.parse(rawGet(USERS_KEY) || '[]');
      if (!Array.isArray(current)) return raw;
      const tempById = {};
      current.forEach(user => {
        if (user && user.id && typeof user.tempPassword === 'string') tempById[user.id] = user.tempPassword;
      });
      if (Object.keys(tempById).length === 0) return raw;
      const incoming = JSON.parse(raw);
      if (!Array.isArray(incoming)) return raw;
      return JSON.stringify(incoming.map(user =>
        user && typeof user === 'object' && !user.tempPassword && tempById[user.id]
          ? { ...user, tempPassword: tempById[user.id] }
          : user
      ));
    } catch (e) {
      return raw;
    }
  }
  function valueForCloud(key, raw) {
    return key === USERS_KEY ? withoutTempPasswords(raw) : raw;
  }
  function valueForBrowser(key, raw) {
    return key === USERS_KEY ? withLocalTempPasswords(raw) : raw;
  }

  // ---------- Link and status ----------
  function getLink() {
    const link = readJSON(LINK_KEY, null);
    return link && typeof link === 'object' && link.theatreId && link.userId ? link : null;
  }
  function setLink(link) {
    if (link) writeJSON(LINK_KEY, link); else rawRemove(LINK_KEY);
  }
  function getPending() {
    const list = readJSON(PENDING_KEY, []);
    return Array.isArray(list) ? list.filter(k => typeof k === 'string') : [];
  }
  function setPending(list) {
    if (list.length) writeJSON(PENDING_KEY, list); else rawRemove(PENDING_KEY);
  }

  // A short fingerprint of each key's last value seen in the cloud, so saving the same
  // value again (some screens re-save on open) never sends or overwrites anything.
  function fingerprint(raw) {
    if (raw === null || raw === undefined) return '';
    let h = 5381;
    for (let i = 0; i < raw.length; i++) h = ((h * 33) ^ raw.charCodeAt(i)) >>> 0;
    return raw.length + ':' + h.toString(36);
  }
  function getSynced() {
    const map = readJSON(SYNCED_KEY, {});
    return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
  }
  function markSynced(keys) {
    const map = getSynced();
    keys.forEach(key => { map[key] = fingerprint(rawGet(key)); });
    writeJSON(SYNCED_KEY, map);
  }
  function isUnchanged(key) {
    return getSynced()[key] === fingerprint(rawGet(key));
  }

  // ---------- This browser's role in the theatre (step 6) ----------
  // 'owner', a staff role from staffAccess (venue_manager, board_member, accounting_manager),
  // or 'staff' when the theatre's cloud doesn't have step 6 yet. Read from the cloud on every load.
  function access() {
    return global.staffAccess || null;
  }
  function getRole() {
    const link = getLink();
    const saved = readJSON(ROLE_KEY, null);
    if (!link || !saved || typeof saved !== 'object') return null;
    if (saved.theatreId !== link.theatreId || saved.userId !== link.userId) return null;
    return typeof saved.role === 'string' ? saved.role : null;
  }
  function setRole(theatreId, userId, role) {
    if (role) writeJSON(ROLE_KEY, { theatreId, userId, role }); else rawRemove(ROLE_KEY);
  }
  function roleOf(membership) {
    if (!membership) return null;
    if (membership.role === 'owner') return 'owner';
    return membership.staffRole || 'staff';
  }
  // The staff role that limits this browser's screens, or null for the owner and anyone not signed in as staff
  function getStaffRole() {
    const role = getRole();
    return access() && access().isStaffRole(role) ? role : null;
  }
  function canSaveKey(key) {
    return !access() || access().canSaveKey(getRole(), key);
  }
  // The actor and donor portals are only kept up to date by browsers that hold all of the theatre's data
  function canPublish() {
    const role = getRole();
    return role === 'owner' || role === 'staff' || role === 'venue_manager' || role === 'board_member';
  }

  const status = { state: 'idle', lastSavedAt: null, error: '' };
  function emit() {
    try { global.dispatchEvent(new CustomEvent('banquo-cloud-sync', { detail: getStatus() })); } catch (e) { /* ignore */ }
  }
  function getStatus() {
    return { ...status, pending: getPending().length, linked: !!getLink() };
  }
  function setStatus(patch) {
    Object.assign(status, patch);
    emit();
  }

  function client() {
    return global.cloudAuthService?.getClient?.() || null;
  }
  async function currentUser() {
    return (await global.cloudAuthService?.getUser?.()) || null;
  }
  function friendly(error) {
    const message = String((error && error.message) || error || '').toLowerCase();
    if (message.includes('fetch') || message.includes('network') || message.includes('failed to')) {
      return "Banquo couldn't reach the cloud. Changes stay in this browser and are sent when you're back online.";
    }
    if (message.includes('permission') || message.includes('policy') || message.includes('jwt') || message.includes('401') || message.includes('403')) {
      return "The cloud didn't accept the change. Sign out, sign back in, then click Save Now.";
    }
    return "Some changes didn't reach the cloud yet. They're safe in this browser. Click Save Now to try again.";
  }

  // ---------- Upload ----------
  let timer = null;
  let uploading = false;

  function queue(key) {
    if (!getLink()) return;
    // A key this person's role can't save stays in this browser only
    if (!canSaveKey(key)) {
      const without = getPending().filter(k => k !== key);
      if (without.length !== getPending().length) setPending(without);
      return;
    }
    if (isUnchanged(key)) {
      const without = getPending().filter(k => k !== key);
      if (without.length !== getPending().length) setPending(without);
      return;
    }
    const pending = getPending();
    if (!pending.includes(key)) {
      pending.push(key);
      setPending(pending);
    }
    clearTimeout(timer);
    timer = setTimeout(() => { flush(); }, UPLOAD_DELAY);
    emit();
  }

  function batches(rows) {
    const out = [];
    let current = [];
    let size = 0;
    rows.forEach(row => {
      const length = row.value.length + row.key.length;
      if (current.length && size + length > MAX_BATCH_CHARS) {
        out.push(current);
        current = [];
        size = 0;
      }
      current.push(row);
      size += length;
    });
    if (current.length) out.push(current);
    return out;
  }

  async function uploadKeys(theatreId, keys) {
    const c = client();
    if (!c) throw new Error("Cloud sign in isn't set up.");
    const rows = [];
    const sent = {};
    keys.forEach(key => {
      const raw = rawGet(key);
      if (raw !== null) {
        rows.push({ theatre_id: theatreId, key, value: valueForCloud(key, raw) });
        sent[key] = fingerprint(raw);
      }
    });
    for (const batch of batches(rows)) {
      const { error } = await c.from('theatre_data').upsert(batch, { onConflict: 'theatre_id,key' });
      if (error) throw error;
    }
    return sent;
  }

  async function flush() {
    clearTimeout(timer);
    const link = getLink();
    if (!link || uploading) return;
    const user = await currentUser();
    if (!user || user.id !== link.userId) {
      setStatus({ state: 'paused', error: '' });
      return;
    }
    const waiting = getPending();
    const keys = waiting.filter(canSaveKey);
    if (keys.length !== waiting.length) setPending(keys);
    if (!keys.length) {
      setStatus({ state: 'saved', error: '' });
      return;
    }
    uploading = true;
    setStatus({ state: 'saving', error: '' });
    try {
      const sent = await uploadKeys(link.theatreId, keys);
      // Record what was actually sent; a key changed again during the upload stays waiting
      const map = getSynced();
      Object.keys(sent).forEach(key => { map[key] = sent[key]; });
      writeJSON(SYNCED_KEY, map);
      setPending(getPending().filter(k => {
        if (!keys.includes(k)) return true;   // saved after this upload started
        if (!(k in sent)) return false;       // the key no longer exists here
        return !isUnchanged(k);               // changed again while uploading
      }));
      setStatus({ state: 'saved', lastSavedAt: new Date().toISOString(), error: '' });
      // The Users list changed: send each staff member's role to the cloud
      if (keys.includes(USERS_KEY) && getRole() === 'owner') syncStaffRoles();
    } catch (error) {
      console.error('cloudSyncService: upload failed:', error);
      setStatus({ state: 'error', error: friendly(error) });
    } finally {
      uploading = false;
      if (getPending().length && status.state === 'saved') {
        timer = setTimeout(() => { flush(); }, UPLOAD_DELAY);
      }
    }
  }

  // Watch every save. The original call runs first and its errors still reach the caller.
  if (proto && rawSetItem) {
    proto.setItem = function (key, value) {
      const result = rawSetItem.apply(this, arguments);
      try {
        if (this === global.localStorage && isSyncedKey(String(key))) queue(String(key));
      } catch (e) { /* never break a save */ }
      return result;
    };
  }

  // ---------- Reading the cloud ----------
  // Joins any theatre that invited this person's email (step 5), then finds their theatre and role.
  async function findMembership() {
    const c = client();
    const user = await currentUser();
    if (!c || !user) return null;
    try {
      const { error: inviteError } = await c.rpc('accept_theatre_invites');
      if (inviteError) console.warn('cloudSyncService: could not check for invites:', inviteError.message);
    } catch (e) { /* invites are optional; never block reading the cloud */ }
    const read = (columns) => c.from('theatre_members')
      .select(columns)
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(1);
    let { data, error } = await read('theatre_id, role, staff_role, created_at');
    // A cloud without step 6 has no staff_role column yet
    if (error && String(error.message || '').includes('staff_role')) {
      ({ data, error } = await read('theatre_id, role, created_at'));
    }
    if (error) throw error;
    return data && data[0]
      ? { theatreId: data[0].theatre_id, role: data[0].role, staffRole: data[0].staff_role || null }
      : null;
  }

  async function findTheatre() {
    const membership = await findMembership();
    return membership ? membership.theatreId : null;
  }

  async function fetchRows(theatreId, since) {
    const c = client();
    let query = c.from('theatre_data').select('key, value, updated_at').eq('theatre_id', theatreId);
    if (since) query = query.gt('updated_at', since);
    const { data, error } = await query;
    if (error) throw error;
    return (data || []).filter(row => isSyncedKey(row.key) && typeof row.value === 'string');
  }

  // Times compared as dates, so different text formats of the same moment can't confuse the order
  function newestTime(rows, fallback) {
    let best = fallback || '';
    let bestMs = Date.parse(best) || 0;
    rows.forEach(row => {
      const ms = Date.parse(row.updated_at) || 0;
      if (ms >= bestMs) { best = row.updated_at; bestMs = ms; }
    });
    return best;
  }

  // Overview for the Cloud Account screen
  async function getOverview() {
    const user = await currentUser();
    const localCount = localDataKeys().length;
    if (!user) return { user: null, localCount, theatreId: null, role: null, cloudCount: 0, linked: false };
    const membership = await findMembership();
    const theatreId = membership ? membership.theatreId : null;
    const role = membership ? membership.role : null;
    let cloudCount = 0;
    if (theatreId) {
      const { count, error } = await client().from('theatre_data')
        .select('key', { count: 'exact', head: true })
        .eq('theatre_id', theatreId);
      if (error) throw error;
      cloudCount = count || 0;
    }
    const link = getLink();
    const linked = !!(link && link.userId === user.id && link.theatreId === theatreId);
    return { user, localCount, theatreId, role, cloudCount, linked };
  }

  // ---------- Backup file before anything is replaced ----------
  function downloadBrowserCopy() {
    const data = {};
    localDataKeys().forEach(key => {
      const raw = rawGet(key);
      if (raw !== null) data[key] = key === USERS_KEY ? withoutTempPasswords(raw) : raw;
    });
    if (!Object.keys(data).length) return false;
    const file = {
      kind: 'banquo-browser-copy',
      madeAt: new Date().toISOString(),
      note: 'Copy of the Banquo data in one browser, saved before cloud saving changed anything.',
      data
    };
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `banquo-browser-copy-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  // ---------- Actions ----------
  // Sends everything in this browser to the cloud (creating the theatre if needed) and turns saving on.
  async function startFromBrowser() {
    const c = client();
    const user = await currentUser();
    if (!c || !user) throw new Error('Sign in first.');
    const membership = await findMembership();
    if (membership && membership.role !== 'owner') {
      throw new Error("Only the theatre's owner can replace the cloud copy. Choose Use Cloud Copy instead.");
    }
    downloadBrowserCopy();
    let theatreId = membership ? membership.theatreId : null;
    if (!theatreId) {
      const { data, error } = await c.from('theatres').insert({}).select('id').single();
      if (error) throw error;
      theatreId = data.id;
      const { error: memberError } = await c.from('theatre_members')
        .insert({ theatre_id: theatreId, user_id: user.id, role: 'owner' });
      if (memberError) throw memberError;
    } else {
      // Replacing the cloud copy: keys this browser doesn't have are removed from the cloud
      const local = localDataKeys();
      const cloudRows = await fetchRows(theatreId, null);
      const extra = cloudRows.map(r => r.key).filter(k => !local.includes(k));
      if (extra.length) {
        const { error } = await c.from('theatre_data').delete().eq('theatre_id', theatreId).in('key', extra);
        if (error) throw error;
      }
    }
    await uploadKeys(theatreId, localDataKeys());
    const rows = await fetchRows(theatreId, null);
    writeJSON(SYNCED_KEY, {});
    markSynced(rows.map(r => r.key));
    setLink({ theatreId, userId: user.id, lastPulledAt: newestTime(rows, new Date().toISOString()) });
    setRole(theatreId, user.id, 'owner');
    setPending([]);
    setStatus({ state: 'saved', lastSavedAt: new Date().toISOString(), error: '' });
    syncStaffRoles();
    return { saved: rows.length };
  }

  // Replaces this browser's data with the cloud copy, then reloads the app.
  async function useCloudCopy() {
    const user = await currentUser();
    if (!client() || !user) throw new Error('Sign in first.');
    const membership = await findMembership();
    const theatreId = membership ? membership.theatreId : null;
    if (!theatreId) throw new Error('There is no cloud copy yet.');
    const rows = await fetchRows(theatreId, null);
    downloadBrowserCopy();
    const cloudKeys = rows.map(r => r.key);
    localDataKeys().forEach(key => { if (!cloudKeys.includes(key)) rawRemove(key); });
    rows.forEach(row => rawSet(row.key, valueForBrowser(row.key, row.value)));
    writeJSON(SYNCED_KEY, {});
    markSynced(cloudKeys);
    setLink({ theatreId, userId: user.id, lastPulledAt: newestTime(rows, new Date().toISOString()) });
    setRole(theatreId, user.id, roleOf(membership));
    setPending([]);
    if (membership.role !== 'owner') markInviteAccepted(user.email);
    try { sessionStorage.setItem(RELOAD_FLAG, '1'); } catch (e) { /* ignore */ }
    global.location.reload();
    return { loaded: rows.length };
  }

  // ---------- Staff invites (step 5) ----------
  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  // An invited staff member just loaded the theatre's copy: show them as active in the Users list.
  // Saved through the normal setItem, so the change goes to the cloud like any other edit.
  function markInviteAccepted(email) {
    const mine = normalizeEmail(email);
    if (!mine) return;
    try {
      const users = JSON.parse(rawGet(USERS_KEY) || '[]');
      if (!Array.isArray(users)) return;
      let changed = false;
      const updated = users.map(u => {
        if (u && typeof u === 'object' && normalizeEmail(u.email) === mine && u.status === 'invited') {
          changed = true;
          return { ...u, status: 'active', lastLogin: new Date().toISOString() };
        }
        return u;
      });
      if (changed) global.localStorage.setItem(USERS_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error('cloudSyncService: could not mark the invite as accepted:', e);
    }
  }

  // The theatre this browser saves to, for an owner who is signed in. Throws a plain reason otherwise.
  async function ownerTheatre() {
    const c = client();
    const user = await currentUser();
    const link = getLink();
    if (!c || !user) throw new Error('Sign in to your cloud account first (Settings, Cloud Account).');
    if (!link || link.userId !== user.id) throw new Error('Turn on cloud saving first (Settings, Cloud Account).');
    const membership = await findMembership();
    if (!membership || membership.theatreId !== link.theatreId || membership.role !== 'owner') {
      throw new Error("Only the theatre's owner can invite or remove staff.");
    }
    return { c, theatreId: link.theatreId };
  }

  // Lets this email join the theatre the next time they sign in.
  async function inviteStaff(email) {
    const address = normalizeEmail(email);
    if (!address) throw new Error('Enter an email address.');
    const { c, theatreId } = await ownerTheatre();
    const { error } = await c.from('theatre_invites')
      .upsert({ theatre_id: theatreId, email: address }, { onConflict: 'theatre_id,email', ignoreDuplicates: true });
    if (error) throw new Error(inviteError(error));
    // The invite gets the role picked for this person in the Users list
    await syncStaffRoles();
    return true;
  }

  // ---------- Staff roles (step 6) ----------
  // The owner's browser sends each user's role from the Users list to the cloud, which decides
  // what each staff member can load and save. Staff who have joined show as active in Users.
  // Returns null when nothing was sent (not the owner, or the cloud doesn't have step 6 yet).
  let syncingRoles = null;
  function syncStaffRoles() {
    if (!syncingRoles) {
      syncingRoles = sendStaffRoles().finally(() => { syncingRoles = null; });
    }
    return syncingRoles;
  }
  async function sendStaffRoles() {
    const link = getLink();
    const c = client();
    if (!link || !c || getRole() !== 'owner' || !access()) return null;
    let users;
    try {
      users = JSON.parse(rawGet(USERS_KEY) || '[]');
    } catch (e) {
      return null; // never act on a list that can't be read
    }
    if (!Array.isArray(users)) return null;
    const roles = users
      .filter(u => u && typeof u === 'object' && !u.isPrimaryAdmin && normalizeEmail(u.email) && access().isStaffRole(u.role))
      .map(u => ({ email: normalizeEmail(u.email), role: u.role }));
    try {
      const { data, error } = await c.rpc('sync_staff_roles', { t: link.theatreId, roles });
      if (error) {
        console.warn("cloudSyncService: couldn't send staff roles (run the step 6 setup file in Supabase):", error.message);
        return null;
      }
      const joined = (Array.isArray(data) ? data : [])
        .map(item => normalizeEmail(typeof item === 'string' ? item : (item && (item.sync_staff_roles || Object.values(item)[0]))))
        .filter(Boolean);
      joined.forEach(markInviteAccepted);
      return joined;
    } catch (e) {
      console.warn("cloudSyncService: couldn't send staff roles:", e);
      return null;
    }
  }

  // Cancels an invite, or takes a staff member who already joined back out of the theatre.
  async function removeStaff(email) {
    const address = normalizeEmail(email);
    if (!address) return 0;
    const { c, theatreId } = await ownerTheatre();
    const { data, error } = await c.rpc('remove_theatre_staff', { t: theatreId, staff_email: address });
    if (error) throw new Error(inviteError(error));
    return data || 0;
  }

  function inviteError(error) {
    const message = String((error && error.message) || error || '').toLowerCase();
    if (message.includes('theatre_invites') || message.includes('remove_theatre_staff') || message.includes('does not exist') || message.includes('could not find')) {
      return "Staff invites aren't set up in the cloud yet. Run the step 5 setup file in Supabase, then try again.";
    }
    return friendly(error);
  }

  // True when this browser saves to a theatre (owner or staff), so invites can be sent.
  function canInvite() {
    return !!getLink();
  }

  // Stops saving to the cloud. Both copies stay as they are.
  function turnOff() {
    clearTimeout(timer);
    setLink(null);
    setPending([]);
    rawRemove(SYNCED_KEY);
    rawRemove(ROLE_KEY);
    setStatus({ state: 'idle', error: '' });
  }

  // Deletes the theatre's cloud copy for good. This browser's data stays.
  async function deleteCloudCopy() {
    const c = client();
    if (!c) throw new Error('Sign in first.');
    const theatreId = await findTheatre();
    if (theatreId) {
      const { error } = await c.from('theatres').delete().eq('id', theatreId);
      if (error) throw error;
    }
    turnOff();
  }

  // On load: bring in changes made on other devices, then send this browser's own edits.
  // A key edited here since its last cloud save keeps this browser's version.
  async function resume() {
    const link = getLink();
    if (!link) return;
    const user = await currentUser();
    if (!user || user.id !== link.userId) {
      setStatus({ state: 'paused', error: '' });
      return;
    }
    let changed = 0;
    // Check this person's role first (step 6): it decides what they can load and save
    const previousRole = getRole();
    let role = previousRole;
    try {
      const membership = await findMembership();
      if (membership && membership.theatreId === link.theatreId) {
        role = roleOf(membership);
        setRole(link.theatreId, link.userId, role);
      }
    } catch (error) {
      console.warn("cloudSyncService: couldn't check this account's role:", error);
    }
    const isStaff = !!(access() && access().isStaffRole(role));
    const roleChanged = role !== previousRole &&
      !!(access() && (access().isStaffRole(role) || access().isStaffRole(previousRole)));
    // A new role, or a view only role, loads the whole copy again so this browser matches what the role allows
    const fullPull = isStaff && (roleChanged || access().isViewOnly(role));
    if (roleChanged) changed++;
    try {
      const rows = await fetchRows(link.theatreId, fullPull ? null : (link.lastPulledAt || null));
      if (isStaff) {
        // Saved data this role can't load doesn't stay in this browser
        localDataKeys().forEach(key => {
          if (!access().canReadKey(role, key)) { rawRemove(key); changed++; }
        });
      }
      const pending = getPending();
      let stillPending = pending.slice();
      rows.forEach(row => {
        const incoming = valueForBrowser(row.key, row.value);
        if (rawGet(row.key) === incoming) {
          markSynced([row.key]);
          stillPending = stillPending.filter(k => k !== row.key);
          return;
        }
        // Keep this browser's own unsaved edit, unless this role can't save that key
        if (pending.includes(row.key) && !isUnchanged(row.key) && canSaveKey(row.key)) return;
        rawSet(row.key, incoming);
        markSynced([row.key]);
        stillPending = stillPending.filter(k => k !== row.key);
        changed++;
      });
      setPending(stillPending);
      setLink({ ...link, lastPulledAt: newestTime(rows, link.lastPulledAt) });
    } catch (error) {
      console.error('cloudSyncService: could not read the cloud copy:', error);
      setStatus({ state: 'error', error: friendly(error) });
      return;
    }
    await flush();
    if (role === 'owner') syncStaffRoles();
    let reloadedAlready = false;
    try { reloadedAlready = sessionStorage.getItem(RELOAD_FLAG) === '1'; sessionStorage.removeItem(RELOAD_FLAG); } catch (e) { /* ignore */ }
    if (changed && !reloadedAlready) {
      try { sessionStorage.setItem(RELOAD_FLAG, '1'); } catch (e) { /* ignore */ }
      global.location.reload();
    }
  }

  // Runs when the page loads (INITIAL_SESSION) and after signing in, never on hourly token refreshes,
  // so a reload for changes from another device can't land in the middle of someone's work.
  // Supabase can repeat SIGNED_IN when the tab comes back into view, so only a real change of person counts.
  function start() {
    let lastUserId = null;
    global.cloudAuthService?.onChange?.((user, event) => {
      if (!user) {
        lastUserId = null;
        if (getLink()) setStatus({ state: 'paused' });
        return;
      }
      const firstTime = event === 'INITIAL_SESSION' || (event === 'SIGNED_IN' && lastUserId !== user.id);
      lastUserId = user.id;
      if (firstTime) resume();
    });
    global.addEventListener('online', () => { flush(); });
  }

  global.cloudSyncService = {
    isSyncedKey,
    getLink,
    getStatus,
    getOverview,
    startFromBrowser,
    useCloudCopy,
    turnOff,
    deleteCloudCopy,
    flush,
    resume,
    inviteStaff,
    removeStaff,
    canInvite,
    getStaffRole,
    canPublish,
    syncStaffRoles
  };

  start();
})(window);
