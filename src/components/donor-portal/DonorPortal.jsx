function DonorPortal() {
    const [donor, setDonor] = React.useState(null);
    const [activeView, setActiveView] = React.useState('dashboard');
    const [donations, setDonations] = React.useState([]);
    const [events, setEvents] = React.useState([]);
    const [documents, setDocuments] = React.useState([]);
    // True while the saved productions can't be read. The portal stays up; only the
    // upcoming shows are hidden.
    const [productionsUnreadable, setProductionsUnreadable] = React.useState(false);
    const [rank, setRank] = React.useState(0);
    const [pledges, setPledges] = React.useState([]);

    const data = window.donorPortalData;
    // Redraws when a donor signs in, loads, switches theatre or signs out (donorCloudService)
    const [, setCloudTick] = React.useState(0);
    const cloud = !!data?.isCloud?.();
    const cloudStatus = data?.status?.() || 'signed-out';

    React.useEffect(() => {
        const onUpdate = () => {
            setCloudTick(t => t + 1);
            loadDonorData();
        };
        window.addEventListener('banquo-donor-updated', onUpdate);
        loadDonorData();
        return () => window.removeEventListener('banquo-donor-updated', onUpdate);
    }, []);

    const loadDonorData = () => {
        if (!data) return;
        const isCloud = data.isCloud();
        if (isCloud && data.status() !== 'ready') {
            setDonor(null);
            return; // the loading, error or empty screen below covers it
        }
        const currentDonor = data.getDonor();
        if (!currentDonor) {
            setDonor(null);
            if (!isCloud) window.location.hash = '/donor-login';
            return;
        }

        setDonor(currentDonor);
        setDonations(data.getDonations());
        setRank(data.getRank());

        // Upcoming shows. While the saved productions can't be read, only these are hidden.
        setProductionsUnreadable(data.productionsUnreadable());
        setEvents(data.getShows().slice(0, 5));

        setDocuments(data.getReceipts());
        setPledges(data.getPledges ? data.getPledges() : []);
    };

    const handleLogout = async () => {
        await data?.signOut?.();
        window.location.hash = '/donor-login';
    };

    const calculateDonorStats = () => {
        const totalAmount = donations.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0);
        const thisYear = new Date().getFullYear();
        const yearDonations = donations.filter(d => window.parseDay(d.date).getFullYear() === thisYear);
        const yearAmount = yearDonations.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0);
        const donorRank = rank || 0;
        const isTopDonor = donorRank > 0 && donorRank <= 10;

        return {
            totalAmount,
            totalDonations: donations.length,
            yearAmount,
            yearDonations: yearDonations.length,
            isTopDonor,
            rank: donorRank
        };
    };

    // A donor signed in with an emailed code: loading, couldn't load, or no theatre has them yet
    if (cloud && cloudStatus !== 'ready') {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center" role="status" aria-live="polite">
                    {cloudStatus === 'error' ? (
                        <>
                            <p className="text-gray-900 mb-4">⚠️ {data.error() || "Your portal didn't load."}</p>
                            <button
                                onClick={() => window.donorCloudService?.retry?.()}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
                            >
                                Try Again
                            </button>
                        </>
                    ) : (
                        <p className="text-gray-700">Loading your portal...</p>
                    )}
                </div>
            </div>
        );
    }

    if (cloud && !donor) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                    <div className="text-5xl mb-4" aria-hidden="true">💎</div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">No gifts found yet</h1>
                    <p className="text-gray-600 mb-6">
                        You're signed in as <strong>{window.donorCloudService?.getEmail?.()}</strong>, but no theatre has you as a donor under this email yet. Ask your theatre to check the email they have for you.
                    </p>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        );
    }

    if (!donor) {
        return <div className="p-6">Loading...</div>;
    }

    const stats = calculateDonorStats();
    // Sample and imported contacts may keep only a first and last name, with no full name.
    const donorFullName = (donor.name || `${donor.firstName || ''} ${donor.lastName || ''}`).trim();
    const donorFirstName = (donor.firstName || '').trim() || donorFullName.split(' ')[0];
    const theatres = cloud ? (window.donorCloudService?.getTheatres?.() || []) : [];
    const theatreName = data?.getTheatreName?.() || '';
    const DonorDashboardComponent = window.DonorDashboard;
    const DonorProfileEditorComponent = window.DonorProfileEditor;
    const DonorDonationHistoryComponent = window.DonorDonationHistory;
    const DonorEventsComponent = window.DonorEvents;
    const DonorDocumentsComponent = window.DonorDocuments;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            {donor.donorProfile?.photoUrl ? (
                                <img
                                    src={donor.donorProfile.photoUrl}
                                    alt={donorFullName || 'Donor photo'}
                                    className="w-20 h-20 rounded-full border-4 border-white object-cover"
                                />
                            ) : (
                                <div className="w-20 h-20 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-4xl">
                                    💎
                                </div>
                            )}
                            <div>
                                <h1 className="text-3xl font-bold flex items-center gap-3">
                                    Welcome back, {donorFirstName || 'Donor'}!
                                    {stats.isTopDonor && (
                                        <span className="px-3 py-1 bg-yellow-400 text-yellow-900 text-sm rounded-full font-semibold flex items-center gap-1">
                                            ⭐ Top Donor #{stats.rank}
                                        </span>
                                    )}
                                </h1>
                                <p className="text-purple-100 mt-1">{donor.email}</p>
                            </div>
                        </div>
                        {cloud && theatres.length > 1 && (
                            <div className="flex items-center gap-2">
                                <label htmlFor="donor-theatre-picker" className="text-sm text-purple-100">Theatre</label>
                                <select
                                    id="donor-theatre-picker"
                                    value={window.donorCloudService?.getTheatreId?.() || ''}
                                    onChange={(e) => window.donorCloudService?.selectTheatre?.(e.target.value)}
                                    className="px-3 py-2 rounded-lg text-gray-900 bg-white"
                                >
                                    {theatres.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-colors"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex gap-6">
                        {[
                            { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
                            { id: 'profile', label: 'My Profile', icon: '👤' },
                            { id: 'donations', label: 'Donation History', icon: '💰' },
                            { id: 'events', label: 'Events & Shows', icon: '🎭' },
                            { id: 'documents', label: 'Documents', icon: '📄' }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveView(tab.id)}
                                className={`py-4 px-2 border-b-2 transition-colors ${
                                    activeView === tab.id
                                        ? 'border-purple-600 text-purple-600 font-semibold'
                                        : 'border-transparent text-gray-600 hover:text-gray-900'
                                }`}
                            >
                                <span className="mr-2">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                {productionsUnreadable && window.ProductionsDashboardNotice && (
                    <div className="mb-6">
                        <window.ProductionsDashboardNotice stillWorks="donor" limited onRecover={loadDonorData} />
                    </div>
                )}

                {activeView === 'dashboard' && DonorDashboardComponent && (
                    <DonorDashboardComponent
                        donor={donor}
                        stats={stats}
                        donations={donations}
                        events={events}
                        productionsUnreadable={productionsUnreadable}
                        onNavigate={setActiveView}
                        onDonationSaved={loadDonorData}
                    />
                )}

                {activeView === 'profile' && DonorProfileEditorComponent && (
                    <DonorProfileEditorComponent
                        key={donor.id}
                        donor={donor}
                        onUpdate={loadDonorData}
                        canEditEmail={!cloud}
                        theatreName={theatreName}
                    />
                )}

                {activeView === 'donations' && DonorDonationHistoryComponent && (
                    <DonorDonationHistoryComponent
                        donations={donations}
                        pledges={pledges}
                        stats={stats}
                    />
                )}

                {activeView === 'events' && DonorEventsComponent && (
                    <DonorEventsComponent events={events} productionsUnreadable={productionsUnreadable} />
                )}

                {activeView === 'documents' && DonorDocumentsComponent && (
                    <DonorDocumentsComponent documents={documents} />
                )}
            </div>
        </div>
    );
}

window.DonorPortal = DonorPortal;

console.log('✅ DonorPortal component loaded');
