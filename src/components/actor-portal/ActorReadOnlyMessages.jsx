// Messages for a performer signed in with an emailed code. They can read every message
// their theatre sends them here; replies go to the theatre directly for now.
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
        You can read messages from your theatre here. To reply, contact your theatre directly.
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
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

window.ActorReadOnlyMessages = ActorReadOnlyMessages;
