/**
 * App recovery surface and error boundary.
 *
 * Shown in place of a screen when it can't be displayed:
 * - "productions" mode when the saved productions can't be read
 * - "screen" mode for any other display failure
 *
 * Nothing here ever writes to localStorage. The download only reads the stored text.
 * Exposes window.AppRecoverySurface and window.AppErrorBoundary.
 */
(function (global) {
  'use strict';

  const { React } = global;
  const { useState, useEffect, useRef } = React;

  const PRODUCTIONS_KEY = 'showsuite_productions';

  const COPY = {
    c1Heading: 'Couldn\'t read the saved productions',
    c1Body1: 'This screen needs them, so it can\'t be shown. Nothing was changed or deleted.',
    c1Body2: 'Download a copy of the productions data first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.',
    c1Body3: 'Screens that don\'t use productions still work from the sidebar.',
    c3: 'Let the person who manages Banquo for your theatre know. They\'ll need to restore the productions.',
    download: 'Download Productions Data',
    tryAgain: 'Try Again',
    c1a: 'Downloaded a copy of the productions data. Nothing in Banquo was changed.',
    c1b: 'Couldn\'t download the productions data. Nothing was changed.',
    c2Heading: 'Couldn\'t show this screen',
    c2Body: 'Something went wrong while loading it. Try again, or use the sidebar to go to another screen.',
    c2BodyNoSidebar: 'Something went wrong while loading it. Try again.',
    c4: 'Checked again and still couldn\'t read the saved productions. Nothing was changed.',
    c5: 'Still couldn\'t show this screen. Other screens are still available from the sidebar.',
    c5NoSidebar: 'Still couldn\'t show this screen.',
  };

  // True when the saved productions can be read (or there are none yet).
  const productionsReadable = () => {
    try {
      return global.productionsService?.isReadable ? global.productionsService.isReadable() : true;
    } catch (e) {
      return false;
    }
  };

  const currentRole = () => {
    try {
      return localStorage.getItem('showsuite_user_role') || 'admin';
    } catch (e) {
      return 'admin';
    }
  };

  const currentPath = () => (global.location.hash || '').replace(/^#/, '') || '/';

  const pad = (n) => String(n).padStart(2, '0');

  const downloadFileName = () => {
    const d = new Date();
    return `banquo-productions-unreadable-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.txt`;
  };

  // Hands the stored productions text to the browser exactly as stored. Reads only.
  const downloadProductionsData = () => {
    let raw;
    try {
      raw = localStorage.getItem(PRODUCTIONS_KEY);
    } catch (e) {
      return false;
    }
    if (raw === null) return false;
    try {
      const blob = new Blob([raw], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = downloadFileName();
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      return true;
    } catch (e) {
      console.error('[AppRecovery] Download failed:', e);
      return false;
    }
  };

  const focusMain = () => {
    const main = document.querySelector('main');
    if (main) main.focus();
  };

  /**
   * The recovery card.
   * props:
   *   mode: 'productions' | 'screen'
   *   userRole, pathname: decide the limited and no-sidebar variants
   *   onRecover(): called when Try Again finds things readable again (productions mode)
   *   onRetry(): called by Try Again in screen mode
   *   initialStatus: status text to announce on mount (C5 after a failed retry)
   */
  function AppRecoverySurface({ mode, userRole, pathname, onRecover, onRetry, initialStatus }) {
    const tryAgainRef = useRef(null);
    const role = userRole || currentRole();
    const path = pathname || currentPath();
    const noSidebar = role === 'actor';
    const limited = role === 'actor' || path.startsWith('/actor-portal') || path.startsWith('/donor-portal');
    const isProductions = mode === 'productions';

    const [status, setStatus] = useState('');
    const frameRef = useRef(null);
    const headingId = useRef(`recovery-heading-${Math.random().toString(36).slice(2, 9)}`).current;

    // Clear, then set on the next frame, so a repeated message is announced again.
    const announce = (text) => {
      setStatus('');
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => setStatus(text));
    };

    useEffect(() => {
      // After a Try Again that failed again, keep keyboard focus on Try Again.
      if (initialStatus) {
        tryAgainRef.current?.focus();
        announce(initialStatus);
      }
      return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
    }, []);

    const handleDownload = () => {
      if (downloadProductionsData()) {
        global.showToast?.(COPY.c1a, 'success');
        announce(COPY.c1a);
      } else {
        global.showToast?.(COPY.c1b, 'error');
        announce(COPY.c1b);
      }
    };

    const handleTryAgain = () => {
      if (isProductions) {
        if (productionsReadable()) {
          onRecover?.();
          setTimeout(focusMain, 0);
        } else {
          announce(COPY.c4);
        }
      } else {
        onRetry?.();
      }
    };

    const buttonBase = 'px-5 rounded-lg text-sm font-medium min-h-[44px]';
    const showDownload = isProductions && !limited;

    return (
      <section className="recovery-surface max-w-2xl mx-auto mt-16 p-8 rounded-lg"
        aria-labelledby={headingId}
        style={{ backgroundColor: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}>
        <div className="text-4xl mb-4" aria-hidden="true">{isProductions ? '📂' : '⚠️'}</div>
        <div role="alert">
          <h2 id={headingId} className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
            {isProductions ? COPY.c1Heading : COPY.c2Heading}
          </h2>
          <p className="mt-3 text-base" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
            {isProductions ? COPY.c1Body1 : (noSidebar ? COPY.c2BodyNoSidebar : COPY.c2Body)}
          </p>
        </div>
        {isProductions && (
          <p className="mt-3 text-base" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
            {limited ? COPY.c3 : COPY.c1Body2}
          </p>
        )}
        {isProductions && !noSidebar && (
          <p className="mt-3 text-base" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
            {COPY.c1Body3}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {showDownload && (
            <button type="button" className={`btn-primary ${buttonBase}`} onClick={handleDownload}>
              {COPY.download}
            </button>
          )}
          <button type="button" ref={tryAgainRef} className={`${showDownload ? 'btn-secondary' : 'btn-primary'} ${buttonBase}`} onClick={handleTryAgain}>
            {COPY.tryAgain}
          </button>
        </div>
        <p role="status" className="mt-4 text-sm" style={{ color: 'var(--color-text-secondary)' }}>{status}</p>
      </section>
    );
  }

  /**
   * Error boundary around routed screens. Shows the recovery surface instead of a
   * blank screen. Resets when resetKey (the route path) changes.
   */
  class AppErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, retried: false, attempt: 0 };
      this.handleRecover = this.handleRecover.bind(this);
      this.handleRetry = this.handleRetry.bind(this);
    }

    static getDerivedStateFromError() {
      return { hasError: true };
    }

    componentDidCatch(error, info) {
      console.error('[AppErrorBoundary] Screen failed to display:', error, info);
    }

    componentDidUpdate(prevProps, prevState) {
      if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
        this.setState({ hasError: false, retried: false });
        return;
      }
      // A retry that rendered without failing: clear the flag and move focus to main.
      if (prevState.hasError && !this.state.hasError && this.state.retried) {
        this.setState({ retried: false });
        setTimeout(focusMain, 0);
      }
    }

    handleRecover() {
      this.setState({ hasError: false, retried: false });
    }

    handleRetry() {
      this.setState((state) => ({ hasError: false, retried: true, attempt: state.attempt + 1 }));
    }

    render() {
      if (!this.state.hasError) return this.props.children;

      const userRole = this.props.userRole || currentRole();
      const productions = !productionsReadable();
      let initialStatus = '';
      if (!productions && this.state.retried) {
        initialStatus = userRole === 'actor' ? COPY.c5NoSidebar : COPY.c5;
      }

      return (
        <AppRecoverySurface
          key={`${this.props.resetKey || ''}-${productions ? 'p' : 's'}-${this.state.attempt}`}
          mode={productions ? 'productions' : 'screen'}
          userRole={userRole}
          pathname={this.props.pathname}
          onRecover={this.handleRecover}
          onRetry={this.handleRetry}
          initialStatus={initialStatus}
        />
      );
    }
  }

  global.AppRecoverySurface = AppRecoverySurface;
  global.AppErrorBoundary = AppErrorBoundary;
})(window);
