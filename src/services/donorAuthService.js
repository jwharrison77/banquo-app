/**
 * Donor Authentication Service
 * Staff "view as donor" sessions on the theatre's own computer.
 * Donors signing in from their own device use donorCloudService (emailed code).
 */
const DonorAuthService = (() => {
    const SESSION_KEY = 'donor_session_id';
    const SESSION_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

    const createSession = (donorId) => {
        // A donor signed in here with an emailed code must not show instead of the preview
        window.donorCloudService?.endForPreview?.();
        const session = {
            donorId: donorId,
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + SESSION_EXPIRY).toISOString()
        };

        try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        } catch (error) {
            console.error('Error saving donor preview session:', error);
        }
        return session;
    };

    const getSession = () => {
        try {
            const session = localStorage.getItem(SESSION_KEY);
            if (!session) return null;

            const parsed = JSON.parse(session);

            // Check if expired
            if (new Date(parsed.expiresAt) < new Date()) {
                clearSession();
                return null;
            }

            return parsed;
        } catch (error) {
            console.error('Error getting donor session:', error);
            return null;
        }
    };

    const clearSession = () => {
        try {
            localStorage.removeItem(SESSION_KEY);
        } catch (error) {
            console.error('Error clearing donor preview session:', error);
        }
    };

    const isAuthenticated = () => {
        return getSession() !== null;
    };

    const getCurrentDonor = () => {
        const session = getSession();
        if (!session) return null;

        const contacts = window.contactsService?.loadContacts() || [];
        return contacts.find(c => c.id === session.donorId && c.isDonor);
    };

    return {
        createSession,
        getSession,
        clearSession,
        isAuthenticated,
        getCurrentDonor
    };
})();

window.donorAuthService = DonorAuthService;

console.log('✅ Donor Auth Service loaded');
