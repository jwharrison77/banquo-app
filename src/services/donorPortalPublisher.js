/**
 * Cloud saving, step 4: the theatre's side of donor sign in.
 *
 * Runs only in a browser where cloud saving is on (step 2) and the theatre's
 * staff member is signed in. A moment after the theatre's data reaches the cloud it:
 *   1. lists each donor's email in donor_roster (donor contacts with an email);
 *   2. writes each donor's private copy to donor_portal_data: their own contact
 *      details, their own gifts (without staff notes or allocations), their rank among
 *      donors, receipts for their money gifts, the upcoming shows and the
 *      theatre's name. Nothing about other donors, budgets or staff.
 *
 * Before that it brings in what donors sent from home: changes to their own details
 * (into showsuite_contacts, never their email) and pledges (into banquo_pledges, which
 * never count in any total). Each is cleared from the cloud once it's saved here.
 *
 * If the saved contacts or donations can't be read, it does nothing at all, so a
 * damaged list can never empty the cloud copy. Bookkeeping key: banquo_donor_portal_published.
 */
(function (global) {
  'use strict';

  const PUBLISHED_KEY = 'banquo_donor_portal_published';
  const DELAY = 4000;
  const MAX_SHOWS = 20;
  const DONATION_FIELDS = [
    'id', 'amount', 'date', 'paymentMethod', 'donationType', 'campaignType', 'campaignName',
    'restrictionType', 'designatedProductionTitle', 'restrictionPurpose', 'acknowledgmentSent'
  ];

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
  function readObject(key, fallback) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || 'null');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeObject(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.error('donorPortalPublisher: could not save', key, e); }
  }

  function cleanEmail(email) {
    const e = String(email || '').trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 320 ? e : '';
  }
  function fingerprint(value) {
    let h = 5381;
    for (let i = 0; i < value.length; i++) h = ((h * 33) ^ value.charCodeAt(i)) >>> 0;
    return value.length + ':' + h.toString(36);
  }
  function text(value) {
    return typeof value === 'string' ? value : undefined;
  }

  // ---------- Building a donor's private copy ----------
  function giftsOf(contactId, donations) {
    return donations.filter(d => d && (d.contactId === contactId || d.donorId === contactId));
  }

  // Lifetime totals per donor, highest first, as the portal's Top Donor badge counts them
  function ranks(donations) {
    const totals = {};
    donations.forEach(d => {
      const key = d && (d.contactId || d.donorId);
      if (!key) return;
      totals[key] = (totals[key] || 0) + (parseFloat(d.amount) || 0);
    });
    const out = {};
    Object.entries(totals).sort((a, b) => b[1] - a[1]).forEach(([id], i) => { out[id] = i + 1; });
    return out;
  }

  // The theatre's name, tax ID and address for receipts. Settings has these in two places
  // (Acknowledgment Templates, Organization Info, and Settings, Organization), so the
  // first one filled in wins.
  function receiptOrg() {
    const ack = global.acknowledgmentService;
    const info = (ack && ack.loadOrgInfo && ack.loadOrgInfo()) || {};
    const org = readObject('showsuite_organization', {});
    const addr = org.address && typeof org.address === 'object' ? org.address : {};
    const orgAddress = [
      [addr.street1, addr.street2].filter(Boolean).join(', '),
      [[addr.city, addr.state].filter(Boolean).join(', '), addr.postalCode].filter(Boolean).join(' ')
    ].filter(Boolean).join('\n');
    return {
      name: String(info.name || '').trim() || String(org.name || '').trim(),
      ein: String(info.ein || '').trim() || String(org.taxId || '').trim(),
      address: String(info.address || '').trim() || (typeof org.address === 'string' ? org.address.trim() : orgAddress)
    };
  }

  // A gift date like 2026-12-31 is a calendar day, so read it as that day here
  // rather than as midnight in London.
  function giftDay(value) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
  }

  // A receipt for each money gift, from the theatre's own receipt template. Only once the
  // theatre has entered its name and tax ID in Settings, so a donor never gets a receipt
  // with blanks in it. Gifts of goods or services get none, since their value is the
  // donor's to state, not the theatre's.
  function receiptsFor(contact, gifts) {
    const ack = global.acknowledgmentService;
    if (!ack || !contact) return [];
    const org = receiptOrg();
    if (!org.name || !org.ein) return [];
    let template = '';
    try { template = String((ack.loadTemplates() || {}).receiptTemplate || ''); } catch (e) { template = ''; }
    if (!template) return [];
    const firstName = text(contact.firstName) || String(contact.name || '').split(' ')[0] || '';
    const lastName = text(contact.lastName) || String(contact.name || '').split(' ').slice(1).join(' ');
    return gifts.filter(d => d && d.id && d.date && (!d.donationType || d.donationType === 'monetary') && (parseFloat(d.amount) || 0) > 0).map(d => {
      const day = giftDay(d.date);
      const amount = parseFloat(d.amount) || 0;
      const money = global.formatMoney ? global.formatMoney(amount)
        : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
      const values = {
        '{{donor_name}}': `${firstName} ${lastName}`.trim(),
        '{{first_name}}': firstName,
        '{{last_name}}': lastName,
        '{{amount}}': money,
        '{{date}}': isNaN(day) ? String(d.date) : day.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        '{{campaign}}': text(d.campaignName) || 'General Operating Fund',
        '{{org_name}}': org.name,
        '{{org_address}}': org.address,
        '{{ein}}': org.ein,
        '{{receipt_number}}': `R-${isNaN(day) ? new Date().getFullYear() : day.getFullYear()}-${String(d.id).substring(0, 6)}`
      };
      let body = template;
      Object.keys(values).forEach(key => { body = body.split(key).join(values[key]); });
      return { id: 'receipt-' + d.id, name: `Receipt for your ${money} gift`, date: d.date, type: 'tax-receipt', text: body };
    });
  }

  function upcomingShows(productions) {
    const now = new Date();
    const shows = [];
    productions.forEach(p => {
      if (!p || !Array.isArray(p.calendar)) return;
      p.calendar.forEach(ev => {
        if (!ev || ev.type !== 'show') return;
        const when = new Date(ev.start || ev.date);
        if (isNaN(when) || when < now) return;
        shows.push({
          id: ev.id,
          title: text(ev.title),
          date: ev.date,
          start: ev.start,
          time: text(ev.time),
          location: text(ev.location),
          description: text(ev.description),
          productionTitle: text(p.title) || text(p.name) || ''
        });
      });
    });
    shows.sort((a, b) => new Date(a.start || a.date) - new Date(b.start || b.date));
    return shows.slice(0, MAX_SHOWS);
  }

  // What a donor can direct a pledge to: open productions and active campaigns, names only
  function givingOptions(productions) {
    const campaigns = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem('showsuite_campaigns') || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    })();
    const closed = ['cancelled', 'closed', 'archived'];
    return {
      productions: productions
        .filter(p => p && p.id && !(typeof p.status === 'string' && closed.includes(p.status.toLowerCase())))
        .map(p => ({ id: p.id, title: text(p.title) || text(p.name) || 'Untitled production' })),
      campaigns: campaigns
        .filter(c => c && c.id && (!c.status || String(c.status).toLowerCase() === 'active'))
        .map(c => ({ id: c.id, name: text(c.name) || 'Campaign' }))
    };
  }

  function pledgesOf(contactId, pledges) {
    return pledges.filter(p => p && p.contactId === contactId).map(p => ({
      id: p.id, amount: p.amount, giftTo: p.giftTo, pledgedAt: p.pledgedAt, status: 'pledged'
    }));
  }

  function buildCopy(contact, donations, rankMap, shows, pledges, giving) {
    const profile = contact.donorProfile && typeof contact.donorProfile === 'object' ? contact.donorProfile : {};
    const gifts = giftsOf(contact.id, donations);
    return {
      donor: JSON.stringify({
        id: contact.id,
        name: text(contact.name) || `${text(contact.firstName) || ''} ${text(contact.lastName) || ''}`.trim(),
        firstName: text(contact.firstName) || '',
        lastName: text(contact.lastName) || '',
        email: text(contact.email) || '',
        phone: text(contact.phone) || '',
        address: contact.address && (typeof contact.address === 'string' || typeof contact.address === 'object') ? contact.address : '',
        isDonor: true,
        donorProfile: {
          bio: text(profile.bio) || '',
          photoUrl: text(profile.photoUrl) || '',
          preferences: profile.preferences && typeof profile.preferences === 'object' ? profile.preferences : {}
        }
      }),
      donations: JSON.stringify(gifts.map(d => {
        const copy = {};
        DONATION_FIELDS.forEach(f => { if (d[f] !== undefined) copy[f] = d[f]; });
        return copy;
      })),
      rank: JSON.stringify(rankMap[contact.id] || 0),
      receipts: JSON.stringify(receiptsFor(contact, gifts)),
      shows: JSON.stringify(shows),
      pledges: JSON.stringify(pledgesOf(contact.id, pledges || [])),
      giving: JSON.stringify(giving || { productions: [], campaigns: [] }),
      theatre: JSON.stringify({ name: text(readObject('showsuite_organization', {}).name) || 'Your theatre' })
    };
  }

  // ---------- Bringing in what donors sent from home ----------
  function cleanText(value, max) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }

  // Only the details a donor may change: never their email (it links them to this record),
  // never anything about their gifts.
  function applyEdit(contact, edit) {
    const next = { ...contact };
    const name = cleanText(edit.name, 200);
    if (name) {
      const parts = name.split(/\s+/);
      next.name = name;
      next.firstName = parts[0] || '';
      next.lastName = parts.slice(1).join(' ');
    }
    if (typeof edit.phone === 'string') next.phone = cleanText(edit.phone, 50);
    if (typeof edit.address === 'string') next.address = cleanText(edit.address, 500);
    const profile = contact.donorProfile && typeof contact.donorProfile === 'object' ? contact.donorProfile : {};
    const theirs = edit.donorProfile && typeof edit.donorProfile === 'object' ? edit.donorProfile : {};
    const photo = typeof theirs.photoUrl === 'string' && (theirs.photoUrl === '' || theirs.photoUrl.startsWith('data:image/'))
      ? theirs.photoUrl : profile.photoUrl;
    const prefs = theirs.preferences && typeof theirs.preferences === 'object' ? theirs.preferences : {};
    next.donorProfile = {
      ...profile,
      bio: typeof theirs.bio === 'string' ? cleanText(theirs.bio, 5000) : profile.bio,
      photoUrl: photo,
      preferences: {
        ...(profile.preferences && typeof profile.preferences === 'object' ? profile.preferences : {}),
        emailUpdates: prefs.emailUpdates !== false,
        eventInvites: prefs.eventInvites !== false,
        mailingList: prefs.mailingList !== false
      }
    };
    next.updatedAt = new Date().toISOString();
    return next;
  }

  async function bringInEdits(c, theatreId, contacts) {
    const { data, error } = await c.from('donor_profile_edits')
      .select('contact_id, value, updated_at').eq('theatre_id', theatreId);
    if (error) throw error;
    if (!data || !data.length) return contacts;
    let next = contacts;
    const done = [];
    data.forEach(row => {
      let edit = null;
      try { edit = JSON.parse(row.value); } catch (e) { edit = null; }
      const known = next.some(ct => ct && String(ct.id) === row.contact_id && ct.isDonor);
      if (edit && typeof edit === 'object' && known) {
        next = next.map(ct => (ct && String(ct.id) === row.contact_id ? applyEdit(ct, edit) : ct));
      }
      done.push(row);
    });
    try {
      localStorage.setItem('showsuite_contacts', JSON.stringify(next));
    } catch (e) {
      // Not enough room in this browser: keep the changes in the cloud and try next time
      console.error('donorPortalPublisher: could not save donors\' changes:', e);
      return contacts;
    }
    try { global.dispatchEvent(new CustomEvent('contactsUpdated')); } catch (e) { /* ignore */ }
    // Clear only the rows that were brought in, and only if the donor hasn't changed them since
    for (const row of done) {
      const { error: clearError } = await c.from('donor_profile_edits').delete()
        .eq('theatre_id', theatreId).eq('contact_id', row.contact_id).eq('updated_at', row.updated_at);
      if (clearError) throw clearError;
    }
    return next;
  }

  async function bringInPledges(c, theatreId, contacts) {
    const pledges = global.pledgesService;
    if (!pledges || !pledges.isReadable()) return;
    const { data, error } = await c.from('donor_pledges')
      .select('id, contact_id, value, created_at').eq('theatre_id', theatreId);
    if (error) throw error;
    if (!data || !data.length) return;
    const fresh = [];
    data.forEach(row => {
      if (!contacts.some(ct => ct && String(ct.id) === row.contact_id && ct.isDonor)) return;
      let raw = null;
      try { raw = JSON.parse(row.value); } catch (e) { raw = null; }
      const pledge = pledges.clean({ ...(raw || {}), id: row.id, pledgedAt: row.created_at }, row.contact_id);
      if (pledge) fresh.push(pledge);
    });
    try {
      pledges.addMany(fresh);
    } catch (e) {
      console.error('donorPortalPublisher: could not save pledges:', e);
      return; // leave them in the cloud and try next time
    }
    // Everything read is now saved here (or wasn't usable), so clear it from the cloud
    const ids = data.map(r => r.id);
    for (let i = 0; i < ids.length; i += 100) {
      const { error: clearError } = await c.from('donor_pledges').delete()
        .eq('theatre_id', theatreId).in('id', ids.slice(i, i + 100));
      if (clearError) throw clearError;
    }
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

    let contacts = readList('showsuite_contacts');
    const donations = readList('showsuite_donations');
    if (contacts === null || donations === null) return; // never act on a list that can't be read
    const productions = readList('showsuite_productions') || [];
    running = true;
    try {
      try {
        contacts = await bringInEdits(c, link.theatreId, contacts);
        await bringInPledges(c, link.theatreId, contacts);
      } catch (error) {
        // Before step 4 part two's database setup, these tables don't exist yet
        console.error('donorPortalPublisher: could not bring in donors\' changes or pledges:', error);
      }
      const rankMap = ranks(donations);
      const shows = upcomingShows(productions);
      const pledgeList = global.pledgesService ? global.pledgesService.getAll() : [];
      const giving = givingOptions(productions);
      const roster = {};
      const copies = {};
      contacts.forEach(contact => {
        if (!contact || !contact.id || !contact.isDonor) return;
        const email = cleanEmail(contact.email);
        if (!email) return;
        const id = String(contact.id);
        roster[id] = { contact_id: id, email };
        copies[id] = buildCopy(contact, donations, rankMap, shows, pledgeList, giving);
      });

      const record = readObject(PUBLISHED_KEY, {});
      const known = record.theatreId === link.theatreId && record.fp && typeof record.fp === 'object' ? record.fp : {};
      const fp = {};

      const { data: cloudRoster, error: rosterReadError } = await c.from('donor_roster')
        .select('contact_id').eq('theatre_id', link.theatreId);
      if (rosterReadError) throw rosterReadError;
      const { data: cloudCopies, error: copiesReadError } = await c.from('donor_portal_data')
        .select('contact_id, key').eq('theatre_id', link.theatreId);
      if (copiesReadError) throw copiesReadError;
      const inCloudRoster = {};
      (cloudRoster || []).forEach(r => { inCloudRoster[r.contact_id] = true; });
      const inCloudCopies = {};
      (cloudCopies || []).forEach(r => { inCloudCopies[r.contact_id + '|' + r.key] = true; });

      // Roster first, since each private copy hangs off its roster row
      const rosterRows = [];
      Object.values(roster).forEach(row => {
        const id = 'roster|' + row.contact_id;
        fp[id] = fingerprint(row.email);
        if (!inCloudRoster[row.contact_id] || known[id] !== fp[id]) rosterRows.push({ theatre_id: link.theatreId, ...row });
      });
      for (let i = 0; i < rosterRows.length; i += 200) {
        const { error } = await c.from('donor_roster')
          .upsert(rosterRows.slice(i, i + 200), { onConflict: 'theatre_id,contact_id' });
        if (error) throw error;
      }

      const copyRows = [];
      Object.keys(copies).forEach(contactId => {
        Object.keys(copies[contactId]).forEach(key => {
          const id = contactId + '|' + key;
          const value = copies[contactId][key];
          fp[id] = fingerprint(value);
          if (!inCloudCopies[id] || known[id] !== fp[id]) copyRows.push({ theatre_id: link.theatreId, contact_id: contactId, key, value });
        });
      });
      for (let i = 0; i < copyRows.length; i += 50) {
        const { error } = await c.from('donor_portal_data')
          .upsert(copyRows.slice(i, i + 50), { onConflict: 'theatre_id,contact_id,key' });
        if (error) throw error;
      }

      // Roster rows for donors removed, no longer donors or without an email.
      // Their copies go with them (the database removes them along with the roster row).
      const staleRoster = (cloudRoster || []).map(r => r.contact_id).filter(id => !roster[id]);
      for (let i = 0; i < staleRoster.length; i += 200) {
        const { error } = await c.from('donor_roster').delete()
          .eq('theatre_id', link.theatreId).in('contact_id', staleRoster.slice(i, i + 200));
        if (error) throw error;
      }

      writeObject(PUBLISHED_KEY, { theatreId: link.theatreId, fp, at: new Date().toISOString() });
    } catch (error) {
      // Logged only: the theatre's own saving is unaffected, and the next save tries again
      console.error('donorPortalPublisher: could not update donor portal copies:', error);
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

  global.donorPortalPublisher = { publish, buildCopy, receiptsFor, ranks, givingOptions, applyEdit };
})(window);
