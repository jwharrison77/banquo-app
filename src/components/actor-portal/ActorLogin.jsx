const { useState } = React;

const AL_PERFORMER_ROLES = ['Actor', 'Singer', 'Dancer', 'Musician', 'Director', 'Stage manager', 'Designer', 'Crew', 'Other'];

const alInputClass = 'w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500';
const alInputStyle = { backgroundColor: 'var(--color-bg-elevated)', color: 'var(--color-text-primary)', borderColor: 'var(--color-border-strong, var(--color-border))' };
const alLabelStyle = { color: 'var(--color-text-secondary)' };
const alPrimaryButtonClass = 'w-full py-3 text-white rounded-lg hover:opacity-90 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed';
const alPrimaryButtonStyle = { background: '#7a1f24', minHeight: '44px' };
const alLinkButtonClass = 'text-sm font-medium bg-transparent border-0 cursor-pointer p-1 underline';
const alLinkButtonStyle = { color: 'var(--color-accent-gold)' };

// Sign in for performers: an emailed code on any device, then a short profile setup the first time.
// "Sign in with a password from your theatre" keeps the older sign in, which only works on the
// theatre's own computer.
function ActorLogin({ onLoginSuccess }) {
  const cloud = window.performerCloudService;
  const cloudReady = !!(cloud && cloud.isAvailable());
  const needsProfile = cloudReady && cloud.getStatus() === 'needs-profile';

  const [mode, setMode] = useState(cloudReady ? 'email' : 'password'); // email | code | password
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [profile, setProfile] = useState({ firstName: '', lastName: '', phone: '', roles: [] });
  const [loginData, setLoginData] = useState({ email: '', password: '' });

  const auth = window.cloudAuthService;

  // A theatre that already cast this performer has their details on file: start from those
  const starter = needsProfile ? cloud.getStarter?.() : null;
  const [prefilled, setPrefilled] = useState(false);
  React.useEffect(() => {
    if (!starter || prefilled) return;
    setProfile(prev => ({
      firstName: prev.firstName || starter.firstName || '',
      lastName: prev.lastName || starter.lastName || '',
      phone: prev.phone || starter.phone || '',
      roles: prev.roles.length ? prev.roles : (Array.isArray(starter.roles) ? starter.roles.filter(r => AL_PERFORMER_ROLES.includes(r)) : [])
    }));
    setPrefilled(true);
  }, [starter, prefilled]);

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!auth.isValidEmail(email)) {
      setError('Enter your email address, like name@example.com.');
      return;
    }
    setLoading(true);
    try {
      await cloud.sendCode(email);
      setCode('');
      setMode('code');
      setNotice(`We emailed a sign in code to ${auth.normalizeEmail(email)}. It can take a minute to arrive.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    if (!auth.isValidCode(code)) {
      setError('Enter the code from the email. It is all numbers.');
      return;
    }
    setLoading(true);
    try {
      await cloud.verifyCode(email, code);
      // The portal redraws on its own once the profile has loaded
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const toggleRole = (role) => {
    setProfile(prev => ({
      ...prev,
      roles: prev.roles.includes(role) ? prev.roles.filter(r => r !== role) : [...prev.roles, role]
    }));
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    setError('');
    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      setError('Enter your first and last name.');
      return;
    }
    setLoading(true);
    try {
      await cloud.createProfile(profile);
      window.showToast?.('Your profile is ready', 'success');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await window.actorAuthService.login(loginData.email, loginData.password);
      if (result.success && onLoginSuccess) onLoginSuccess(result.actor);
    } catch (err) {
      setError(err.message || 'Sign in didn\'t work.');
    } finally {
      setLoading(false);
    }
  };

  const heading = needsProfile ? 'Set up your profile' : mode === 'password' ? 'Sign in with your theatre password' : 'Sign in or create your profile';

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--color-bg-base)' }}>
      <div className="rounded-2xl shadow-2xl max-w-md w-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg-surface)' }}>
        {/* Header */}
        <div className="p-6 text-center" style={{ background: 'linear-gradient(135deg, #7a1f24 0%, #1c1413 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '8px' }}>
            <svg width="36" height="36" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <ellipse cx="50" cy="88" rx="22" ry="6" fill="rgba(201,161,74,0.25)"/>
              <path d="M50 82 C50 82 28 65 28 42 C28 26 38 14 50 8 C62 14 72 26 72 42 C72 65 50 82 50 82Z" fill="#c9a14a"/>
              <path d="M50 82 C50 82 34 67 34 44 C34 30 41 19 50 13 C59 19 66 30 66 44 C66 67 50 82 50 82Z" fill="#f5d97c"/>
              <path d="M50 82 C50 82 40 68 40 46 C40 36 44 27 50 22 C56 27 60 36 60 46 C60 68 50 82 50 82Z" fill="#fff8e7"/>
              <ellipse cx="50" cy="85" rx="8" ry="3" fill="rgba(201,161,74,0.4)"/>
            </svg>
            <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'Fraunces, serif', margin: 0 }}>Banquo</h1>
          </div>
          <p className="text-white" style={{ opacity: 0.8 }}>Actor Portal</p>
        </div>

        <div className="p-6">
          <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>{heading}</h2>

          <div aria-live="polite">
            {error && (
              <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}
            {notice && !error && !needsProfile && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800 text-sm">{notice}</p>
              </div>
            )}
          </div>

          {/* First sign in: profile setup */}
          {needsProfile && (
            <form onSubmit={handleCreateProfile} className="space-y-4" noValidate>
              <p className="text-sm" style={alLabelStyle}>
                Your profile belongs to you. Only you can change it, and a theatre that casts you sees it only if you choose to share it.
              </p>
              {prefilled && (
                <p className="text-sm p-3 rounded-lg" style={{ color: 'var(--color-text-primary)', backgroundColor: 'var(--color-bg-elevated)' }}>
                  ✓ We filled this in from what your theatre already has for you. Your bio, photo and other details come along too, so just check it and click Create my profile.
                </p>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pf-first" className="block text-sm font-medium mb-1" style={alLabelStyle}>First name</label>
                  <input id="pf-first" type="text" autoComplete="given-name" autoFocus value={profile.firstName}
                    onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                    className={alInputClass} style={alInputStyle} required />
                </div>
                <div>
                  <label htmlFor="pf-last" className="block text-sm font-medium mb-1" style={alLabelStyle}>Last name</label>
                  <input id="pf-last" type="text" autoComplete="family-name" value={profile.lastName}
                    onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                    className={alInputClass} style={alInputStyle} required />
                </div>
              </div>
              <div>
                <label htmlFor="pf-phone" className="block text-sm font-medium mb-1" style={alLabelStyle}>Phone (optional)</label>
                <input id="pf-phone" type="tel" autoComplete="tel" value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className={alInputClass} style={alInputStyle} />
              </div>
              <fieldset>
                <legend className="block text-sm font-medium mb-2" style={alLabelStyle}>What do you do? Pick any that fit.</legend>
                <div className="grid grid-cols-3 gap-2">
                  {AL_PERFORMER_ROLES.map(role => (
                    <label key={role} className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: 'var(--color-text-primary)', minHeight: '24px' }}>
                      <input type="checkbox" checked={profile.roles.includes(role)} onChange={() => toggleRole(role)}
                        style={{ width: '18px', height: '18px' }} />
                      {role}
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" disabled={loading} className={alPrimaryButtonClass} style={alPrimaryButtonStyle}>
                {loading ? 'Saving your profile...' : 'Create my profile'}
              </button>
              <div className="text-center">
                <button type="button" className={alLinkButtonClass} style={alLinkButtonStyle}
                  onClick={() => cloud.signOut()}>
                  Sign out
                </button>
              </div>
            </form>
          )}

          {/* Step 1: email */}
          {!needsProfile && mode === 'email' && (
            <form onSubmit={handleSendCode} className="space-y-4" noValidate>
              <p className="text-sm" style={alLabelStyle}>
                Enter your email and we'll send you a code. No password needed. New here? This creates your free profile.
              </p>
              <div>
                <label htmlFor="pf-email" className="block text-sm font-medium mb-1" style={alLabelStyle}>Email</label>
                <input id="pf-email" type="email" autoComplete="email" autoFocus value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={alInputClass} style={alInputStyle} placeholder="name@example.com" required />
              </div>
              <button type="submit" disabled={loading} className={alPrimaryButtonClass} style={alPrimaryButtonStyle}>
                {loading ? 'Sending...' : 'Email me a code'}
              </button>
            </form>
          )}

          {/* Step 2: code */}
          {!needsProfile && mode === 'code' && (
            <form onSubmit={handleVerify} className="space-y-4" noValidate>
              <div>
                <label htmlFor="pf-code" className="block text-sm font-medium mb-1" style={alLabelStyle}>Sign in code</label>
                <input id="pf-code" type="text" inputMode="numeric" autoComplete="one-time-code" autoFocus value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className={alInputClass} style={{ ...alInputStyle, letterSpacing: '0.2em' }} placeholder="12345678" required />
              </div>
              <button type="submit" disabled={loading} className={alPrimaryButtonClass} style={alPrimaryButtonStyle}>
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
              <div className="flex justify-between">
                <button type="button" className={alLinkButtonClass} style={alLinkButtonStyle} disabled={loading}
                  onClick={handleSendCode}>
                  Send a new code
                </button>
                <button type="button" className={alLinkButtonClass} style={alLinkButtonStyle}
                  onClick={() => { setMode('email'); setError(''); setNotice(''); setLoading(false); }}>
                  Use a different email
                </button>
              </div>
            </form>
          )}

          {/* Older sign in, theatre's own computer only */}
          {!needsProfile && mode === 'password' && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              {!cloudReady && (
                <p className="text-sm" style={alLabelStyle}>Email code sign in isn't available on this copy of Banquo.</p>
              )}
              <p className="text-sm" style={alLabelStyle}>
                This only works on your theatre's computer, with the password your theatre gave you.
              </p>
              <div>
                <label htmlFor="pw-email" className="block text-sm font-medium mb-1" style={alLabelStyle}>Email</label>
                <input id="pw-email" type="email" autoComplete="username" value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                  className={alInputClass} style={alInputStyle} required />
              </div>
              <div>
                <label htmlFor="pw-password" className="block text-sm font-medium mb-1" style={alLabelStyle}>Password</label>
                <input id="pw-password" type="password" autoComplete="current-password" value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                  className={alInputClass} style={alInputStyle} required />
              </div>
              <button type="submit" disabled={loading} className={alPrimaryButtonClass} style={alPrimaryButtonStyle}>
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          )}

          {!needsProfile && cloudReady && (
            <div className="text-center mt-4">
              {mode === 'password' ? (
                <button type="button" className={alLinkButtonClass} style={alLinkButtonStyle}
                  onClick={() => { setMode('email'); setError(''); setNotice(''); }}>
                  Sign in with an email code instead
                </button>
              ) : (
                <button type="button" className={alLinkButtonClass} style={alLinkButtonStyle}
                  onClick={() => { setMode('password'); setError(''); setNotice(''); }}>
                  Sign in with a password from your theatre
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 text-center border-t" style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('showsuite_actor_session');
              // Reset role so App mount doesn't redirect back to /actor-portal
              const storedRole = localStorage.getItem('showsuite_user_role');
              if (storedRole === 'actor') {
                localStorage.setItem('showsuite_user_role', 'admin');
              }
              window.location.replace(window.location.origin + '/');
            }}
            className="text-sm font-medium bg-transparent border-0 cursor-pointer p-0"
            style={{ color: 'var(--color-accent-gold)' }}
          >
            ← Back to Banquo
          </button>
          {window.LegalLinks && <window.LegalLinks className="mt-2 text-xs" />}
        </div>
      </div>
    </div>
  );
}

window.ActorLogin = ActorLogin;
