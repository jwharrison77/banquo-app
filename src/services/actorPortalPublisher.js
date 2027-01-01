/**
 * Cloud saving, step 3: the theatre's side of performer accounts.
 *
 * Runs only in a browser where cloud saving is on (step 2) and the theatre's
 * staff member is signed in. A moment after the theatre's data reaches the cloud it:
 *   1. brings in profile edits from performers on the roster (same email) who chose to
 *      share their profile with this theatre, so their own profile wins over the theatre's copy;
 *   2. brings in performers' answers to audition invitations (step 7), the same way an
 *      actor answering in this browser would: status, auto reply and both calendars;
 *   3. lists each roster actor's email, and whether they are cast or invited to audition,
 *      in theatre_roster;
 *   4. writes each cast or invited actor's private copy to actor_portal_data: only the shows
 *      they're cast in (no budgets, costs or department data), the calendar events
 *      the actor calendar shows them, castmates' names, their rehearsal notes and
 *      the message threads they're part of. An actor only invited gets no shows.
 *
 * If the saved actors or productions can't be read, it does nothing at all, so a
 * damaged list can never empty the cloud copy. Bookkeeping keys:
 * banquo_actor_portal_published and banquo_performer_merged.
 */
(function (global) {
  'use strict';

  const PUBLISHED_KEY = 'banquo_actor_portal_published';
  const MERGED_KEY = 'banquo_performer_merged';
  const DELAY = 4000;
  const EVENT_TYPES = ['show', 'performance', 'audition', 'meeting', 'deadline', 'rehearsal', 'tech'];
  const EVENT_FIELDS = [
    'id', 'type', 'title', 'name', 'date', 'datetime', 'start', 'end', 'endDate', 'startTime', 'endTime',
    'location', 'allDay', 'notes', 'rehearsalType', 'propsNeeded', 'costumesNeeded', 'callTime',
    'crewCallTime', 'curtainTime', 'scenes', 'invitationThreadId'
  ];
  const PROFILE_FIELDS = ['firstName', 'lastName', 'phone', 'roles', 'pronouns'];

  // ---------- Reading this browser ----------
  // Missing reads as empty. Unreadable (bad JSON or not a list) returns null.
  function readList(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }
  function readListOrEmpty(key) {
    return readList(key) || [];
  }
  function readObject(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || 'null');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeObject(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.error('actorPortalPublisher: could not save', key, e); }
  }

  function cleanEmail(email) {
    const e = String(email || '').trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 320 ? e : '';
  }

  function fingerprint(text) {
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
    return text.length + ':' + h.toString(36);
  }

  function characters(production) {
    return Array.isArray(production && production.characters) ? production.characters.filter(c => c && typeof c === 'object') : [];
  }
  function sceneNames(scene) {
    return (Array.isArray(scene && scene.characters) ? scene.characters : [])
      .map(c => (typeof c === 'string' ? c : c && c.name))
      .filter(name => typeof name === 'string' && name);
  }
  function text(value) {
    return typeof value === 'string' ? value : undefined;
  }

  // ---------- Building an actor's private copy ----------
  function trimScenes(scenes) {
    return (Array.isArray(scenes) ? scenes : []).map(scene => ({
      id: scene && scene.id,
      name: text(scene && scene.name),
      title: text(scene && scene.title),
      number: scene && (typeof scene.number === 'number' || typeof scene.number === 'string') ? scene.number : undefined,
      characters: sceneNames(scene)
    }));
  }

  function trimProduction(production) {
    const acts = Array.isArray(production.acts) ? production.acts : [];
    const out = {
      id: production.id,
      title: text(production.title) || text(production.name) || 'Untitled production',
      status: text(production.status),
      venue: text(production.venue) || text(production.venue && production.venue.name),
      performanceDates: text(production.performanceDates),
      director: text(production.director),
      characters: characters(production).map(c => ({ name: text(c.name) || '', actorId: c.actorId || null })),
      acts: acts.map(act => ({ name: text(act && act.name), title: text(act && act.title), scenes: trimScenes(act && act.scenes) }))
    };
    if (Array.isArray(production.scenes)) out.scenes = trimScenes(production.scenes);
    return out;
  }

  // Same rule as the actor calendar: everything for the whole cast, and rehearsals or tech
  // only when no scenes are listed or one of the actor's characters is in them.
  function eventsFor(events, production, actorId) {
    const myNames = characters(production).filter(c => c.actorId === actorId).map(c => c.name);
    const acts = Array.isArray(production.acts) ? production.acts : [];
    const sceneFromId = (id) => {
      const parts = String(id).split('-');
      if (parts.length !== 2) return null;
      const act = acts[parseInt(parts[0], 10)];
      return act && Array.isArray(act.scenes) ? act.scenes[parseInt(parts[1], 10)] || null : null;
    };
    return (Array.isArray(events) ? events : []).filter(ev => {
      if (!ev || typeof ev !== 'object' || !EVENT_TYPES.includes(ev.type)) return false;
      if (ev.type !== 'rehearsal' && ev.type !== 'tech') return true;
      if (!Array.isArray(ev.scenes) || ev.scenes.length === 0) return true;
      const scenes = ev.scenes.map(sceneFromId);
      if (scenes.some(s => sceneNames(s).some(n => myNames.includes(n)))) return true;
      return !scenes.some(s => sceneNames(s).length > 0);
    }).map(ev => {
      const copy = {};
      EVENT_FIELDS.forEach(f => { if (ev[f] !== undefined) copy[f] = ev[f]; });
      return copy;
    });
  }

  function ownProfile(profile) {
    if (!profile || typeof profile !== 'object') return {};
    const copy = { ...profile };
    delete copy.credentials;
    delete copy.rehearsalNotes;
    return copy;
  }

  function buildCopy(actor, productions, actors, contacts, messages) {
    const mine = productions.filter(p => characters(p).some(c => c.actorId === actor.id));
    const productionIds = mine.map(p => p.id);

    const castIds = {};
    mine.forEach(p => characters(p).forEach(c => { if (c.actorId && c.actorId !== actor.id) castIds[c.actorId] = true; }));
    const castmates = actors.filter(a => a && castIds[a.id])
      .map(a => ({ id: a.id, firstName: text(a.firstName) || '', lastName: text(a.lastName) || '' }));

    const staff = contacts.filter(c => c && c.isStaff && Array.isArray(c.staffProfile && c.staffProfile.productions))
      .map(c => ({
        id: c.id,
        firstName: text(c.firstName) || '',
        lastName: text(c.lastName) || '',
        isStaff: true,
        staffProfile: {
          productions: c.staffProfile.productions
            .filter(p => p && productionIds.includes(p.productionId))
            .map(p => ({ productionId: p.productionId, role: text(p.role) }))
        }
      }))
      .filter(c => c.staffProfile.productions.length > 0);

    const events = {};
    mine.forEach(p => {
      events[p.id] = eventsFor(readListOrEmpty(`calendar_events_${p.id}`), p, actor.id);
    });

    const threads = {};
    const allThreads = messages && messages.threads && typeof messages.threads === 'object' ? messages.threads : {};
    Object.keys(allThreads).forEach(id => {
      const t = allThreads[id];
      if (t && Array.isArray(t.participantIds) && t.participantIds.includes(actor.id)) threads[id] = t;
    });

    const trimmed = mine.map(p => {
      const out = trimProduction(p);
      out.calendar = eventsFor(p.calendar, p, actor.id);
      return out;
    });

    return {
      // The actor's own details as the theatre has them, so a performer setting up their
      // profile for the first time starts from these instead of typing them again
      actor: JSON.stringify({
        id: actor.id,
        firstName: text(actor.firstName) || '',
        lastName: text(actor.lastName) || '',
        phone: text(actor.phone) || '',
        roles: Array.isArray(actor.roles) ? actor.roles : undefined,
        pronouns: text(actor.pronouns),
        actorProfile: ownProfile(actor.actorProfile),
        rehearsalNotes: Array.isArray(actor.rehearsalNotes) ? actor.rehearsalNotes : []
      }),
      // The theatre's name, so the performer knows who they'd share their profile with
      theatre: JSON.stringify({ name: text(readObject('showsuite_organization', {}).name) || 'Your theatre' }),
      productions: JSON.stringify(trimmed),
      castmates: JSON.stringify(castmates),
      staff: JSON.stringify(staff),
      events: JSON.stringify(events),
      personal_events: JSON.stringify(readListOrEmpty(`actor_calendar_${actor.id}`)),
      messages: JSON.stringify({ threads })
    };
  }

  // ---------- Bringing in performers' own profile edits ----------
  // Only what the performer actually filled in replaces the theatre's copy, so a new or
  // half finished profile can never blank out details the theatre already has.
  function isFilled(value) {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim() !== '';
    if (Array.isArray(value)) return value.length > 0;
    return true;
  }

  function applyProfile(actor, profile) {
    const next = { ...actor };
    PROFILE_FIELDS.forEach(field => {
      if (isFilled(profile[field])) next[field] = profile[field];
    });
    const theirs = profile.actorProfile && typeof profile.actorProfile === 'object' ? profile.actorProfile : {};
    const ours = actor.actorProfile && typeof actor.actorProfile === 'object' ? actor.actorProfile : {};
    const merged = { ...ours };
    Object.keys(theirs).forEach(field => {
      if (field === 'credentials' || field === 'rehearsalNotes') return;
      const value = theirs[field];
      if (field === 'sizeCard' && value && typeof value === 'object' && !Array.isArray(value)) {
        const card = { ...(ours.sizeCard && typeof ours.sizeCard === 'object' ? ours.sizeCard : {}) };
        Object.keys(value).forEach(k => { if (isFilled(value[k])) card[k] = value[k]; });
        merged.sizeCard = card;
      } else if (isFilled(value)) {
        merged[field] = value;
      }
    });
    next.actorProfile = merged;
    next.updatedAt = new Date().toISOString();
    return next;
  }

  async function mergeProfiles(c, theatreId, actors) {
    const emails = {};
    actors.forEach(a => { const e = cleanEmail(a && a.email); if (e) emails[e] = true; });
    if (!Object.keys(emails).length) return actors;
    const { data, error } = await c.from('performer_profiles').select('email, value, updated_at');
    if (error) throw error;
    const record = readObject(MERGED_KEY, {});
    const merged = record.theatreId === theatreId && record.emails && typeof record.emails === 'object' ? { ...record.emails } : {};
    let next = actors;
    let changed = false;
    (data || []).forEach(row => {
      const email = cleanEmail(row && row.email);
      if (!email || !emails[email] || merged[email] === row.updated_at) return;
      let profile = null;
      try { profile = JSON.parse(row.value); } catch (e) { profile = null; }
      if (!profile || typeof profile !== 'object') return;
      next = next.map(a => (a && cleanEmail(a.email) === email ? applyProfile(a, profile) : a));
      merged[email] = row.updated_at;
      changed = true;
    });
    if (!changed) return actors;
    try {
      localStorage.setItem('showsuite_actors', JSON.stringify(next));
    } catch (e) {
      // Not enough room in this browser: keep the theatre's copy as it was and try next time
      console.error('actorPortalPublisher: could not save performers\' profile changes:', e);
      return actors;
    }
    writeObject(MERGED_KEY, { theatreId, emails: merged });
    try { global.dispatchEvent(new CustomEvent('actorsUpdated')); } catch (e) { /* ignore */ }
    return next;
  }

  // ---------- Bringing in answers to audition invitations ----------
  function sameSlot(a, b) {
    return !!(a && b && a.date === b.date && a.time === b.time && Number(a.duration) === Number(b.duration));
  }

  function hasInvitation(thread, actorId) {
    return !!(thread && Array.isArray(thread.participantIds) && thread.participantIds.includes(actorId) &&
      Array.isArray(thread.messages) && thread.messages.some(m => m && m.invitation));
  }

  // Each answer is checked against this browser's own copy of the invitation: the thread must
  // include that actor, the invitation must still be waiting, and an accepted time must be one
  // the theatre offered. Every answer read is then cleared from the cloud, used or not.
  async function foldAuditionResponses(c, theatreId, actors) {
    const service = global.messagesService;
    if (!service?.applyInvitationResponse) return;
    const { data, error } = await c.from('audition_responses')
      .select('id, actor_id, value').eq('theatre_id', theatreId).order('created_at', { ascending: true });
    if (error) throw error;
    if (!data || !data.length) return;
    data.forEach(row => {
      let answer = null;
      try { answer = JSON.parse(row.value); } catch (e) { answer = null; }
      if (!answer || typeof answer !== 'object') return;
      const status = answer.status === 'accepted' || answer.status === 'declined' ? answer.status : null;
      const actor = actors.find(a => a && String(a.id) === String(row.actor_id));
      const thread = (service.load().threads || {})[answer.threadId];
      const msg = thread && Array.isArray(thread.messages) ? thread.messages.find(m => m && m.id === answer.messageId) : null;
      const inv = msg && msg.invitation;
      if (!status || !actor || !thread || !hasInvitation(thread, actor.id) || !inv || inv.status !== 'pending') return;
      const slot = status === 'accepted' ? (Array.isArray(inv.slots) ? inv.slots.find(s => sameSlot(s, answer.slot)) : null) : null;
      if (status === 'accepted' && !slot) return;
      const name = `${text(actor.firstName) || ''} ${text(actor.lastName) || ''}`.trim() || 'Actor';
      service.applyInvitationResponse({ thread, msg, responder: { id: actor.id, name, role: 'actor' }, status, slot });
    });
    const ids = data.map(r => r.id);
    const { error: clearError } = await c.from('audition_responses').delete().eq('theatre_id', theatreId).in('id', ids);
    if (clearError) throw clearError;
  }

  // ---------- Publishing ----------
  let timer = null;
  let running = false;
  let again = false;

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => { publish(); }, DELAY);
  }

  async function publish() {
    if (running) { again = true; return; }
    const link = global.cloudSyncService?.getLink?.();
    const c = global.cloudAuthService?.getClient?.();
    if (!link || !c) return;
    // Only a browser that holds all of the theatre's data publishes (owner, Venue Manager, Board Member)
    if (global.cloudSyncService?.canPublish && !global.cloudSyncService.canPublish()) return;
    const user = await global.cloudAuthService.getUser();
    if (!user || user.id !== link.userId) return;

    let actors = readList('showsuite_actors');
    const productions = readList('showsuite_productions');
    if (actors === null || productions === null) return; // never act on a list that can't be read
    running = true;
    try {
      actors = await mergeProfiles(c, link.theatreId, actors);
      await foldAuditionResponses(c, link.theatreId, actors);
      const contacts = readListOrEmpty('showsuite_contacts');
      const messages = readObject('scenestave_messages', { threads: {} });

      const roster = {};
      const copies = {};
      actors.forEach(actor => {
        if (!actor || !actor.id) return;
        const email = cleanEmail(actor.email);
        if (!email) return;
        const isCast = productions.some(p => characters(p).some(ch => ch.actorId === actor.id));
        const threads = messages && messages.threads && typeof messages.threads === 'object' ? Object.values(messages.threads) : [];
        const isInvited = threads.some(t => hasInvitation(t, actor.id));
        roster[actor.id] = { actor_id: String(actor.id), email, is_cast: isCast, is_invited: isInvited };
        if (isCast || isInvited) copies[actor.id] = buildCopy(actor, productions, actors, contacts, messages);
      });

      const record = readObject(PUBLISHED_KEY, {});
      const known = record.theatreId === link.theatreId && record.fp && typeof record.fp === 'object' ? record.fp : {};
      const fp = {};

      const { data: cloudRoster, error: rosterReadError } = await c.from('theatre_roster')
        .select('actor_id').eq('theatre_id', link.theatreId);
      if (rosterReadError) throw rosterReadError;
      const { data: cloudCopies, error: copiesReadError } = await c.from('actor_portal_data')
        .select('actor_id, key').eq('theatre_id', link.theatreId);
      if (copiesReadError) throw copiesReadError;
      const inCloudRoster = {};
      (cloudRoster || []).forEach(r => { inCloudRoster[r.actor_id] = true; });
      const inCloudCopies = {};
      (cloudCopies || []).forEach(r => { inCloudCopies[r.actor_id + '|' + r.key] = true; });

      // Roster first, since each private copy hangs off its roster row
      const rosterRows = [];
      Object.values(roster).forEach(row => {
        const id = 'roster|' + row.actor_id;
        fp[id] = fingerprint(row.email + '|' + row.is_cast + '|' + row.is_invited);
        if (!inCloudRoster[row.actor_id] || known[id] !== fp[id]) rosterRows.push({ theatre_id: link.theatreId, ...row });
      });
      if (rosterRows.length) {
        const { error } = await c.from('theatre_roster').upsert(rosterRows, { onConflict: 'theatre_id,actor_id' });
        if (error) throw error;
      }

      const copyRows = [];
      Object.keys(copies).forEach(actorId => {
        Object.keys(copies[actorId]).forEach(key => {
          const id = actorId + '|' + key;
          const value = copies[actorId][key];
          fp[id] = fingerprint(value);
          if (!inCloudCopies[id] || known[id] !== fp[id]) copyRows.push({ theatre_id: link.theatreId, actor_id: String(actorId), key, value });
        });
      });
      for (let i = 0; i < copyRows.length; i += 50) {
        const { error } = await c.from('actor_portal_data')
          .upsert(copyRows.slice(i, i + 50), { onConflict: 'theatre_id,actor_id,key' });
        if (error) throw error;
      }

      // Copies for actors no longer cast or invited, then roster rows for actors removed or without an email
      const staleCopies = (cloudCopies || []).filter(r => !copies[r.actor_id] || !(r.key in copies[r.actor_id]));
      const staleByActor = {};
      staleCopies.forEach(r => { (staleByActor[r.actor_id] = staleByActor[r.actor_id] || []).push(r.key); });
      for (const actorId of Object.keys(staleByActor)) {
        const { error } = await c.from('actor_portal_data').delete()
          .eq('theatre_id', link.theatreId).eq('actor_id', actorId).in('key', staleByActor[actorId]);
        if (error) throw error;
      }
      const staleRoster = (cloudRoster || []).map(r => r.actor_id).filter(id => !roster[id]);
      if (staleRoster.length) {
        const { error } = await c.from('theatre_roster').delete()
          .eq('theatre_id', link.theatreId).in('actor_id', staleRoster);
        if (error) throw error;
      }

      writeObject(PUBLISHED_KEY, { theatreId: link.theatreId, fp, at: new Date().toISOString() });
    } catch (error) {
      // Logged only: the theatre's own saving is unaffected, and the next save tries again
      console.error('actorPortalPublisher: could not update actor portal copies:', error);
    } finally {
      running = false;
      if (again) { again = false; schedule(); }
    }
  }

  // After the theatre's changes reach the cloud (this also covers page load, which ends with a save check)
  global.addEventListener('banquo-cloud-sync', (event) => {
    const detail = event && event.detail;
    if (detail && detail.linked && detail.state === 'saved' && !detail.pending) schedule();
  });

  // Coming back to the theatre's tab also checks for performers' answers to audition invitations
  global.document?.addEventListener?.('visibilitychange', () => {
    if (global.document.visibilityState === 'visible') schedule();
  });

  global.actorPortalPublisher = { publish, buildCopy, applyProfile };
})(window);
