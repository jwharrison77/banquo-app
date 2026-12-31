function DonorLogin({ onLoginSuccess }) {
    const [email, setEmail] = React.useState('');
    const [code, setCode] = React.useState('');
    const [codeSent, setCodeSent] = React.useState(false);
    const [error, setError] = React.useState('');
    const [loading, setLoading] = React.useState(false);

    const service = window.donorCloudService;
    const available = !!service?.isAvailable?.();

    const handleSendCode = async (e) => {
        e.preventDefault();
        setError('');
        if (!available) {
            setError("Donor sign in isn't set up for this copy of Banquo.");
            return;
        }
        if (!window.cloudAuthService?.isValidEmail(email)) {
            setError('Enter your email address, like name@example.com.');
            return;
        }
        setLoading(true);

        try {
            await service.sendCode(email);
            setCodeSent(true);
            window.showToast?.(`Code sent to ${email.trim()}`, 'success');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        if (!window.cloudAuthService?.isValidCode(code)) {
            setError('Enter the 8 digit code from the email.');
            return;
        }
        setLoading(true);

        try {
            await service.verifyCode(email, code);
            window.showToast?.('Signed in', 'success');
            if (onLoginSuccess) {
                onLoginSuccess();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
                {/* Logo/Header */}
                <div className="text-center mb-8">
                    <div className="text-5xl mb-4">💎</div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Donor Portal</h1>
                    <p className="text-gray-600">Access your giving history and exclusive updates</p>
                </div>

                {error && (
                    <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                        {error}
                    </div>
                )}

                {!codeSent ? (
                    <form onSubmit={handleSendCode} className="space-y-4">
                        <div>
                            <label htmlFor="donor-login-email" className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address
                            </label>
                            <input
                                id="donor-login-email"
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                placeholder="your.email@example.com"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Sending...' : 'Send Login Code'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
                            <p className="text-sm text-blue-900">
                                We've sent an 8 digit code to <strong>{email.trim()}</strong>. It can take a minute to arrive.
                            </p>
                        </div>

                        <div>
                            <label htmlFor="donor-login-code" className="block text-sm font-medium text-gray-700 mb-1">
                                Verification Code
                            </label>
                            <input
                                id="donor-login-code"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                value={code}
                                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-center text-2xl tracking-widest"
                                placeholder="00000000"
                                maxLength="10"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Verifying...' : 'Login'}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setCodeSent(false);
                                setCode('');
                                setError('');
                            }}
                            className="w-full py-2 text-gray-600 hover:text-gray-900 text-sm"
                        >
                            Use different email
                        </button>
                    </form>
                )}

                <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
                    <p>Don't have an account? Contact us to become a donor.</p>
                    {window.LegalLinks && <window.LegalLinks className="mt-3 text-xs" />}
                </div>
            </div>
        </div>
    );
}

window.DonorLogin = DonorLogin;

console.log('✅ DonorLogin component loaded');
