/**
 * Cloud saving, step 4: donor sign in.
 *
 * A donor signs in to the donor portal with an emailed code on any device. What they
 * see comes only from donor_portal_data, which the database lets them read only for a
 * theatre's donor record under the same confirmed email.
 *
 * Nothing here writes any theatre localStorage key. Cloud data is kept in memory, so a
 * donor signing in on a theatre's computer can never overwrite its data. The sign in
 * session is kept under banquo_donor_session, apart from staff and performer sign in.
 *
 * window.donorPortalData is the one place the donor portal reads from. With no donor
 * signed in it reads this browser's data exactly as before (staff "view as donor").
 */
(function (global) {
  'use strict';

  const SESSION_KEY = 'banquo_donor_session';

  let client = null;
  const state = {
    status: 'signed-out', // signed-out | loading | ready | error
    user: null,
    theatres: [],         // one entry per theatre that has this donor: { id, name, donor, donations, rank, receipts, shows }
    theatreId: null,      // the theatre the donor is looking at
    error: ''
  };

  // ---------- Sign in client (separate from staff and performer sign in) ----------
  function isAvailable() {
    return !!(global.cloudAuthService && global.cloudAuthService.isConfigured() && global.cloudAuthService.isLibraryLoaded());
  }

  function getClient() {
    if (client) return client;
    if (!isAvailable()) return null;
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
      console.error('donorCloudService: could not start the sign in service:', error);
      client = null;
    }
    return client;
  }

  function emit() {
    try { global.dispatchEvent(new CustomEvent('banquo-donor-updated', { detail: { status: state.status } })); } catch (e) { /* ignore */ }
  }
  function setState(patch) {
    Object.assign(state, patch);
    emit();
  }

  function isNetworkError(error) {
    const message = String((error && error.message) || error || '').toLowerCase();
    return message.includes('fetch') || message.includes('network') || message.includes('failed to');
  }

  async function sendCode(email) {
    const c = getClient();
    if (!c) throw new Error("Donor sign in isn't set up for this copy of Banquo.");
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
    if (!c) throw new Error("Donor sign in isn't set up for this copy of Banquo.");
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
    if (user) {
      // A staff "view as donor" left on this computer must not show instead of this donor
      global.donorAuthService?.clearSession?.();
      await load(user);
    }
    return user;
  }

  function clearState() {
    setState({ status: 'signed-out', user: null, theatres: [], theatreId: null, error: '' });
  }

  async function signOut() {
    const c = getClient();
    try {
      if (c) {
        const { error } = await c.auth.signOut({ scope: 'local' });
        if (error) throw error;
      }
    } catch (error) {
      console.error('donorCloudService: sign out failed, clearing the local session:', error);
      try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* storage unavailable */ }
    }
    clearState();
  }

  // Staff opened "view as donor" on this computer: stop showing the signed in donor
  // straight away, and finish signing them out in the background.
  function endForPreview() {
    if (state.status === 'signed-out') return;
    clearState();
    signOut();
  }

  // ---------- Reading the cloud ----------
  function parse(value, fallback) {
    try {
      const parsed = JSON.parse(value);
      return parsed ?? fallback;
    } catch (e) {
      return fallback;
    }
  }

  // One theatre can have the same person as a donor more than once under one email.
  // Those records are all this donor, so their gifts and receipts are combined.
  function buildFromRows(rows) {
    const groups = {};
    (rows || []).forEach(row => {
      if (!row || typeof row.value !== 'string') return;
      const t = (groups[row.theatre_id] = groups[row.theatre_id] || {});
      (t[row.contact_id] = t[row.contact_id] || {})[row.key] = row.value;
    });
    return Object.keys(groups).map(theatreId => {
      const records = Object.values(groups[theatreId]);
      const theatre = { id: theatreId, name: 'Your theatre', donor: null, donations: [], rank: 0, receipts: [], shows: [] };
      const seenGifts = {};
      const seenReceipts = {};
      records.forEach(keys => {
        const info = parse(keys.theatre, {});
        if (info && typeof info.name === 'string' && info.name) theatre.name = info.name;
        const donor = parse(keys.donor, null);
        if (!theatre.donor && donor && typeof donor === 'object') theatre.donor = donor;
        const gifts = parse(keys.donations, []);
        if (Array.isArray(gifts)) {
          gifts.forEach(g => {
            if (!g || typeof g !== 'object') return;
            if (g.id && seenGifts[g.id]) return;
            if (g.id) seenGifts[g.id] = true;
            theatre.donations.push(g);
          });
        }
        const rank = parse(keys.rank, 0);
        if (typeof rank === 'number' && rank > 0 && (!theatre.rank || rank < theatre.rank)) theatre.rank = rank;
        const receipts = parse(keys.receipts, []);
        if (Array.isArray(receipts)) {
          receipts.forEach(r => {
            if (!r || typeof r !== 'object' || typeof r.text !== 'string') return;
            if (r.id && seenReceipts[r.id]) return;
            if (r.id) seenReceipts[r.id] = true;
            theatre.receipts.push(r);
          });
        }
        const shows = parse(keys.shows, []);
        if (Array.isArray(shows) && !theatre.shows.length) theatre.shows = shows.filter(s => s && typeof s === 'object');
      });
      return theatre;
    }).filter(t => t.donor).sort((a, b) => a.name.localeCompare(b.name));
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
        console.error('donorCloudService: could not read the sign in session:', error);
      }
    }
    if (!user) {
      clearState();
      return;
    }
    setState({ status: 'loading', user, error: '' });
    try {
      const { data: rows, error } = await c.from('donor_portal_data').select('theatre_id, contact_id, key, value');
      if (error) throw error;
      const theatres = buildFromRows(rows);
      const keep = theatres.some(t => t.id === state.theatreId) ? state.theatreId : (theatres[0] ? theatres[0].id : null);
      setState({ status: 'ready', theatres, theatreId: keep, error: '' });
    } catch (error) {
      console.error('donorCloudService: could not load the portal:', error);
      setState({
        status: 'error',
        error: isNetworkError(error)
          ? "Banquo couldn't reach the cloud. Check your internet connection, then try again."
          : "Your portal didn't load. Wait a minute, then try again."
      });
    }
  }

  function retry() {
    return load(state.user);
  }

  function start() {
    if (!isAvailable()) return;
    let hasSession = false;
    try { hasSession = !!localStorage.getItem(SESSION_KEY); } catch (e) { /* storage unavailable */ }
    if (hasSession) {
      state.status = 'loading'; // so the first screen shows Loading, not the sign in form
      load();
    }
  }

  function selected() {
    return state.theatres.find(t => t.id === state.theatreId) || null;
  }

  global.donorCloudService = {
    isAvailable,
    sendCode,
    verifyCode,
    signOut,
    endForPreview,
    retry,
    getStatus: () => state.status,
    getError: () => state.error,
    getEmail: () => (state.user && state.user.email) || '',
    getTheatres: () => state.theatres.map(t => ({ id: t.id, name: t.name })),
    getTheatreId: () => state.theatreId,
    selectTheatre(id) {
      if (state.theatres.some(t => t.id === id)) setState({ theatreId: id });
    },
    buildFromRows
  };

  // ---------- What the donor portal reads ----------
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

  function localDonor() {
    return global.donorAuthService?.getCurrentDonor?.() || null;
  }
  function localGifts(donorId) {
    const all = global.donationsService?.loadDonations?.() || readArray('showsuite_donations');
    return all.filter(d => d && (d.contactId === donorId || d.donorId === donorId));
  }

  global.donorPortalData = {
    isCloud,
    status: () => state.status,
    error: () => state.error,

    // True when someone can see the portal: a donor signed in here, or a staff preview
    isSignedIn() {
      return isCloud() || !!global.donorAuthService?.isAuthenticated?.();
    },

    getDonor() {
      if (isCloud()) {
        const t = selected();
        return t ? t.donor : null;
      }
      return localDonor();
    },

    getDonations() {
      if (isCloud()) {
        const t = selected();
        return t ? t.donations.slice() : [];
      }
      const donor = localDonor();
      return donor ? localGifts(donor.id) : [];
    },

    // Place among this theatre's donors by lifetime giving (0 when not ranked)
    getRank() {
      if (isCloud()) {
        const t = selected();
        return t ? t.rank : 0;
      }
      const donor = localDonor();
      if (!donor || !global.donorPortalPublisher) return 0;
      const all = global.donationsService?.loadDonations?.() || readArray('showsuite_donations');
      return global.donorPortalPublisher.ranks(all)[donor.id] || 0;
    },

    productionsUnreadable() {
      if (isCloud()) return false;
      return global.productionsService?.isReadable?.() === false;
    },

    getShows() {
      const now = new Date();
      const isUpcoming = (ev) => ev && new Date(ev.start || ev.date) >= now;
      if (isCloud()) {
        const t = selected();
        return t ? t.shows.filter(isUpcoming) : [];
      }
      if (global.productionsService?.isReadable?.() === false) return [];
      const productions = global.productionsService ? global.productionsService.getAll() : readArray('showsuite_productions');
      const shows = [];
      productions.forEach(prod => {
        if (!prod || !Array.isArray(prod.calendar)) return;
        prod.calendar.forEach(ev => {
          if (ev && ev.type === 'show' && isUpcoming(ev)) shows.push({ ...ev, productionTitle: prod.title });
        });
      });
      return shows;
    },

    getReceipts() {
      if (isCloud()) {
        const t = selected();
        return t ? t.receipts.slice() : [];
      }
      const donor = localDonor();
      if (!donor || !global.donorPortalPublisher) return [];
      return global.donorPortalPublisher.receiptsFor(donor, localGifts(donor.id));
    },

    getTheatreName() {
      if (isCloud()) {
        const t = selected();
        return t ? t.name : '';
      }
      try {
        const org = JSON.parse(localStorage.getItem('showsuite_organization') || '{}');
        return (org && typeof org.name === 'string' && org.name) || '';
      } catch (e) {
        return '';
      }
    },

    signOut() {
      if (isCloud()) return signOut();
      global.donorAuthService?.clearSession?.();
      return Promise.resolve();
    }
  };

  start();
})(window);
