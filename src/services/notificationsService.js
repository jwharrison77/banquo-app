(function (global) {
  'use strict';

  const STORAGE_KEY = 'showsuite_notifications';

  const generateId = () => 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

  const loadAll = () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      const parsed = data ? JSON.parse(data) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('notificationsService: Error loading notifications:', error);
      return [];
    }
  };

  const saveAll = (notifications) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
      window.dispatchEvent(new CustomEvent('notificationsUpdated'));
    } catch (error) {
      console.error('notificationsService: Error saving notifications:', error);
    }
  };

  const create = (data) => {
    const notifications = loadAll();
    const notification = {
      id: generateId(),
      // 'pledge' for a pledge from the donor portal; older notifications are invitations
      type: data.type || 'invitation',
      contactId: data.contactId,
      contactName: data.contactName || '',
      icon: data.icon || '🎭',
      eventId: data.eventId || null,
      eventTitle: data.eventTitle || '',
      eventDate: data.eventDate || '',
      productionId: data.productionId || null,
      productionTitle: data.productionTitle || '',
      invitedByName: data.invitedByName || 'Someone',
      invitedByRole: data.invitedByRole || '',
      ...(data.type === 'pledge' ? {
        pledgeId: data.pledgeId || null,
        pledgeContactId: data.pledgeContactId || null,
        amount: typeof data.amount === 'number' ? data.amount : null,
        giftTo: data.giftTo || ''
      } : {}),
      read: false,
      createdAt: new Date().toISOString()
    };
    notifications.push(notification);
    saveAll(notifications);
    return notification;
  };

  const getForContact = (contactId) => {
    return loadAll()
      .filter(n => n.contactId === contactId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const getAll = () => {
    return loadAll().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const getUnreadCountForContact = (contactId) => {
    return loadAll().filter(n => n.contactId === contactId && !n.read).length;
  };

  const markRead = (notificationId) => {
    const notifications = loadAll();
    const idx = notifications.findIndex(n => n.id === notificationId);
    if (idx === -1) return null;
    notifications[idx] = { ...notifications[idx], read: true };
    saveAll(notifications);
    return notifications[idx];
  };

  const markAllReadForContact = (contactId) => {
    const notifications = loadAll().map(n => n.contactId === contactId ? { ...n, read: true } : n);
    saveAll(notifications);
  };

  const getUnreadCountSince = (isoTimestamp) => {
    if (!isoTimestamp) return loadAll().length;
    return loadAll().filter(n => new Date(n.createdAt) > new Date(isoTimestamp)).length;
  };

  // ---------- What each viewer has read or cleared ----------
  // Kept apart from showsuite_notifications so that one viewer clearing or reading
  // an alert never changes it for anyone else (the invited person keeps their own
  // copy and `read` flag). Per browser, like the staff "seen at" time, so not synced.
  const VIEW_KEY = 'banquo_notifications_view';
  const STAFF_SEEN_KEY = 'showsuite_staff_notifications_seen_at';

  const asIdList = (value) => Array.isArray(value) ? value.filter(id => typeof id === 'string') : [];

  const loadView = () => {
    let parsed = null;
    try {
      const raw = localStorage.getItem(VIEW_KEY);
      parsed = raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.error('notificationsService: Error loading notification view:', error);
    }
    const staff = parsed && typeof parsed.staff === 'object' && parsed.staff ? parsed.staff : {};
    const contacts = parsed && typeof parsed.contacts === 'object' && parsed.contacts && !Array.isArray(parsed.contacts)
      ? parsed.contacts : {};
    return {
      staff: { read: asIdList(staff.read), cleared: asIdList(staff.cleared) },
      contacts
    };
  };

  const saveView = (view) => {
    // Drop ids that no longer match any notification so the lists don't grow forever
    const known = new Set(loadAll().map(n => n.id));
    const keep = (ids) => asIdList(ids).filter(id => known.has(id));
    const contacts = {};
    Object.keys(view.contacts || {}).forEach(cid => {
      const cleared = keep(view.contacts[cid] && view.contacts[cid].cleared);
      if (cleared.length) contacts[cid] = { cleared };
    });
    const tidy = { staff: { read: keep(view.staff.read), cleared: keep(view.staff.cleared) }, contacts };
    try {
      localStorage.setItem(VIEW_KEY, JSON.stringify(tidy));
    } catch (error) {
      console.error('notificationsService: Error saving notification view:', error);
    }
    window.dispatchEvent(new CustomEvent('notificationsUpdated'));
  };

  const getStaffSeenAt = () => {
    try { return localStorage.getItem(STAFF_SEEN_KEY); } catch (error) { return null; }
  };

  // Staff list: every notification this browser's staff hasn't cleared, newest first,
  // each with isRead. Anything older than the last "seen at" time counts as read.
  const getStaffList = () => {
    const view = loadView();
    const cleared = new Set(view.staff.cleared);
    const read = new Set(view.staff.read);
    const seenAt = getStaffSeenAt();
    const seenTime = seenAt ? new Date(seenAt).getTime() : NaN;
    return getAll()
      .filter(n => !cleared.has(n.id))
      .map(n => ({
        ...n,
        isRead: read.has(n.id) || (!isNaN(seenTime) && new Date(n.createdAt).getTime() <= seenTime)
      }));
  };

  const markStaffRead = (notificationId) => {
    const view = loadView();
    if (!view.staff.read.includes(notificationId)) view.staff.read.push(notificationId);
    saveView(view);
  };

  const markAllStaffRead = () => {
    try { localStorage.setItem(STAFF_SEEN_KEY, new Date().toISOString()); } catch (error) {
      console.error('notificationsService: Error saving seen time:', error);
    }
    const view = loadView();
    view.staff.read = [];
    saveView(view);
  };

  const clearForStaff = (notificationIds) => {
    const view = loadView();
    const cleared = new Set(view.staff.cleared);
    asIdList(notificationIds).forEach(id => cleared.add(id));
    view.staff.cleared = Array.from(cleared);
    saveView(view);
  };

  // Personal list: one person's notifications they haven't cleared, with isRead from `read`
  const getContactList = (contactId) => {
    if (!contactId) return [];
    const entry = loadView().contacts[contactId];
    const cleared = new Set(asIdList(entry && entry.cleared));
    return getForContact(contactId)
      .filter(n => !cleared.has(n.id))
      .map(n => ({ ...n, isRead: !!n.read }));
  };

  const clearForContact = (contactId, notificationIds) => {
    if (!contactId) return;
    const view = loadView();
    const entry = view.contacts[contactId];
    const cleared = new Set(asIdList(entry && entry.cleared));
    asIdList(notificationIds).forEach(id => cleared.add(id));
    view.contacts[contactId] = { cleared: Array.from(cleared) };
    saveView(view);
  };

  global.notificationsService = {
    create,
    getForContact,
    getAll,
    getUnreadCountForContact,
    markRead,
    markAllReadForContact,
    getUnreadCountSince,
    getStaffList,
    markStaffRead,
    markAllStaffRead,
    clearForStaff,
    getContactList,
    clearForContact
  };
})(window);
