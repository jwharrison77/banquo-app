const { useState, useEffect } = React;

function NotificationBell({ mode, contactId }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const containerRef = React.useRef(null);
  const bellRef = React.useRef(null);
  const headingRef = React.useRef(null);
  const keepRef = React.useRef(null);
  const clearRefs = React.useRef({});

  const service = () => window.notificationsService;

  const loadNotifications = () => {
    if (!service()) return;
    if (mode === 'personal') {
      setNotifications(contactId ? service().getContactList(contactId) : []);
    } else {
      setNotifications(service().getStaffList());
    }
  };

  useEffect(() => {
    loadNotifications();
    const handler = () => loadNotifications();
    window.addEventListener('notificationsUpdated', handler);
    return () => window.removeEventListener('notificationsUpdated', handler);
  }, [mode, contactId]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Blank first so the same message is read out again on a second clear
  const announce = (message) => {
    setAnnouncement('');
    setTimeout(() => setAnnouncement(message), 50);
  };

  const closePanel = (returnFocus) => {
    setOpen(false);
    setConfirmClearAll(false);
    if (returnFocus) setTimeout(() => bellRef.current?.focus(), 0);
  };

  // While open: Escape closes (or backs out of "Clear all"), a click outside closes
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (confirmClearAll) {
        setConfirmClearAll(false);
        setTimeout(() => headingRef.current?.focus(), 0);
      } else {
        closePanel(true);
      }
    };
    const onPointer = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) closePanel(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [open, confirmClearAll]);

  useEffect(() => {
    if (open) setTimeout(() => headingRef.current?.focus(), 0);
  }, [open]);

  useEffect(() => {
    if (confirmClearAll) setTimeout(() => keepRef.current?.focus(), 0);
  }, [confirmClearAll]);

  const formatTimestamp = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' at ' +
      d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const formatEventDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleToggle = () => {
    if (open) closePanel(false);
    else { setAnnouncement(''); setOpen(true); }
  };

  const markRead = (n) => {
    if (!service() || n.isRead) return;
    if (mode === 'personal') service().markRead(n.id);
    else service().markStaffRead(n.id);
  };

  const handleMarkReadButton = (e, n) => {
    e.stopPropagation();
    markRead(n);
    announce('Marked as read.');
    // The button goes away once read, so keep focus on the same notification
    setTimeout(() => clearRefs.current[n.id]?.focus(), 0);
  };

  const handleMarkAllRead = () => {
    if (!service()) return;
    if (mode === 'personal') service().markAllReadForContact(contactId);
    else service().markAllStaffRead();
    announce('All notifications marked as read.');
    setTimeout(() => headingRef.current?.focus(), 0);
  };

  const handleClear = (e, n) => {
    e.stopPropagation();
    if (!service()) return;
    if (mode === 'personal') service().clearForContact(contactId, [n.id]);
    else service().clearForStaff([n.id]);
    announce('Notification cleared.');
    setTimeout(() => headingRef.current?.focus(), 0);
  };

  const handleClearAll = () => {
    if (!service()) return;
    const ids = notifications.map(n => n.id);
    if (mode === 'personal') service().clearForContact(contactId, ids);
    else service().clearForStaff(ids);
    setConfirmClearAll(false);
    announce('All notifications cleared.');
    setTimeout(() => headingRef.current?.focus(), 0);
  };

  const describe = (n) => {
    if (mode === 'staff' && n.type === 'pledge') {
      const amount = window.formatMoney ? window.formatMoney(n.amount || 0) : (n.amount ?? '');
      return `${n.contactName || 'A donor'} pledged ${amount}`;
    }
    if (mode === 'staff') return `${n.contactName || 'Someone'} was invited to ${n.eventTitle || 'an event'}`;
    return `You were invited to ${n.eventTitle || 'an event'}`;
  };

  // Secondary, not muted, text: muted fails contrast on the light theme's elevated surface
  const muted = { fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '2px' };
  const count = notifications.length;

  return (
    <div ref={containerRef} style={{ position: 'fixed', top: '12px', right: '16px', zIndex: 60 }}>
      <button
        ref={bellRef}
        type="button"
        onClick={handleToggle}
        className="nb-bell"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        aria-controls="notification-panel"
        aria-haspopup="dialog"
        title="Notifications"
        style={{
          position: 'relative',
          width: '40px',
          height: '40px',
          borderRadius: '9999px',
          background: 'var(--color-bg-elevated, #fff)',
          border: '1px solid var(--color-border, #e5e7eb)',
          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          fontSize: '18px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <span aria-hidden="true">🔔</span>
        {unreadCount > 0 && (
          <span aria-hidden="true" style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            background: '#dc2626',
            color: '#fff',
            fontSize: '11px',
            fontWeight: 'bold',
            borderRadius: '9999px',
            minWidth: '18px',
            height: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 4px'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <span className="sr-only" role="status" aria-live="polite">{announcement}</span>

      {open && (
        <div
          id="notification-panel"
          role="dialog"
          aria-labelledby="notification-panel-title"
          style={{
            position: 'absolute',
            top: '48px',
            right: 0,
            width: '360px',
            maxHeight: '460px',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--color-bg-elevated, #fff)',
            border: '1px solid var(--color-border, #e5e7eb)',
            borderRadius: '8px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)'
          }}
        >
          <div style={{ padding: '8px 8px 8px 16px', borderBottom: '1px solid var(--color-border, #e5e7eb)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2
                id="notification-panel-title"
                ref={headingRef}
                tabIndex={-1}
                className="nb-heading"
                style={{ fontSize: '14px', fontWeight: 600, margin: 0 }}
              >
                {mode === 'personal' ? 'My Notifications' : 'Notifications'}
              </h2>
              <button
                type="button"
                className="nb-btn nb-close"
                onClick={() => closePanel(true)}
                aria-label="Close notifications"
                title="Close"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>
            {count > 0 && !confirmClearAll && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '4px', marginLeft: '-8px' }}>
                {unreadCount > 0 && (
                  <button type="button" className="nb-btn" onClick={handleMarkAllRead}>Mark all as read</button>
                )}
                <button type="button" className="nb-btn" onClick={() => setConfirmClearAll(true)}>Clear all</button>
              </div>
            )}
            {confirmClearAll && (
              <div role="group" aria-labelledby="notification-clear-all-question" style={{ marginTop: '4px', paddingRight: '8px' }}>
                <p id="notification-clear-all-question" style={{ fontSize: '13px', margin: '4px 0 8px' }}>
                  {count === 1 ? 'Clear 1 notification?' : `Clear all ${count} notifications?`} They'll be removed from your list.
                </p>
                <div style={{ display: 'flex', gap: '8px', marginLeft: '-8px' }}>
                  <button type="button" className="nb-btn nb-btn-danger" onClick={handleClearAll}>Clear all</button>
                  <button type="button" ref={keepRef} className="nb-btn" onClick={() => { setConfirmClearAll(false); setTimeout(() => headingRef.current?.focus(), 0); }}>Keep them</button>
                </div>
              </div>
            )}
          </div>

          <div style={{ overflowY: 'auto' }}>
            {count === 0 ? (
              <div style={{ padding: '16px', fontSize: '13px' }}>
                <div style={{ fontWeight: 600 }}>You're all caught up.</div>
                <div style={muted}>New notifications will show up here.</div>
              </div>
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {notifications.slice(0, 30).map(n => (
                  <li
                    key={n.id}
                    onClick={() => markRead(n)}
                    style={{
                      padding: '10px 8px 10px 16px',
                      borderBottom: '1px solid var(--color-border, #f3f4f6)',
                      cursor: n.isRead ? 'default' : 'pointer',
                      background: n.isRead ? 'transparent' : 'rgba(201, 169, 97, 0.10)'
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: n.isRead ? 400 : 600 }}>
                      {!n.isRead && <span className="nb-new">New</span>}
                      <span aria-hidden="true" style={{ marginRight: '6px' }}>{n.icon || '🎭'}</span>
                      {mode === 'staff' && n.type === 'pledge' ? (
                        <a href="#/financial?view=donations" onClick={() => { markRead(n); closePanel(false); }} style={{ color: 'inherit' }}>
                          <strong>{n.contactName}</strong> pledged <strong>{window.formatMoney ? window.formatMoney(n.amount || 0) : n.amount}</strong>{n.giftTo ? ` to ${n.giftTo}` : ''}
                        </a>
                      ) : mode === 'staff' ? (
                        <span><strong>{n.contactName}</strong> was invited to <strong>{n.eventTitle}</strong></span>
                      ) : (
                        <span>You were invited to <strong>{n.eventTitle}</strong></span>
                      )}
                    </div>
                    {n.type === 'pledge' ? (
                      <div style={muted}>Waiting on payment · {formatTimestamp(n.createdAt)}</div>
                    ) : (
                      <>
                        <div style={muted}>
                          {n.productionTitle ? `${n.productionTitle} · ` : ''}{formatEventDate(n.eventDate)}
                        </div>
                        <div style={muted}>
                          Invited by {n.invitedByName} · {formatTimestamp(n.createdAt)}
                        </div>
                      </>
                    )}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px', marginLeft: '-8px' }}>
                      {!n.isRead && (
                        <button
                          type="button"
                          className="nb-btn"
                          onClick={(e) => handleMarkReadButton(e, n)}
                          aria-label={`Mark as read: ${describe(n)}`}
                        >
                          Mark as read
                        </button>
                      )}
                      <button
                        type="button"
                        ref={el => { clearRefs.current[n.id] = el; }}
                        className="nb-btn"
                        onClick={(e) => handleClear(e, n)}
                        aria-label={`Clear: ${describe(n)}`}
                      >
                        Clear
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

window.NotificationBell = NotificationBell;
