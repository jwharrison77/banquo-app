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

  // A receipt for each money gift, from the theatre's own receipt template. Only once the
  // theatre has entered its name and tax ID in Settings, so a donor never gets a receipt
  // with blanks in it. Gifts of goods or services get none, since their value is the
  // donor's to state, not the theatre's.
  function receiptsFor(contact, gifts) {
    const ack = global.acknowledgmentService;
    if (!ack || !contact) return [];
    const org = ack.loadOrgInfo() || {};
    if (!String(org.name || '').trim() || !String(org.ein || '').trim()) return [];
    const names = {
      firstName: text(contact.firstName) || String(contact.name || '').split(' ')[0] || '',
      lastName: text(contact.lastName) || String(contact.name || '').split(' ').slice(1).join(' ')
    };
    return gifts.filter(d => d && d.id && d.date && (!d.donationType || d.donationType === 'monetary') && (parseFloat(d.amount) || 0) > 0).map(d => {
      let body = '';
      try {
        body = ack.generateAcknowledgment('receipt', { ...d, id: String(d.id) }, names);
      } catch (e) {
        body = '';
      }
      const money = global.formatMoney ? global.formatMoney(parseFloat(d.amount) || 0) : String(d.amount);
      return { id: 'receipt-' + d.id, name: `Receipt for your ${money} gift`, date: d.date, type: 'tax-receipt', text: body };
    }).filter(r => r.text);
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

  function buildCopy(contact, donations, rankMap, shows) {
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
      theatre: JSON.stringify({ name: text(readObject('showsuite_organization', {}).name) || 'Your theatre' })
    };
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
    const user = await global.cloudAuthService.getUser();
    if (!user || user.id !== link.userId) return;

    const contacts = readList('showsuite_contacts');
    const donations = readList('showsuite_donations');
    if (contacts === null || donations === null) return; // never act on a list that can't be read
    const productions = readList('showsuite_productions') || [];
    running = true;
    try {
      const rankMap = ranks(donations);
      const shows = upcomingShows(productions);
      const roster = {};
      const copies = {};
      contacts.forEach(contact => {
        if (!contact || !contact.id || !contact.isDonor) return;
        const email = cleanEmail(contact.email);
        if (!email) return;
        const id = String(contact.id);
        roster[id] = { contact_id: id, email };
        copies[id] = buildCopy(contact, donations, rankMap, shows);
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

  global.donorPortalPublisher = { publish, buildCopy, receiptsFor, ranks };
})(window);
