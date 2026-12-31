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
 * A donor's changes to their details and their pledges go to donor_profile_edits and
 * donor_pledges, for the one theatre they're looking at. That theatre's browser brings
 * them in. Until it does, this donor still sees them here.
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
    theatres: [],         // one entry per theatre that has this donor: { id, name, donor, donations, rank, receipts, shows, pledges, giving }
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
      const theatre = { id: theatreId, name: 'Your theatre', donor: null, donations: [], rank: 0, receipts: [], shows: [], pledges: [], giving: { productions: [], campaigns: [] } };
      const seenPledges = {};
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
        const pledges = parse(keys.pledges, []);
        if (Array.isArray(pledges)) {
          pledges.forEach(p => {
            if (!p || typeof p !== 'object' || !p.id || seenPledges[p.id]) return;
            seenPledges[p.id] = true;
            theatre.pledges.push(p);
          });
        }
        const giving = parse(keys.giving, null);
        if (giving && typeof giving === 'object' && Array.isArray(giving.productions) && Array.isArray(giving.campaigns)) {
          theatre.giving = giving;
        }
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
      await overlayPending(c, theatres);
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

  // What this donor sent that their theatre hasn't brought in yet, so it still shows here.
  // Before step 4 part two's database setup these tables don't exist; then nothing is added.
  async function overlayPending(c, theatres) {
    try {
      const { data: edits, error: editsError } = await c.from('donor_profile_edits').select('theatre_id, contact_id, value');
      if (editsError) throw editsError;
      (edits || []).forEach(row => {
        const t = theatres.find(x => x.id === row.theatre_id && x.donor && String(x.donor.id) === row.contact_id);
        const edit = parse(row.value, null);
        if (t && edit && typeof edit === 'object') t.donor = withEdit(t.donor, edit);
      });
      const { data: pledges, error: pledgesError } = await c.from('donor_pledges').select('id, theatre_id, value, created_at');
      if (pledgesError) throw pledgesError;
      (pledges || []).forEach(row => {
        const t = theatres.find(x => x.id === row.theatre_id);
        const p = parse(row.value, null);
        if (!t || !p || typeof p !== 'object' || t.pledges.some(x => x.id === row.id)) return;
        t.pledges.push({ id: row.id, amount: parseFloat(p.amount) || 0, giftTo: typeof p.giftTo === 'string' ? p.giftTo : '', pledgedAt: row.created_at, status: 'pledged' });
      });
    } catch (error) {
      console.error('donorCloudService: could not read changes waiting for the theatre:', error);
    }
  }

  // The donor's details with their changes on top, the same fields the theatre brings in
  function withEdit(donor, edit) {
    const next = { ...donor };
    if (typeof edit.name === 'string' && edit.name.trim()) {
      const parts = edit.name.trim().split(/\s+/);
      next.name = edit.name.trim();
      next.firstName = parts[0] || '';
      next.lastName = parts.slice(1).join(' ');
    }
    if (typeof edit.phone === 'string') next.phone = edit.phone;
    if (typeof edit.address === 'string') next.address = edit.address;
    const theirs = edit.donorProfile && typeof edit.donorProfile === 'object' ? edit.donorProfile : {};
    next.donorProfile = { ...(donor.donorProfile || {}), ...theirs };
    return next;
  }

  function friendlyWriteError(error, what) {
    console.error('donorCloudService: could not save', what, error);
    if (isNetworkError(error)) {
      return `Banquo couldn't reach the cloud, so your ${what} wasn't sent. Check your internet connection, then try again.`;
    }
    return `Your ${what} wasn't sent. Wait a minute, then try again.`;
  }

  const ENDED_MESSAGE = {
    pledge: "Your sign in has ended, so your pledge wasn't sent. Sign in again, then send it.",
    profile: "Your sign in has ended, so your changes weren't sent. Sign in again, then save them."
  };

  // True when the cloud refused a save because this donor's sign in has ended, not
  // because of a passing problem. Asks the cloud who is signed in to be sure.
  async function signInEnded(c, error) {
    if (isNetworkError(error)) return false;
    const code = String((error && error.code) || '');
    if ((error && error.status === 401) || code === 'PGRST301' || code === 'PGRST302') return true;
    try {
      const { data, error: userError } = await c.auth.getUser();
      if (userError) return !isNetworkError(userError);
      return !(data && data.user);
    } catch (e) {
      return false;
    }
  }

  // Shows the message, then takes the donor back to the sign in screen.
  async function writeFailed(c, error, what) {
    if (await signInEnded(c, error)) {
      console.error('donorCloudService: sign in ended, could not save', what, error);
      setTimeout(signOut, 0);
      return new Error(ENDED_MESSAGE[what]);
    }
    return new Error(friendlyWriteError(error, what));
  }

  async function saveProfile(edit) {
    const c = getClient();
    const t = selected();
    if (!c || !state.user || !t || !t.donor) throw new Error('Sign in again to save your profile.');
    const value = JSON.stringify(edit);
    if (value.length > 7500000) throw new Error('Your photo is too big to save. Choose a smaller photo, then save again.');
    const { error } = await c.from('donor_profile_edits')
      .upsert({ theatre_id: t.id, contact_id: String(t.donor.id), value }, { onConflict: 'theatre_id,contact_id' });
    if (error) throw await writeFailed(c, error, 'profile');
    t.donor = withEdit(t.donor, edit);
    emit();
  }

  async function addPledge(pledge) {
    const c = getClient();
    const t = selected();
    if (!c || !state.user || !t || !t.donor) throw new Error('Sign in again to send your pledge.');
    const value = JSON.stringify(pledge);
    if (value.length > 20000) throw new Error('Your note is too long. Shorten it, then try again.');
    const { data, error } = await c.from('donor_pledges')
      .insert({ theatre_id: t.id, contact_id: String(t.donor.id), value }).select('id, created_at');
    if (error) throw await writeFailed(c, error, 'pledge');
    const row = data && data[0];
    t.pledges.push({ id: row ? row.id : `pending_${Date.now()}`, amount: pledge.amount, giftTo: pledge.giftTo, pledgedAt: row ? row.created_at : new Date().toISOString(), status: 'pledged' });
    emit();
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
    saveProfile,
    addPledge,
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

    // Only staff can change a donor's email, since it's what links the donor to this record
    canEditEmail() {
      return !isCloud();
    },

    saveProfile(updates) {
      if (isCloud()) return saveProfile(updates);
      const donor = localDonor();
      if (!donor) return Promise.reject(new Error('Sign in again to save your profile.'));
      global.contactsService.updateContact(donor.id, updates);
      return Promise.resolve();
    },

    getPledges() {
      if (isCloud()) {
        const t = selected();
        return t ? t.pledges.slice() : [];
      }
      const donor = localDonor();
      if (!donor || !global.pledgesService) return [];
      return global.pledgesService.getAll().filter(p => p.contactId === donor.id);
    },

    // Open productions and active campaigns a pledge can go to
    getGivingOptions() {
      if (isCloud()) {
        const t = selected();
        return t ? { productions: t.giving.productions.slice(), campaigns: t.giving.campaigns.slice(), productionsReadable: true }
          : { productions: [], campaigns: [], productionsReadable: true };
      }
      const productionsReadable = global.productionsService?.isReadable ? global.productionsService.isReadable() : true;
      const productions = (productionsReadable && global.productionsService ? global.productionsService.getAll() : [])
        .filter(p => p && (!p.status || !['cancelled', 'closed', 'archived'].includes(String(p.status).toLowerCase())))
        .map(p => ({ id: p.id, title: p.title }));
      const campaigns = (global.CampaignsService ? global.CampaignsService.getActiveCampaigns() : [])
        .map(c => ({ id: c.id, name: c.name }));
      return { productions, campaigns, productionsReadable };
    },

    addPledge(pledge) {
      if (isCloud()) return addPledge(pledge);
      const donor = localDonor();
      if (!donor || !global.pledgesService) return Promise.reject(new Error("Pledges aren't available right now."));
      global.pledgesService.add(pledge, donor.id);
      return Promise.resolve();
    },

    signOut() {
      if (isCloud()) return signOut();
      global.donorAuthService?.clearSession?.();
      return Promise.resolve();
    }
  };

  start();
})(window);
