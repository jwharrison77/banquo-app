// Messages for a performer signed in with an emailed code. They can read every message
// their theatre sends them here and answer audition invitations; other replies go to the
// theatre directly for now.

function formatAuditionSlot(slot) {
  if (!slot || !slot.date || !slot.time) return 'Time to be confirmed';
  const d = new Date(`${slot.date}T${slot.time}`);
  if (isNaN(d)) return `${slot.date} ${slot.time}`;
  const when = d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
    + ' at ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return slot.duration ? `${when} (${slot.duration} min)` : when;
}

function AuditionInvitationAnswer({ thread, msg }) {
  const inv = msg.invitation;
  const slots = Array.isArray(inv.slots) ? inv.slots : [];
  const [choice, setChoice] = React.useState(slots.length === 1 ? 0 : null);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState('');
  const groupName = `ap-inv-${msg.id}`;
  const pending = inv.status === 'pending';

  const send = async (status) => {
    if (status === 'accepted' && choice === null) {
      setError('Choose a time first, then accept.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await window.performerCloudService.respondToInvitation({
        threadId: thread.id,
        messageId: msg.id,
        status,
        slot: status === 'accepted' ? slots[choice] : null
      });
      window.showToast?.(status === 'accepted' ? 'Audition time sent to your theatre' : 'Your answer was sent to your theatre', 'success');
    } catch (e) {
      setError(e.message || "Your answer wasn't sent. Wait a minute, then try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="ap-inv">
      <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
        Audition invitation{inv.productionTitle ? `: ${inv.productionTitle}` : ''}
      </p>
      {!pending && (
        <p className="text-sm mt-1" role="status" style={{ color: 'var(--color-text-primary)' }}>
          {inv.status === 'accepted'
            ? `✓ You accepted ${formatAuditionSlot(inv.acceptedSlot)}.`
            : '✗ You declined this audition.'}
          {inv.waitingOnTheatre && ' Sent to your theatre. It shows on your calendar once they confirm it.'}
        </p>
      )}
      {pending && (
        <fieldset className="mt-2" disabled={sending}>
          <legend className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Pick a time that works for you</legend>
          {slots.map((slot, i) => (
            <label key={i} className="ap-inv-slot">
              <input type="radio" name={groupName} checked={choice === i} onChange={() => { setChoice(i); setError(''); }} />
              <span>{formatAuditionSlot(slot)}</span>
            </label>
          ))}
        </fieldset>
      )}
      {inv.location && <p className="text-sm mt-2" style={{ color: 'var(--color-text-secondary)' }}>Where: {inv.location}</p>}
      {inv.notes && <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)', whiteSpace: 'pre-wrap' }}>To prepare: {inv.notes}</p>}
      {error && <p className="text-sm mt-2" role="alert" style={{ color: 'var(--color-text-primary)' }}>⚠️ {error}</p>}
      {pending && (
        <div className="flex gap-3 mt-3">
          <button type="button" className="ap-inv-accept" disabled={sending} onClick={() => send('accepted')}>
            {sending ? 'Sending…' : 'Accept this time'}
          </button>
          <button type="button" className="ap-inv-decline" disabled={sending} onClick={() => send('declined')}>
            Decline
          </button>
        </div>
      )}
    </div>
  );
}

function ActorReadOnlyMessages({ threads }) {
  const [openId, setOpenId] = React.useState(null);
  const list = Array.isArray(threads) ? threads : [];
  const fmt = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div className="ap-rom-wrap">
      <h1 className="text-xl font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>Messages</h1>
      <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
        Read messages from your theatre and answer audition invitations here. To reply to a message, contact your theatre directly.
      </p>
      {list.length === 0 ? (
        <div className="text-center py-12" style={{ color: 'var(--color-text-secondary)' }}>
          <div className="text-3xl mb-2" aria-hidden="true">💬</div>
          <p className="font-medium" style={{ color: 'var(--color-text-primary)' }}>No messages yet</p>
          <p className="text-sm">Messages from theatres that cast you show up here.</p>
        </div>
      ) : list.map(thread => {
        const messages = Array.isArray(thread.messages) ? thread.messages : [];
        const last = messages[messages.length - 1];
        const isOpen = openId === thread.id;
        return (
          <div key={thread.id} className="ap-rom-thread">
            <button type="button" className="ap-rom-thread-btn" aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : thread.id)}>
              <span>
                <span className="font-semibold">{thread.subject || '(No subject)'}</span>
                {thread.productionTitle && (
                  <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}> · {thread.productionTitle}</span>
                )}
              </span>
              <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{last ? fmt(last.sentAt) : ''}</span>
            </button>
            {isOpen && messages.map(msg => (
              <div key={msg.id} className="ap-rom-msg">
                <div className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  {msg.senderId === 'me' ? 'You' : (msg.senderName || 'Theatre')}
                  <span className="font-normal" style={{ color: 'var(--color-text-secondary)' }}> · {fmt(msg.sentAt)}</span>
                </div>
                <p className="text-sm mt-1" style={{ color: 'var(--color-text-primary)', whiteSpace: 'pre-wrap' }}>{msg.body || ''}</p>
                {msg.invitation && msg.senderId !== 'me' && <AuditionInvitationAnswer thread={thread} msg={msg} />}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

window.ActorReadOnlyMessages = ActorReadOnlyMessages;
