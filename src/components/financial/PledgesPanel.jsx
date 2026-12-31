/**
 * Pledges waiting on payment (cloud saving, step 4 part two).
 * Donors pledge from the donor portal; staff mark each one received once it's paid,
 * which records it as a donation dated today, or remove it. Pledges never count in totals.
 */
function PledgesPanel({ contacts = [] }) {
    const [pledges, setPledges] = React.useState(() => window.pledgesService?.getAll() || []);
    const [readable, setReadable] = React.useState(() => window.pledgesService?.isReadable?.() !== false);
    const [confirmingRemove, setConfirmingRemove] = React.useState(null);
    const [busy, setBusy] = React.useState(null);

    React.useEffect(() => {
        const refresh = () => {
            setPledges(window.pledgesService?.getAll() || []);
            setReadable(window.pledgesService?.isReadable?.() !== false);
        };
        window.addEventListener('pledgesUpdated', refresh);
        window.addEventListener('focus', refresh);
        return () => {
            window.removeEventListener('pledgesUpdated', refresh);
            window.removeEventListener('focus', refresh);
        };
    }, []);

    if (!window.pledgesService) return null;

    if (!readable) {
        return (
            <div role="alert" className="mb-6 p-4 rounded-lg" style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border-strong)', color: 'var(--color-text-primary)' }}>
                ⚠️ Banquo couldn't read the saved pledges, so they're hidden for now. Your donations aren't affected.
            </div>
        );
    }

    if (pledges.length === 0) return null;

    const donorName = (id) => {
        const c = contacts.find(x => x && x.id === id);
        if (!c) return 'Unknown donor';
        return c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim() || c.email || 'Unknown donor';
    };

    const markReceived = (pledge) => {
        setBusy(pledge.id);
        try {
            window.pledgesService.markReceived(pledge.id);
            window.showToast?.(`${window.formatMoney(pledge.amount)} from ${donorName(pledge.contactId)} recorded as a donation`, 'success');
        } catch (error) {
            console.error('PledgesPanel: could not mark received:', error);
            window.showToast?.(error.message || "That pledge wasn't recorded. Try again.", 'error');
        } finally {
            setBusy(null);
        }
    };

    const remove = (pledge) => {
        try {
            window.pledgesService.remove(pledge.id);
            setConfirmingRemove(null);
            window.showToast?.(`Pledge from ${donorName(pledge.contactId)} removed`, 'success');
        } catch (error) {
            console.error('PledgesPanel: could not remove:', error);
            window.showToast?.(error.message || "That pledge wasn't removed. Try again.", 'error');
        }
    };

    const text = { color: 'var(--color-text-primary)' };
    const muted = { color: 'var(--color-text-secondary)' };

    return (
        <section aria-labelledby="pledges-heading" className="mb-6 rounded-lg p-6" style={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border-strong)' }}>
            <h3 id="pledges-heading" className="text-lg font-semibold mb-1" style={text}>
                ⏳ Pledges waiting on payment ({pledges.length})
            </h3>
            <p className="text-sm mb-4" style={muted}>
                Donors sent these from the donor portal. They aren't in any total until you mark them received.
            </p>
            <ul className="space-y-3">
                {pledges.map(pledge => (
                    <li key={pledge.id} className="p-4 rounded-lg" style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)' }}>
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <div className="font-semibold" style={text}>
                                    {window.formatMoney(pledge.amount)} from {donorName(pledge.contactId)}
                                </div>
                                <div className="text-sm" style={muted}>
                                    To {pledge.giftTo || 'General Support'} • Would like to pay by {pledge.paymentMethod || 'no method chosen'} • Pledged {pledge.pledgedAt ? new Date(pledge.pledgedAt).toLocaleDateString() : ''}
                                </div>
                                {pledge.notes && (
                                    <div className="text-sm mt-1" style={muted}>“{pledge.notes}”</div>
                                )}
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                {confirmingRemove === pledge.id ? (
                                    <>
                                        <span className="text-sm" style={text}>Remove this pledge? It won't be recorded.</span>
                                        <button
                                            type="button"
                                            onClick={() => remove(pledge)}
                                            className="px-3 py-2 rounded-lg text-sm font-semibold text-white"
                                            style={{ background: 'var(--color-danger, #b91c1c)' }}
                                        >
                                            Remove
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmingRemove(null)}
                                            className="px-3 py-2 rounded-lg text-sm"
                                            style={{ border: '1px solid var(--color-border-strong)', ...text }}
                                        >
                                            Keep
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmingRemove(pledge.id)}
                                            className="px-3 py-2 rounded-lg text-sm"
                                            style={{ border: '1px solid var(--color-border-strong)', ...muted }}
                                        >
                                            Remove
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => markReceived(pledge)}
                                            disabled={busy === pledge.id}
                                            className="px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-60"
                                            style={{ background: 'var(--color-accent-gold)', color: 'var(--color-bg-base)', minHeight: 44 }}
                                        >
                                            Mark Received
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

window.PledgesPanel = PledgesPanel;

/**
 * Dashboard notice: shows only while pledges wait on payment, with the count, the total
 * pledged and the newest few, and a button to the Financial Donations screen.
 */
function PledgesDashboardNotice() {
    const read = () => window.pledgesService?.getAll() || [];
    const [pledges, setPledges] = React.useState(read);

    React.useEffect(() => {
        const refresh = () => setPledges(read());
        window.addEventListener('pledgesUpdated', refresh);
        window.addEventListener('focus', refresh);
        return () => {
            window.removeEventListener('pledgesUpdated', refresh);
            window.removeEventListener('focus', refresh);
        };
    }, []);

    if (!pledges.length) return null;

    const contacts = window.contactsService?.loadContacts?.() || [];
    const donorName = (id) => {
        const c = contacts.find(x => x && x.id === id);
        return c ? (c.name || `${c.firstName || ''} ${c.lastName || ''}`.trim() || 'A donor') : 'A donor';
    };
    // Add up in cents, so the total is exact
    const totalCents = pledges.reduce((sum, p) => sum + Math.round((parseFloat(p.amount) || 0) * 100), 0);
    const newest = pledges.slice().sort((a, b) => new Date(b.pledgedAt || 0) - new Date(a.pledgedAt || 0)).slice(0, 3);
    const count = pledges.length;

    return (
        <section aria-labelledby="dashboard-pledges-heading" className="rounded-lg p-5" style={{ background: 'var(--color-bg-surface)', border: '1px solid var(--color-accent-gold)' }}>
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <h2 id="dashboard-pledges-heading" className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                        ⏳ {count} {count === 1 ? 'pledge' : 'pledges'} waiting on payment · {window.formatMoney(totalCents / 100)}
                    </h2>
                    <ul className="mt-2 space-y-1">
                        {newest.map(p => (
                            <li key={p.id} className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                                {donorName(p.contactId)} pledged {window.formatMoney(p.amount)}{p.giftTo ? ` to ${p.giftTo}` : ''}
                            </li>
                        ))}
                    </ul>
                </div>
                <button
                    type="button"
                    onClick={() => { window.location.hash = '#/financial?view=donations'; }}
                    className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-semibold"
                    style={{ background: 'var(--color-accent-gold)', color: 'var(--color-bg-base)', minHeight: 44 }}
                >
                    Review Pledges
                </button>
            </div>
        </section>
    );
}

window.PledgesDashboardNotice = PledgesDashboardNotice;
