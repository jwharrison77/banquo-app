/**
 * Cloud saving, step 3: performer accounts.
 *
 * A performer (actor, designer, stage manager and so on) signs in with an emailed
 * code on any device. Their profile is theirs: it lives in performer_profiles and
 * only they can change it. A theatre's shows, calendar, notes and messages reach
 * them only through actor_portal_data, which the database lets them read only
 * once that theatre has cast them under the same email.
 *
 * Nothing here writes any theatre localStorage key. Cloud data is kept in memory,
 * so a performer signing in on a theatre's computer can never overwrite its data.
 * The sign in session is kept under banquo_performer_session, apart from staff sign in.
 *
 * window.actorPortalData is the one place the actor portal reads from. With no
 * performer signed in it reads this browser's data exactly as before.
 */
(function (global) {
  'use strict';

  const SESSION_KEY = 'banquo_performer_session';
  const ME = 'me';
  const MAX_PROFILE_CHARS = 7500000;
  const PROFILE_ONLY_FIELDS = ['credentials', 'rehearsalNotes'];

  let client = null;
  const state = {
    status: 'signed-out', // signed-out | loading | needs-profile | ready | error
    user: null,
    profile: null,        // the performer's own actor-shaped record
    productions: [],
    castmates: [],
    staff: [],
    events: {},
    personalEvents: [],
    notes: [],
    threads: {},
    starter: null,        // a theatre's record of this performer, used only to start their profile
    theatres: {},         // theatres that cast them: id, name, show titles
    shares: [],           // theatre ids they chose to share their profile with
    error: ''
  };

  // ---------- Sign in client (separate from staff sign in) ----------
  function getClient() {
    if (client) return client;
    const auth = global.cloudAuthService;
    if (!auth || !auth.isConfigured() || !auth.isLibraryLoaded()) return null;
    try {
      const config = global.BANQUO_CLOUD_CONFIG || {};
      client = global.supabase.createClient(String(config.url).trim(), String(config.publishableKey).trim(), {
        auth: {
          storageKey: SESSION_KEY,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false
        }
      });
    } catch (error) {
      console.error('performerCloudService: could not start the sign in service:', error);
      client = null;
    }
    return client;
  }

  function isAvailable() {
    return !!(global.cloudAuthService && global.cloudAuthService.isConfigured() && global.cloudAuthService.isLibraryLoaded());
  }

  function emit() {
    try { global.dispatchEvent(new CustomEvent('banquo-performer-updated', { detail: { status: state.status } })); } catch (e) { /* ignore */ }
  }
  function setState(patch) {
    Object.assign(state, patch);
    emit();
  }

  function friendlyLoadError(error) {
    const message = String((error && error.message) || error || '').toLowerCase();
    if (message.includes('fetch') || message.includes('network') || message.includes('failed to')) {
      return "Banquo couldn't reach the cloud. Check your internet connection, then try again.";
    }
    return "Your portal didn't load. Wait a minute, then try again.";
  }

  async function sendCode(email) {
    const c = getClient();
    if (!c) throw new Error("Sign in isn't set up for this copy of Banquo.");
    const auth = global.cloudAuthService;
    let result;
    try {
      result = await c.auth.signInWithOtp({ email: auth.normalizeEmail(email), options: { shouldCreateUser: true } });
    } catch (error) {
      throw new Error(auth.friendlyError ? auth.friendlyError(error) : "Sign in didn't work. Wait a minute, then try again.");
    }
    if (result && result.error) {
      throw new Error(auth.friendlyError ? auth.friendlyError(result.error) : "Sign in didn't work. Wait a minute, then try again.");
    }
  }

  async function verifyCode(email, code) {
    const c = getClient();
    if (!c) throw new Error("Sign in isn't set up for this copy of Banquo.");
    const auth = global.cloudAuthService;
    let result;
    try {
      result = await c.auth.verifyOtp({ email: auth.normalizeEmail(email), token: String(code || '').trim(), type: 'email' });
    } catch (error) {
      throw new Error(auth.friendlyError ? auth.friendlyError(error, 'verify') : "That code didn't work. Check the numbers, or send a new code.");
    }
    if (result && result.error) {
      throw new Error(auth.friendlyError ? auth.friendlyError(result.error, 'verify') : "That code didn't work. Check the numbers, or send a new code.");
    }
    const user = (result && result.data && result.data.user) || null;
    if (user) await load(user);
    return user;
  }

  async function signOut() {
    const c = getClient();
    try {
      if (c) {
        const { error } = await c.auth.signOut({ scope: 'local' });
        if (error) throw error;
      }
    } catch (error) {
      console.error('performerCloudService: sign out failed, clearing the local session:', error);
      try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* storage unavailable */ }
    }
    setState({
      status: 'signed-out', user: null, profile: null, productions: [], castmates: [], staff: [],
      events: {}, personalEvents: [], notes: [], threads: {}, starter: null, theatres: {}, shares: [], error: ''
    });
  }

  // ---------- Reading the cloud ----------
  function parse(text, fallback) {
    try {
      const value = JSON.parse(text);
      return value ?? fallback;
    } catch (e) {
      return fallback;
    }
  }

  function buildFromRows(rows) {
    const out = { productions: [], castmates: [], staff: [], events: {}, personalEvents: [], notes: [], threads: {}, starter: null, theatres: {} };
    const groups = {};
    (rows || []).forEach(row => {
      if (!row || typeof row.value !== 'string') return;
      const id = row.theatre_id + '|' + row.actor_id;
      if (!groups[id]) groups[id] = { theatreId: row.theatre_id, actorId: row.actor_id, keys: {} };
      groups[id].keys[row.key] = row.value;
    });
    const seenCastmates = {};
    const seenStaff = {};
    const seenProductions = {};
    const seenPersonal = {};
    const seenNotes = {};
    // One theatre can have the same person on its roster more than once under one email.
    // Every one of those records is this performer, so they all become "me" and each show
    // appears once, with all of their roles in it.
    const myIds = {};
    Object.values(groups).forEach(group => {
      (myIds[group.theatreId] = myIds[group.theatreId] || {})[group.actorId] = true;
    });
    Object.values(groups).forEach(group => {
      const mine = myIds[group.theatreId] || {};
      const swapId = (value) => (Object.prototype.hasOwnProperty.call(mine, value) ? ME : value);
      const keys = group.keys;
      const productions = parse(keys.productions, []);
      const theatreId = group.theatreId;
      const theatreInfo = parse(keys.theatre, {});
      if (!out.theatres[theatreId]) {
        out.theatres[theatreId] = {
          id: theatreId,
          name: (theatreInfo && typeof theatreInfo.name === 'string' && theatreInfo.name) || 'Your theatre',
          productions: []
        };
      }
      if (Array.isArray(productions)) {
        productions.forEach(p => {
          const title = p && typeof p.title === 'string' ? p.title : '';
          if (title && !out.theatres[theatreId].productions.includes(title)) out.theatres[theatreId].productions.push(title);
        });
      }
      if (Array.isArray(productions)) {
        productions.forEach(p => {
          if (!p || typeof p !== 'object') return;
          const characters = (Array.isArray(p.characters) ? p.characters : []).map(c => ({ ...c, actorId: swapId(c && c.actorId) }));
          const key = theatreId + '|' + p.id;
          const existing = seenProductions[key];
          if (existing) {
            characters.forEach((c, i) => {
              if (c.actorId !== ME) return;
              const match = existing.characters[i] && existing.characters[i].name === c.name
                ? existing.characters[i]
                : existing.characters.find(e => e.name === c.name);
              if (match) match.actorId = ME;
            });
            return;
          }
          seenProductions[key] = { ...p, characters };
          out.productions.push(seenProductions[key]);
        });
      }
      const castmates = parse(keys.castmates, []);
      if (Array.isArray(castmates)) {
        castmates.forEach(a => {
          if (a && a.id && !mine[a.id] && !seenCastmates[a.id]) {
            seenCastmates[a.id] = true;
            out.castmates.push(a);
          }
        });
      }
      const staff = parse(keys.staff, []);
      if (Array.isArray(staff)) {
        staff.forEach(s => {
          if (s && s.id && !seenStaff[s.id]) {
            seenStaff[s.id] = true;
            out.staff.push(s);
          }
        });
      }
      const events = parse(keys.events, {});
      if (events && typeof events === 'object' && !Array.isArray(events)) {
        Object.keys(events).forEach(prodId => {
          if (Array.isArray(events[prodId])) out.events[prodId] = events[prodId];
        });
      }
      const personal = parse(keys.personal_events, []);
      if (Array.isArray(personal)) {
        personal.forEach(ev => {
          const id = ev && ev.id;
          if (id && seenPersonal[id]) return;
          if (id) seenPersonal[id] = true;
          out.personalEvents.push(ev);
        });
      }
      const actor = parse(keys.actor, {});
      if (actor && Array.isArray(actor.rehearsalNotes)) {
        actor.rehearsalNotes.forEach(note => {
          const id = note && note.id;
          if (id && seenNotes[id]) return;
          if (id) seenNotes[id] = true;
          out.notes.push(note);
        });
      }
      // What a theatre that cast them already has on file, used once to start their own profile
      if (!out.starter && actor && (actor.firstName || actor.lastName)) {
        const starter = { ...actor };
        delete starter.id;
        delete starter.rehearsalNotes;
        out.starter = starter;
      }
      const messages = parse(keys.messages, {});
      const threads = messages && messages.threads && typeof messages.threads === 'object' ? messages.threads : {};
      Object.keys(threads).forEach(threadId => {
        const t = threads[threadId];
        if (!t || typeof t !== 'object') return;
        out.threads[threadId] = {
          ...t,
          // Which theatre and roster record this thread came from, to answer an invitation in it
          theatreId,
          actorId: group.actorId,
          participants: (Array.isArray(t.participants) ? t.participants : []).map(p => ({ ...p, id: swapId(p && p.id) })),
          participantIds: (Array.isArray(t.participantIds) ? t.participantIds : []).map(pid => swapId(pid)),
          messages: (Array.isArray(t.messages) ? t.messages : []).map(m => ({
            ...m,
            senderId: swapId(m && m.senderId),
            readBy: (Array.isArray(m && m.readBy) ? m.readBy : []).map(r => swapId(r))
          }))
        };
      });
    });
    return out;
  }

  async function load(userArg) {
    const c = getClient();
    if (!c) return;
    let user = userArg || null;
    if (!user) {
      try {
        const { data } = await c.auth.getSession();
        user = (data && data.session && data.session.user) || null;
      } catch (error) {
        console.error('performerCloudService: could not read the sign in session:', error);
      }
    }
    if (!user) {
      setState({ status: 'signed-out', user: null });
      return;
    }
    setState({ status: 'loading', user, error: '' });
    try {
      const { data: profileRows, error: profileError } = await c.from('performer_profiles')
        .select('value, updated_at').eq('user_id', user.id).limit(1);
      if (profileError) throw profileError;
      const { data: rows, error: rowsError } = await c.from('actor_portal_data')
        .select('theatre_id, actor_id, key, value');
      if (rowsError) throw rowsError;
      const { data: shareRows, error: sharesError } = await c.from('performer_shares').select('theatre_id');
      if (sharesError) throw sharesError;
      const built = buildFromRows(rows);
      built.shares = (shareRows || []).map(r => r.theatre_id);
      markSentAnswers(built.threads, await readSentAnswers(c));
      const profile = profileRows && profileRows[0] ? parse(profileRows[0].value, null) : null;
      setState({
        ...built,
        user,
        profile: profile && typeof profile === 'object' ? profile : null,
        status: profile && typeof profile === 'object' ? 'ready' : 'needs-profile',
        error: ''
      });
    } catch (error) {
      console.error('performerCloudService: could not load the portal:', error);
      setState({ status: 'error', error: friendlyLoadError(error) });
    }
  }

  // ---------- Answering audition invitations ----------
  // Answers already sent that the theatre hasn't brought in yet. Missing table (step 7 not set up)
  // or any other error reads as none, so the rest of the portal still loads.
  async function readSentAnswers(c) {
    try {
      const { data, error } = await c.from('audition_responses').select('value');
      if (error) throw error;
      return (data || []).map(r => parse(r.value, null)).filter(a => a && typeof a === 'object');
    } catch (error) {
      console.error('performerCloudService: could not read sent audition answers:', error);
      return [];
    }
  }

  function markSentAnswers(threads, answers) {
    answers.forEach(answer => {
      const thread = threads[answer.threadId];
      const msg = thread && Array.isArray(thread.messages) ? thread.messages.find(m => m && m.id === answer.messageId) : null;
      if (!msg || !msg.invitation || msg.invitation.status !== 'pending') return;
      msg.invitation = {
        ...msg.invitation,
        status: answer.status,
        acceptedSlot: answer.status === 'accepted' ? answer.slot || null : null,
        waitingOnTheatre: true
      };
    });
  }

  // Sends the performer's answer to the theatre that invited them. The theatre's browser checks
  // it against its own copy of the invitation and adds the audition to both calendars.
  async function respondToInvitation({ threadId, messageId, status, slot }) {
    const c = getClient();
    if (!c || !state.user) throw new Error('Sign in again to answer this invitation.');
    const thread = state.threads[threadId];
    const msg = thread && Array.isArray(thread.messages) ? thread.messages.find(m => m && m.id === messageId) : null;
    const inv = msg && msg.invitation;
    if (!thread || !thread.theatreId || !inv || inv.status !== 'pending') {
      throw new Error('This invitation has already been answered.');
    }
    if (status !== 'accepted' && status !== 'declined') throw new Error('Choose accept or decline.');
    if (status === 'accepted' && !(Array.isArray(inv.slots) && inv.slots.includes(slot))) {
      throw new Error('Choose one of the offered times first.');
    }
    const answer = {
      threadId,
      messageId,
      status,
      slot: status === 'accepted' ? { date: slot.date, time: slot.time, duration: slot.duration } : null
    };
    const { error } = await c.from('audition_responses')
      .insert({ theatre_id: thread.theatreId, actor_id: String(thread.actorId), value: JSON.stringify(answer) });
    if (error) {
      console.error('performerCloudService: could not send the audition answer:', error);
      const message = String(error.message || '').toLowerCase();
      if (message.includes('fetch') || message.includes('network') || message.includes('failed to')) {
        throw new Error("Banquo couldn't reach the cloud, so your answer wasn't sent. Check your internet connection, then try again.");
      }
      throw new Error("Your answer wasn't sent. Wait a minute, then try again.");
    }
    const threads = { ...state.threads };
    const copy = { ...thread, messages: thread.messages.map(m => ({ ...m })) };
    markSentAnswers({ [threadId]: copy }, [answer]);
    threads[threadId] = copy;
    setState({ threads });
  }

  // ---------- The performer's own profile ----------
  function profileForCloud(actor) {
    const copy = { ...(actor || {}) };
    delete copy.id;
    PROFILE_ONLY_FIELDS.forEach(field => { delete copy[field]; });
    if (copy.actorProfile && typeof copy.actorProfile === 'object') {
      const profile = { ...copy.actorProfile };
      PROFILE_ONLY_FIELDS.forEach(field => { delete profile[field]; });
      copy.actorProfile = profile;
    }
    copy.email = state.user ? state.user.email : (copy.email || '');
    copy.updatedAt = new Date().toISOString();
    return copy;
  }

  async function saveProfile(actor) {
    const c = getClient();
    if (!c || !state.user) throw new Error('Sign in again to save your profile.');
    const profile = profileForCloud(actor);
    const text = JSON.stringify(profile);
    if (text.length > MAX_PROFILE_CHARS) {
      throw new Error('Your profile is too big to save. Remove a video or a large file, then save again.');
    }
    const { error } = await c.from('performer_profiles')
      .upsert({ user_id: state.user.id, value: text }, { onConflict: 'user_id' });
    if (error) {
      console.error('performerCloudService: could not save the profile:', error);
      const message = String(error.message || '').toLowerCase();
      if (message.includes('fetch') || message.includes('network') || message.includes('failed to')) {
        throw new Error("Banquo couldn't reach the cloud, so your profile wasn't saved. Check your internet connection, then save again.");
      }
      throw new Error("Your profile wasn't saved. Wait a minute, then save again.");
    }
    setState({ profile, status: 'ready' });
    return profile;
  }

  async function createProfile({ firstName, lastName, phone, roles }) {
    const starter = state.starter || {};
    const fromTheatre = starter.actorProfile && typeof starter.actorProfile === 'object' ? starter.actorProfile : {};
    const actor = {
      ...(starter.pronouns ? { pronouns: starter.pronouns } : {}),
      firstName: String(firstName || '').trim(),
      lastName: String(lastName || '').trim(),
      phone: String(phone || '').trim(),
      roles: Array.isArray(roles) ? roles : [],
      groups: ['Actor'],
      actorProfile: {
        resume: null, profilePhotoUrl: '', headshots: [], auditionVideos: [],
        vocalRange: '', specialSkills: [], experienceLevel: '', unionAffiliation: [],
        contractPreference: '', conflicts: [],
        ...fromTheatre,
        sizeCard: {
          height: '', weight: '', shirtSize: '', pantsSize: '', shoeSize: '', jacketSize: '', dressSize: '', chest: '', waist: '', inseam: '',
          ...(fromTheatre.sizeCard && typeof fromTheatre.sizeCard === 'object' ? fromTheatre.sizeCard : {})
        }
      },
      createdAt: new Date().toISOString()
    };
    return saveProfile(actor);
  }

  // The performer chooses which theatres that cast them can see their profile
  async function setSharing(theatreId, share) {
    const c = getClient();
    if (!c || !state.user) throw new Error('Sign in again to change who sees your profile.');
    const result = share
      ? await c.from('performer_shares').upsert({ user_id: state.user.id, theatre_id: theatreId }, { onConflict: 'user_id,theatre_id', ignoreDuplicates: true })
      : await c.from('performer_shares').delete().eq('user_id', state.user.id).eq('theatre_id', theatreId);
    if (result.error) {
      console.error('performerCloudService: could not change sharing:', result.error);
      const message = String(result.error.message || '').toLowerCase();
      if (message.includes('fetch') || message.includes('network') || message.includes('failed to')) {
        throw new Error("Banquo couldn't reach the cloud, so nothing changed. Check your internet connection, then try again.");
      }
      throw new Error(share ? "Your profile wasn't shared. Wait a minute, then try again." : "Sharing didn't stop. Wait a minute, then try again.");
    }
    const shares = state.shares.filter(id => id !== theatreId);
    if (share) shares.push(theatreId);
    setState({ shares });
  }

  function retry() {
    return load(state.user);
  }

  // Page load: bring back a performer who signed in earlier on this device
  function start() {
    if (!isAvailable()) return;
    let hasSession = false;
    try { hasSession = !!localStorage.getItem(SESSION_KEY); } catch (e) { /* storage unavailable */ }
    if (hasSession) {
      state.status = 'loading'; // so the first screen shows Loading, not the sign in form
      load();
    }
  }

  global.performerCloudService = {
    isAvailable,
    sendCode,
    verifyCode,
    signOut,
    createProfile,
    saveProfile,
    retry,
    getStatus: () => state.status,
    getError: () => state.error,
    getEmail: () => (state.user && state.user.email) || '',
    getStarter: () => state.starter,
    getTheatres: () => Object.values(state.theatres).map(t => ({ ...t, shared: state.shares.includes(t.id) })),
    setSharing,
    respondToInvitation,
    buildFromRows
  };

  // ---------- What the actor portal reads ----------
  function readArray(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function isCloud() {
    return state.status !== 'signed-out';
  }

  function cloudActor() {
    if (!state.profile) return null;
    return {
      ...state.profile,
      id: ME,
      email: (state.user && state.user.email) || state.profile.email || '',
      actorProfile: { ...(state.profile.actorProfile || {}) },
      rehearsalNotes: state.notes.slice()
    };
  }

  global.actorPortalData = {
    isCloud,
    status: () => state.status,

    getCurrentActor() {
      if (isCloud()) return state.status === 'ready' ? cloudActor() : null;
      return global.actorAuthService?.getCurrentActor?.() || null;
    },

    getActors() {
      if (isCloud()) {
        const me = cloudActor();
        return me ? [me, ...state.castmates] : state.castmates.slice();
      }
      return readArray('showsuite_actors');
    },

    productionsUnreadable() {
      if (isCloud()) return false;
      return global.productionsService?.isReadable?.() === false;
    },

    // Throws like productionsService.getAll() when this browser's productions can't be read
    getProductions() {
      if (isCloud()) return state.productions.slice();
      return global.productionsService ? global.productionsService.getAll() : readArray('showsuite_productions');
    },

    getProductionStaff(productionId) {
      if (isCloud()) {
        return state.staff.filter(c =>
          Array.isArray(c.staffProfile?.productions) &&
          c.staffProfile.productions.some(p => p.productionId === productionId)
        );
      }
      return global.contactsService?.getProductionStaff?.(productionId) || [];
    },

    getProductionEvents(productionId) {
      if (isCloud()) return Array.isArray(state.events[productionId]) ? state.events[productionId] : [];
      return readArray(`calendar_events_${productionId}`);
    },

    getPersonalEvents(actorId) {
      if (isCloud()) return state.personalEvents.slice();
      return readArray(`actor_calendar_${actorId}`);
    },

    // Local: saves like before. Cloud: saves to the performer's own profile (returns a promise).
    saveActor(actor) {
      if (isCloud()) return saveProfile(actor);
      global.actorsService.updateActor(actor.id, actor);
      global.actorAuthService?.updateSession?.(actor);
      return Promise.resolve(actor);
    },

    getThreads() {
      return Object.values(state.threads).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    },

    getUnreadCount() {
      return Object.values(state.threads).reduce((total, t) =>
        total + (t.messages || []).filter(m => m.senderId !== ME && !(m.readBy || []).includes(ME)).length, 0);
    },

    signOut() {
      if (isCloud()) return signOut();
      global.actorAuthService?.logout?.();
      return Promise.resolve();
    }
  };

  start();
})(window);
