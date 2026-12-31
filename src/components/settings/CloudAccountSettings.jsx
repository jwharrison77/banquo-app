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

  function timeText(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function areasText(n) {
    return `${n} saved ${n === 1 ? 'area' : 'areas'}`;
  }

  function overviewError(error) {
    const message = String((error && error.message) || '').toLowerCase();
    if (message.includes('does not exist') || message.includes('schema cache') || message.includes('relation')) {
      return "The cloud isn't ready for saving yet. The database setup still needs to be run in Supabase.";
    }
    if (message.includes('fetch') || message.includes('network') || message.includes('failed to')) {
      return "Banquo couldn't reach the cloud. Check your internet connection, then click Try Again.";
    }
    return "Banquo couldn't check your cloud copy. Click Try Again in a minute.";
  }

  function CloudSavingPanel() {
    const sync = global.cloudSyncService;
    const [overview, setOverview] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [syncStatus, setSyncStatus] = useState(sync ? sync.getStatus() : null);
    const [busy, setBusy] = useState('');
    const [actionError, setActionError] = useState('');

    const load = async () => {
      setLoadError('');
      setOverview(null);
      try {
        setOverview(await sync.getOverview());
      } catch (e) {
        console.error('CloudSavingPanel: could not check the cloud copy:', e);
        setLoadError(overviewError(e));
      }
    };

    useEffect(() => {
      if (!sync) return undefined;
      load();
      const onStatus = (event) => setSyncStatus(event.detail);
      window.addEventListener('banquo-cloud-sync', onStatus);
      return () => window.removeEventListener('banquo-cloud-sync', onStatus);
    }, []);

    if (!sync) return null;

    const run = async (name, action) => {
      setBusy(name);
      setActionError('');
      try {
        await action();
      } catch (e) {
        console.error('CloudSavingPanel:', name, 'failed:', e);
        setActionError(overviewError(e));
      } finally {
        setBusy('');
      }
    };

    const handleStart = (replacing) => {
      if (replacing && !window.confirm(`Replace your cloud copy (${areasText(overview.cloudCount)}) with the data in this browser? What's in the cloud copy now will be gone. A backup file of this browser's data downloads first.`)) return;
      run('start', async () => {
        const { saved } = await sync.startFromBrowser();
        window.showToast?.(`Cloud saving is on. ${areasText(saved)} copied to the cloud.`, 'success');
        await load();
      });
    };

    const handleUseCloud = () => {
      if (overview.localCount > 0 && !window.confirm(`Replace the Banquo data in this browser with your cloud copy (${areasText(overview.cloudCount)})? A backup file of this browser's data downloads first, then Banquo reloads.`)) return;
      run('use', () => sync.useCloudCopy());
    };

    const handleTurnOff = () => {
      sync.turnOff();
      window.showToast?.('Cloud saving is off. Your cloud copy and this browser both keep their data.', 'success');
      load();
    };

    const handleDelete = () => {
      if (!window.confirm(`Delete your cloud copy for good? This removes all ${areasText(overview.cloudCount)} from the cloud. The data in this browser stays.`)) return;
      run('delete', async () => {
        await sync.deleteCloudCopy();
        window.showToast?.('Cloud copy deleted. The data in this browser is still here.', 'success');
        await load();
      });
    };

    const errorLine = (message) => message ? (
      <p role="alert" className="text-sm mt-3 text-danger"><span aria-hidden="true">⚠ </span>{message}</p>
    ) : null;

    let content;
    if (loadError) {
      content = (
        <div>
          {errorLine(loadError)}
          <button type="button" className={`btn-secondary ${buttonBase} min-h-[44px] mt-4`} onClick={load}>Try Again</button>
        </div>
      );
    } else if (!overview) {
      content = <p className="text-sm" style={textSecondary} aria-busy="true">Checking your cloud copy...</p>;
    } else if (overview.linked) {
      const s = syncStatus || {};
      let line;
      if (s.state === 'saving') line = 'Saving to the cloud...';
      else if (s.state === 'error') line = null;
      else if (s.pending > 0) line = `${s.pending} ${s.pending === 1 ? 'change is' : 'changes are'} waiting to be saved to the cloud.`;
      else line = s.lastSavedAt ? `All changes saved to the cloud. Last saved at ${timeText(s.lastSavedAt)}.` : 'All changes saved to the cloud.';
      content = (
        <div>
          <p className="text-sm font-semibold mb-1" style={textPrimary}>
            <span className="text-success" aria-hidden="true">✓ </span>Cloud saving is on.
          </p>
          <p className="text-sm" style={textSecondary}>
            Every change you make in this browser is copied to your cloud account. On another computer, sign in here and choose Use Cloud Copy.
          </p>
          {line && <p className="text-sm mt-2" style={textSecondary}>{line}</p>}
          {s.state === 'error' && errorLine(s.error)}
          {errorLine(actionError)}
          <div className="flex gap-3 mt-4">
            <button type="button" className={`btn-secondary ${buttonBase} min-h-[44px]`} onClick={() => run('flush', () => sync.flush())} disabled={!!busy}>
              {busy === 'flush' ? 'Saving...' : 'Save Now'}
            </button>
            <button type="button" className={`btn-secondary ${buttonBase} min-h-[44px]`} onClick={handleTurnOff} disabled={!!busy}>
              Turn Off Cloud Saving
            </button>
          </div>
          {overview.role === 'owner' && (
            <div className="mt-6 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
              <button type="button" className="text-sm font-semibold underline text-danger min-h-[44px]" onClick={handleDelete} disabled={!!busy}>
                {busy === 'delete' ? 'Deleting...' : 'Delete Cloud Copy'}
              </button>
            </div>
          )}
        </div>
      );
    } else if (overview.cloudCount > 0 && overview.role === 'staff') {
      content = (
        <div>
          <p className="text-sm mb-1" style={textPrimary}>You've joined your theatre's cloud copy ({areasText(overview.cloudCount)}).</p>
          <p className="text-sm" style={textSecondary}>
            Load it into this browser to start working. Anything already in this browser is replaced, and a backup file of it downloads first.
          </p>
          {errorLine(actionError)}
          <button type="button" className={`btn-primary ${buttonBase} min-h-[44px] mt-4`} onClick={handleUseCloud} disabled={!!busy}>
            {busy === 'use' ? 'Loading...' : 'Use Cloud Copy'}
          </button>
        </div>
      );
    } else if (overview.cloudCount > 0 && overview.localCount > 0) {
      content = (
        <div>
          <p className="text-sm mb-1" style={textPrimary}>
            Your cloud account already has a copy ({areasText(overview.cloudCount)}), and this browser has its own data ({areasText(overview.localCount)}).
          </p>
          <p className="text-sm" style={textSecondary}>Choose which one to keep. A backup file of this browser's data downloads first either way.</p>
          {errorLine(actionError)}
          <div className="flex gap-3 mt-4">
            <button type="button" className={`btn-secondary ${buttonBase} min-h-[44px]`} onClick={handleUseCloud} disabled={!!busy}>
              {busy === 'use' ? 'Loading...' : 'Use Cloud Copy'}
            </button>
            <button type="button" className={`btn-secondary ${buttonBase} min-h-[44px]`} onClick={() => handleStart(true)} disabled={!!busy}>
              {busy === 'start' ? 'Saving...' : 'Replace Cloud Copy'}
            </button>
          </div>
        </div>
      );
    } else if (overview.cloudCount > 0) {
      content = (
        <div>
          <p className="text-sm mb-1" style={textPrimary}>Your cloud account has a copy of your Banquo data ({areasText(overview.cloudCount)}).</p>
          <p className="text-sm" style={textSecondary}>Load it into this browser to pick up where you left off.</p>
          {errorLine(actionError)}
          <button type="button" className={`btn-primary ${buttonBase} min-h-[44px] mt-4`} onClick={handleUseCloud} disabled={!!busy}>
            {busy === 'use' ? 'Loading...' : 'Use Cloud Copy'}
          </button>
        </div>
      );
    } else {
      content = (
        <div>
          <p className="text-sm mb-1" style={textPrimary}>Your Banquo data is only in this browser.</p>
          <p className="text-sm" style={textSecondary}>
            Turn on cloud saving to keep a copy in your cloud account, so clearing this browser or switching computers doesn't lose your work. A backup file of this browser's data downloads first.
          </p>
          {errorLine(actionError)}
          <button type="button" className={`btn-primary ${buttonBase} min-h-[44px] mt-4`} onClick={() => handleStart(false)} disabled={!!busy}>
            {busy === 'start' ? 'Turning On...' : 'Start Cloud Saving'}
          </button>
        </div>
      );
    }

    return (
      <div className="rounded-lg p-5 mt-6" style={{ backgroundColor: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}>
        <h3 className="text-base font-semibold mb-3" style={textPrimary}>Cloud Saving</h3>
        {content}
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
      const pausedNote = global.cloudSyncService?.getStatus?.().linked ? (
        <p className="text-sm mb-4" style={textSecondary}>Cloud saving is paused on this computer until you sign in. Your changes are kept in this browser.</p>
      ) : null;
      body = (
        <form onSubmit={handleSendCode} noValidate>
          {pausedNote}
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
          Signing in doesn't move your data. After you sign in, you can turn on cloud saving to keep a copy of your Banquo data in your cloud account, stored with Supabase, the service Banquo uses for sign in and cloud saving.
        </p>
        <div className="rounded-lg p-5" style={{ backgroundColor: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}>
          {body}
        </div>
        {user && !checking && <CloudSavingPanel key={user.id} />}
        <p className="sr-only" role="status" aria-live="polite">{status}</p>
      </div>
    );
  }

  global.CloudAccountSettings = CloudAccountSettings;
})(window);
