/**
 * Pledges (cloud saving, step 4 part two).
 *
 * A pledge is a gift a donor said they'd like to give from the donor portal. Banquo can't
 * take a payment, so a pledge is kept apart from donations and never counts in any total.
 * Staff mark it received once it's paid, which records it as a real donation, or remove it.
 *
 * Saved under banquo_pledges, a list. Pledges sent from home reach this list through
 * donorPortalPublisher. Each change fires 'pledgesUpdated' and 'contactsUpdated' so the
 * Financial screens redraw.
 */
(function (global) {
  'use strict';

  const LS_KEY = 'banquo_pledges';
  const MAX_AMOUNT = 1000000;
  // The ones the donor portal offers. All of them are accepted by donationsService.
  const PAYMENT_METHODS = ['Credit Card', 'Debit Card', 'PayPal', 'Venmo', 'Bank Transfer', 'Check', 'Cash'];
  const GIFT_PATHS = ['general', 'production', 'restricted'];

  // Missing reads as empty. Unreadable returns null, so nothing overwrites it by mistake.
  function readRaw() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw === null) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function getAll() {
    return (readRaw() || []).filter(p => p && typeof p === 'object' && p.id);
  }

  function isReadable() {
    return readRaw() !== null;
  }

  function save(list) {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
    try {
      global.dispatchEvent(new CustomEvent('pledgesUpdated'));
      global.dispatchEvent(new CustomEvent('contactsUpdated'));
    } catch (e) { /* ignore */ }
  }

  function str(value, max) {
    return typeof value === 'string' ? value.trim().slice(0, max) : '';
  }

  function readList(key) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  // Builds a clean pledge from what a donor sent. Productions and campaigns are looked up
  // here by id, so a title or name always comes from the theatre's own data.
  // Returns null when the pledge isn't usable.
  function clean(raw, contactId) {
    if (!raw || typeof raw !== 'object' || !contactId) return null;
    const amount = Math.round((parseFloat(raw.amount) || 0) * 100) / 100;
    if (!(amount > 0) || amount > MAX_AMOUNT) return null;
    const path = GIFT_PATHS.includes(raw.giftPath) ? raw.giftPath : 'general';
    const productions = readList('showsuite_productions');
    const campaigns = readList('showsuite_campaigns');
    const production = path === 'production' ? productions.find(p => p && p.id === raw.productionId) : null;
    const campaign = raw.campaignId ? campaigns.find(c => c && c.id === raw.campaignId) : null;
    const purpose = path === 'restricted' ? str(raw.restrictionPurpose, 300) : '';
    if (path === 'production' && !production) return null;
    if (path === 'restricted' && !purpose) return null;
    const productionTitle = production ? (str(production.title, 200) || str(production.name, 200)) : '';
    const campaignName = campaign ? str(campaign.name, 200) : '';
    return {
      id: str(raw.id, 100) || `pledge_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      contactId: String(contactId),
      amount,
      paymentMethod: PAYMENT_METHODS.includes(raw.paymentMethod) ? raw.paymentMethod : null,
      notes: str(raw.notes, 1000),
      giftPath: path,
      campaignId: campaign ? campaign.id : null,
      campaignName: campaignName || (path === 'production' ? productionTitle : path === 'restricted' ? purpose : '') || null,
      designatedProductionId: production ? production.id : null,
      designatedProductionTitle: productionTitle || null,
      restrictionPurpose: purpose || null,
      giftTo: path === 'production' ? (productionTitle || 'this production')
        : path === 'restricted' ? (purpose || 'your chosen purpose')
          : (campaignName || 'General Support'),
      pledgedAt: str(raw.pledgedAt, 40) || new Date().toISOString(),
      status: 'pledged'
    };
  }

  // Adds pledges, skipping any already on the list. Returns how many were added.
  // Throws when the list can't be read or saved, so the caller knows nothing was kept.
  function addMany(pledges) {
    const current = readRaw();
    if (current === null) throw new Error("Banquo couldn't read the saved pledges.");
    const ids = {};
    current.forEach(p => { if (p && p.id) ids[p.id] = true; });
    const fresh = (pledges || []).filter(p => p && p.id && !ids[p.id]);
    if (!fresh.length) return 0;
    save(current.concat(fresh));
    notify(fresh);
    return fresh.length;
  }

  // A note under the staff bell for each new pledge. Its contactId stays empty, so it
  // only shows on the staff bell, never on a person's own bell.
  function notify(fresh) {
    if (!global.notificationsService) return;
    const contacts = readList('showsuite_contacts');
    fresh.forEach(p => {
      const c = contacts.find(x => x && x.id === p.contactId);
      const name = c ? (c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim() || c.email || 'A donor') : 'A donor';
      try {
        global.notificationsService.create({
          type: 'pledge',
          contactId: null,
          contactName: name,
          icon: '⏳',
          pledgeId: p.id,
          pledgeContactId: p.contactId,
          amount: p.amount,
          giftTo: p.giftTo
        });
      } catch (e) {
        console.error('pledgesService: could not add the pledge notification:', e);
      }
    });
  }

  function add(raw, contactId) {
    const pledge = clean(raw, contactId);
    if (!pledge) throw new Error('Check the amount and where the gift should go, then try again.');
    addMany([pledge]);
    return pledge;
  }

  // Records the pledge as a real donation dated today, then takes it off the list.
  function markReceived(id) {
    const current = readRaw();
    if (current === null) throw new Error("Banquo couldn't read the saved pledges.");
    const pledge = current.find(p => p && p.id === id);
    if (!pledge) throw new Error('That pledge is no longer on the list.');
    if (!global.donationsService) throw new Error("Donations aren't available right now.");
    const path = pledge.giftPath;
    const donation = global.donationsService.addDonation({
      contactId: pledge.contactId,
      amount: pledge.amount,
      date: new Date().toLocaleDateString('en-CA'),
      paymentMethod: pledge.paymentMethod,
      notes: pledge.notes,
      allocations: [],
      donationType: 'monetary',
      campaignType: path === 'production' ? 'production' : (path === 'general' && pledge.campaignId ? 'general' : null),
      campaignId: pledge.campaignId || null,
      campaignName: pledge.campaignName || null,
      restrictionType: path === 'production' ? 'production-specific' : path === 'restricted' ? 'restricted' : 'unrestricted',
      designatedProductionId: pledge.designatedProductionId || null,
      designatedProductionTitle: pledge.designatedProductionTitle || null,
      restrictionPurpose: pledge.restrictionPurpose || null
    });
    save(current.filter(p => p && p.id !== id));
    return donation;
  }

  function remove(id) {
    const current = readRaw();
    if (current === null) throw new Error("Banquo couldn't read the saved pledges.");
    save(current.filter(p => p && p.id !== id));
  }

  global.pledgesService = { getAll, isReadable, clean, add, addMany, markReceived, remove, PAYMENT_METHODS };
})(window);
