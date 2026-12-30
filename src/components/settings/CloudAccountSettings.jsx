/**
 * CloudAccountSettings Component (preview)
 *
 * Staff sign in with an emailed code, through cloudAuthService.
 * Signing in doesn't move or copy any Banquo data.
 */
(function (global) {
  'use strict';

  const { useState, useEffect, useRef } = React;

  const textPrimary = { color: 'var(--color-text-primary)' };
  const textSecondary = { color: 'var(--color-text-secondary)' };
  const inputStyle = {
    backgroundColor: 'var(--color-bg-base)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-text-muted)'
  };
  const buttonBase = 'px-4 rounded-lg font-semibold text-sm';

  function Notice({ title, children, action }) {
    return (
      <div className="cloud-account rounded-lg p-5" style={{ backgroundColor: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}>
        <h3 className="text-base font-semibold mb-1" style={textPrimary}>{title}</h3>
        <p className="text-sm" style={textSecondary}>{children}</p>
        {action}
      </div>
    );
  }

  function CloudAccountSettings() {
    const service = global.cloudAuthService;
    const ready = !!(service && service.isConfigured() && service.isLibraryLoaded());

    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(ready);
    const [step, setStep] = useState('email');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [status, setStatus] = useState('');
    const [busy, setBusy] = useState(false);
    const codeRef = useRef(null);
    const emailRef = useRef(null);

    useEffect(() => {
      if (!ready) return undefined;
      let active = true;
      service.getUser().then((u) => {
        if (active) { setUser(u); setChecking(false); }
      });
      const stop = service.onChange((u) => { if (active) setUser(u); });
      return () => { active = false; stop(); };
    }, [ready]);

    useEffect(() => {
      if (step === 'code') codeRef.current?.focus();
    }, [step]);

    if (!service) {
      return (
        <Notice title="Cloud sign in didn't load">
          Reload the page. If this keeps happening, contact support@banquo.app.
        </Notice>
      );
    }

    if (!service.isConfigured()) {
      return (
        <Notice title="Cloud sign in isn't set up yet">
          This copy of Banquo isn't connected to a sign in service, so there's nothing to sign in to. Your data still saves in this browser.
        </Notice>
      );
    }

    if (!service.isLibraryLoaded()) {
      return (
        <Notice
          title="The sign in service didn't load"
          action={
            <button type="button" className={`btn-primary ${buttonBase} mt-4 min-h-[44px]`} onClick={() => window.location.reload()}>
              Reload Page
            </button>
          }
        >
          Check your internet connection, then reload the page.
        </Notice>
      );
    }

    const handleSendCode = async (event) => {
      event?.preventDefault();
      setError('');
      setStatus('');
      if (!service.isValidEmail(email)) {
        setError('Enter an email address like name@theatre.org.');
        emailRef.current?.focus();
        return;
      }
      setBusy(true);
      try {
        await service.sendCode(email);
        setCode('');
        setStep('code');
        setStatus(`Code sent to ${service.normalizeEmail(email)}.`);
      } catch (e) {
        setError(e.message);
      } finally {
        setBusy(false);
      }
    };

    const handleVerify = async (event) => {
      event?.preventDefault();
      setError('');
      setStatus('');
      if (!service.isValidCode(code)) {
        setError('Enter the numbers from the email, with no spaces.');
        codeRef.current?.focus();
        return;
      }
      setBusy(true);
      try {
        const signedIn = await service.verifyCode(email, code);
        setUser(signedIn);
        setStep('email');
        setCode('');
        window.showToast?.(`Signed in as ${signedIn?.email ?? service.normalizeEmail(email)}`, 'success');
      } catch (e) {
        setError(e.message);
        codeRef.current?.focus();
      } finally {
        setBusy(false);
      }
    };

    const handleSignOut = async () => {
      setBusy(true);
      await service.signOut();
      setUser(null);
      setStep('email');
      setBusy(false);
      setStatus('Signed out.');
      window.showToast?.('Signed out of your cloud account', 'success');
    };

    const handleDifferentEmail = () => {
      setStep('email');
      setCode('');
      setError('');
      setStatus('');
      setTimeout(() => emailRef.current?.focus(), 0);
    };

    const fieldError = error ? (
      <p id="cloud-account-error" role="alert" className="text-sm mt-2 text-danger">
        <span aria-hidden="true">⚠ </span>{error}
      </p>
    ) : null;

    let body;
    if (checking) {
      body = <p className="text-sm" style={textSecondary} aria-busy="true">Checking your sign in...</p>;
    } else if (user) {
      body = (
        <div>
          <p className="text-sm mb-4" style={textPrimary}>
            <span className="text-success" aria-hidden="true">✓ </span>
            Signed in as <strong>{user.email ?? 'your account'}</strong>.
          </p>
          <button type="button" className={`btn-secondary ${buttonBase} min-h-[44px]`} onClick={handleSignOut} disabled={busy}>
            {busy ? 'Signing Out...' : 'Sign Out'}
          </button>
        </div>
      );
    } else if (step === 'code') {
      body = (
        <form onSubmit={handleVerify} noValidate>
          <p className="text-sm mb-4" style={textSecondary}>
            Check {service.normalizeEmail(email)} for an email with a sign in code.
          </p>
          <label htmlFor="cloud-account-code" className="block text-sm font-semibold mb-1" style={textPrimary}>Code from the email</label>
          <input
            id="cloud-account-code"
            ref={codeRef}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'cloud-account-error' : undefined}
            className="w-64 px-3 py-2 rounded-lg text-base tracking-widest"
            style={inputStyle}
          />
          {fieldError}
          <div className="flex gap-3 mt-4">
            <button type="submit" className={`btn-primary ${buttonBase} min-h-[44px]`} disabled={busy} aria-busy={busy}>
              {busy ? 'Signing In...' : 'Sign In'}
            </button>
            <button type="button" className={`btn-secondary ${buttonBase} min-h-[44px]`} onClick={handleSendCode} disabled={busy}>
              Send New Code
            </button>
            <button type="button" className="text-sm underline px-2 min-h-[44px]" style={textSecondary} onClick={handleDifferentEmail} disabled={busy}>
              Use a Different Email
            </button>
          </div>
        </form>
      );
    } else {
      body = (
        <form onSubmit={handleSendCode} noValidate>
          <label htmlFor="cloud-account-email" className="block text-sm font-semibold mb-1" style={textPrimary}>Email address</label>
          <input
            id="cloud-account-email"
            ref={emailRef}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'cloud-account-error' : undefined}
            className="w-96 px-3 py-2 rounded-lg text-base"
            style={inputStyle}
          />
          {fieldError}
          <div className="mt-4">
            <button type="submit" className={`btn-primary ${buttonBase} min-h-[44px]`} disabled={busy} aria-busy={busy}>
              {busy ? 'Sending...' : 'Send Code'}
            </button>
          </div>
        </form>
      );
    }

    return (
      <div className="cloud-account max-w-2xl">
        <div className="flex items-center gap-3 mb-2">
          <h2 className="text-xl font-semibold" style={textPrimary}>Cloud Account</h2>
          <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded" style={{ border: '1px solid var(--color-text-muted)', color: 'var(--color-text-secondary)' }}>Preview</span>
        </div>
        <p className="text-sm mb-1" style={textSecondary}>
          Sign in with your email. You'll get a code by email, so there's no password to remember.
        </p>
        <p className="text-sm mb-6" style={textSecondary}>
          Signing in doesn't move your data. Everything still saves in this browser. Your email address goes to Supabase, the service Banquo uses for sign in.
        </p>
        <div className="rounded-lg p-5" style={{ backgroundColor: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}>
          {body}
        </div>
        <p className="sr-only" role="status" aria-live="polite">{status}</p>
      </div>
    );
  }

  global.CloudAccountSettings = CloudAccountSettings;
})(window);
