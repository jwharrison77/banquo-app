/**
 * App recovery surface and error boundary.
 *
 * Shown in place of a screen when it can't be displayed:
 * - "productions" mode when the saved productions can't be read
 * - "screen" mode for any other display failure
 *
 * Nothing here ever writes to localStorage. The download only reads the stored text.
 * Exposes window.AppRecoverySurface, window.AppErrorBoundary, window.productionsReadable
 * and window.useProductionsRefusal.
 */
(function (global) {
  'use strict';

  const { React } = global;
  const { useState, useEffect, useRef, useCallback } = React;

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
    saveRefused: 'Couldn\'t save your change because the saved productions couldn\'t be read. Nothing was changed.',
    // Dashboards that keep working while productions can't be read (approved 2026-12-30).
    dashboardNotice: 'Couldn\'t read the saved productions, so the parts of this dashboard that use them are hidden. Nothing was changed or deleted.',
    dashboardStillWorks: 'Donations, donors and quick actions still work.',
    boardStillWorks: 'Donations, runway and board members still work.',
    donorNotice: 'Couldn\'t read the saved productions, so upcoming shows are hidden. Nothing was changed or deleted. Your giving history, profile and documents still work, and you can still give.',
    actorNotice: 'Couldn\'t read the saved productions, so your productions and calendar are hidden. Nothing was changed or deleted. Your messages, rehearsal notes, profile and resources still work.',
    departmentNotice: 'Couldn\'t read the saved productions, so this dashboard\'s items, budget, alerts and events are hidden. Nothing was changed or deleted. Other screens in the sidebar still work.',
    donorProductionGiftUnavailable: 'Gifts to a specific production can\'t be made right now. You can still choose General Support or Restricted Gift.',
    spotUnavailable: 'Not available while productions can\'t be read.',
    tileUnavailable: 'Not available',
    donationProductionUnavailable: 'Production-specific gifts need the saved productions, which can\'t be read right now. You can still record this gift as Unrestricted or Restricted.',
  };

  // Error kinds. A refused save carries its own kind so the boundary can say the
  // change wasn't saved; any other productions failure uses the service's kind.
  const SAVE_REFUSED = 'ProductionsSaveRefusedError';
  const UNREADABLE = 'ProductionsUnreadableError';

  const makeProductionsError = (kind) => {
    const error = new Error(kind === 'save'
      ? 'Change not saved: saved productions could not be read'
      : 'Saved productions could not be read');
    error.name = kind === 'save' ? SAVE_REFUSED : UNREADABLE;
    return error;
  };

  // True when the saved productions can be read (or there are none yet). Re-reads every call.
  const productionsReadable = () => {
    try {
      return global.productionsService?.isReadable ? global.productionsService.isReadable() : true;
    } catch (e) {
      return false;
    }
  };

  /**
   * Hands a productions failure that happens in a click, change or blur handler to the
   * nearest AppErrorBoundary. Errors thrown straight from a handler never reach a
   * boundary, so the error is thrown from a state updater, which runs during render.
   * refuse('save') for a save that was refused (shows the refused save message),
   * refuse('display') for anything else that needs productions.
   */
  function useProductionsRefusal() {
    const [, setFailure] = useState(null);
    return useCallback((kind) => {
      const error = makeProductionsError(kind);
      setFailure(() => { throw error; });
    }, []);
  }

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
   *   initialStatus: status text to announce on mount (C5 after a failed retry, or the
   *     refused save message)
   *   focusTryAgain: move focus to Try Again on mount (after a failed retry)
   *   toast: error toast to send once on mount (the refused save message)
   */
  function AppRecoverySurface({ mode, userRole, pathname, onRecover, onRetry, initialStatus, focusTryAgain, toast }) {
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
      if (focusTryAgain) tryAgainRef.current?.focus();
      if (toast) global.showToast?.(toast, 'error');
      if (initialStatus) announce(initialStatus);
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
   * Notice at the top of a dashboard that keeps working while the saved productions
   * can't be read. Only the productions parts of that dashboard are hidden.
   * props:
   *   stillWorks: 'dashboard' | 'board' | 'donor' | 'actor' | 'department' (which message to show)
   *   onRecover(): called when Try Again finds the productions readable again
   *   limited: true hides Download Productions Data (donor portal); defaults to the actor role
   */
  function ProductionsDashboardNotice({ stillWorks, onRecover, limited: limitedProp }) {
    const [status, setStatus] = useState('');
    const frameRef = useRef(null);
    const limited = limitedProp ?? currentRole() === 'actor';

    const announce = (text) => {
      setStatus('');
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => setStatus(text));
    };

    useEffect(() => () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); }, []);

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
      if (productionsReadable()) onRecover?.();
      else announce(COPY.c4);
    };

    const buttonBase = 'px-5 rounded-lg text-sm font-medium min-h-[44px]';

    return (
      <section className="p-5 rounded-lg" aria-label={COPY.c1Heading}
        style={{ backgroundColor: 'var(--color-bg-elevated)', border: '2px solid var(--color-warning)' }}>
        <div className="flex items-start gap-3">
          <span className="text-2xl" aria-hidden="true">⚠️</span>
          <div className="flex-1">
            <p role="alert" className="text-base" style={{ color: 'var(--color-text-primary)', lineHeight: 1.5 }}>
              {stillWorks === 'donor'
                ? COPY.donorNotice
                : stillWorks === 'actor'
                ? COPY.actorNotice
                : stillWorks === 'department'
                ? COPY.departmentNotice
                : `${COPY.dashboardNotice} ${stillWorks === 'board' ? COPY.boardStillWorks : COPY.dashboardStillWorks}`}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {!limited && (
                <button type="button" className={`btn-primary ${buttonBase}`} onClick={handleDownload}>
                  {COPY.download}
                </button>
              )}
              <button type="button" className={`${limited ? 'btn-primary' : 'btn-secondary'} ${buttonBase}`} onClick={handleTryAgain}>
                {COPY.tryAgain}
              </button>
            </div>
            <p role="status" className="mt-3 text-sm" style={{ color: 'var(--color-text-secondary)' }}>{status}</p>
          </div>
        </div>
      </section>
    );
  }

  // ---------- Contacts, donations, campaigns and donor levels ----------

  // Saved lists that get the same safety net as productions. Labels are the words the
  // notice and the refused save toast use.
  const SAVED_DATA_AREAS = [
    { key: 'showsuite_contacts', label: 'contacts' },
    { key: 'showsuite_donations', label: 'donations' },
    { key: 'showsuite_campaigns', label: 'campaigns' },
    { key: 'showsuite_donor_levels', label: 'donor levels' },
  ];

  const SAVED_DATA_COPY = {
    noticeLine1: (list) => `Couldn't read the saved ${list}. Nothing was changed or deleted. Until it's fixed, they show as empty and changes to them won't save.`,
    noticeLine2: 'Download a copy first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.',
    limited: 'Couldn\'t read some saved data, so parts of this page may be empty. Nothing was changed or deleted. Let the person who manages Banquo for your theatre know.',
    download: 'Download a Copy',
    downloaded: 'Downloaded a copy of the data that couldn\'t be read. Nothing in Banquo was changed.',
    downloadFailed: 'Couldn\'t download a copy. Nothing was changed.',
    stillUnreadable: 'Checked again and still couldn\'t read it. Nothing was changed.',
  };

  // Missing (nothing saved yet) is readable. Damaged text, a value that isn't a list,
  // or storage that can't be reached is not. Re-reads every call.
  const storedListReadable = (key) => {
    let raw;
    try {
      raw = localStorage.getItem(key);
    } catch (e) {
      return false;
    }
    if (!raw) return true;
    try {
      return Array.isArray(JSON.parse(raw));
    } catch (e) {
      return false;
    }
  };

  const unreadableSavedData = () => SAVED_DATA_AREAS.filter(area => !storedListReadable(area.key));

  // "contacts", "contacts and donations", "contacts, donations and campaigns"
  const joinLabels = (labels) => labels.length <= 1
    ? (labels[0] || '')
    : `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`;

  // Hands the stored text of each unreadable list to the browser exactly as stored,
  // in one text file with the key above each value. Reads only.
  const downloadUnreadableSavedData = (areas) => {
    try {
      const parts = areas.map(area => {
        const raw = localStorage.getItem(area.key);
        return `${area.key}\n${raw === null ? '' : raw}\n`;
      });
      const d = new Date();
      const name = `banquo-unreadable-data-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.txt`;
      const blob = new Blob([parts.join('\n')], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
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

  /**
   * Notice at the top of every screen while saved contacts, donations, campaigns or
   * donor levels can't be read. Renders nothing when they all read fine.
   * props:
   *   userRole, pathname: actors, and anyone on the actor or donor portal, get the
   *     limited version (no download)
   *   onRecover(): called when Try Again finds everything readable again
   */
  function SavedDataNotice({ userRole, pathname, onRecover }) {
    const [status, setStatus] = useState('');
    const frameRef = useRef(null);
    useEffect(() => () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); }, []);

    const areas = unreadableSavedData();
    if (areas.length === 0) return null;

    const role = userRole || currentRole();
    const path = pathname || currentPath();
    const limited = role === 'actor' || path.startsWith('/actor-portal') || path.startsWith('/donor-portal');

    const announce = (text) => {
      setStatus('');
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => setStatus(text));
    };

    const handleDownload = () => {
      if (downloadUnreadableSavedData(areas)) {
        global.showToast?.(SAVED_DATA_COPY.downloaded, 'success');
        announce(SAVED_DATA_COPY.downloaded);
      } else {
        global.showToast?.(SAVED_DATA_COPY.downloadFailed, 'error');
        announce(SAVED_DATA_COPY.downloadFailed);
      }
    };

    const handleTryAgain = () => {
      if (unreadableSavedData().length === 0) {
        setStatus('');
        onRecover?.();
      } else {
        announce(SAVED_DATA_COPY.stillUnreadable);
      }
    };

    const buttonBase = 'px-5 rounded-lg text-sm font-medium min-h-[44px]';
    const label = joinLabels(areas.map(area => area.label));

    return (
      <section className="p-5 rounded-lg" aria-label={`Couldn't read the saved ${limited ? 'data' : label}`}
        style={{ backgroundColor: 'var(--color-bg-elevated)', border: '2px solid var(--color-warning)' }}>
        <div className="flex items-start gap-3">
          <span className="text-2xl" aria-hidden="true">⚠️</span>
          <div className="flex-1">
            <p role="alert" className="text-base" style={{ color: 'var(--color-text-primary)', lineHeight: 1.5 }}>
              {limited ? SAVED_DATA_COPY.limited : SAVED_DATA_COPY.noticeLine1(label)}
            </p>
            {!limited && (
              <p className="mt-2 text-base" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                {SAVED_DATA_COPY.noticeLine2}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              {!limited && (
                <button type="button" className={`btn-primary ${buttonBase}`} onClick={handleDownload}>
                  {SAVED_DATA_COPY.download}
                </button>
              )}
              <button type="button" className={`${limited ? 'btn-primary' : 'btn-secondary'} ${buttonBase}`} onClick={handleTryAgain}>
                {COPY.tryAgain}
              </button>
            </div>
            <p role="status" className="mt-3 text-sm" style={{ color: 'var(--color-text-secondary)' }}>{status}</p>
          </div>
        </div>
      </section>
    );
  }

  // Short line in a productions spot on a dashboard while productions can't be read.
  function ProductionsSpotUnavailable() {
    return (
      <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{COPY.spotUnavailable}</p>
    );
  }

  /**
   * Error boundary around routed screens. Shows the recovery surface instead of a
   * blank screen. Resets when resetKey (the route path) changes.
   */
  class AppErrorBoundary extends React.Component {
    constructor(props) {
      super(props);
      this.state = { hasError: false, retried: false, attempt: 0, saveRefused: false, productionsMode: false, resetKey: props.resetKey };
      this.contentRef = React.createRef();
      this.surfaceRef = React.createRef();
      this.handleRecover = this.handleRecover.bind(this);
      this.handleRetry = this.handleRetry.bind(this);
    }

    // A new resetKey (the user moved to another screen) clears the surface before it
    // renders again, so a refused save's toast never repeats on the way out.
    static getDerivedStateFromProps(props, state) {
      if (props.resetKey === state.resetKey) return null;
      return state.hasError
        ? { resetKey: props.resetKey, hasError: false, retried: false, saveRefused: false }
        : { resetKey: props.resetKey };
    }

    // Which message to show is decided once, when the screen fails. Deciding it again on
    // every redraw made the productions message switch to the general one as soon as the
    // data came back, before Try Again was pressed.
    static getDerivedStateFromError(error) {
      return { hasError: true, saveRefused: error?.name === SAVE_REFUSED, productionsMode: !productionsReadable() };
    }

    // Was keyboard focus inside the content that is about to be replaced? A save that
    // runs as focus leaves a field fails while focus is between elements (on the page
    // body), so a blur from inside the content just before counts as inside too.
    getSnapshotBeforeUpdate(prevProps, prevState) {
      if (!prevState.hasError && this.state.hasError) {
        const content = this.contentRef.current;
        const active = document.activeElement;
        if (content && active && content.contains(active)) return true;
        const betweenElements = !active || active === document.body;
        return betweenElements && Date.now() - (this.lastBlurInside || 0) < 500;
      }
      return false;
    }

    componentDidCatch(error, info) {
      console.error('[AppErrorBoundary] Screen failed to display:', error, info);
    }

    componentDidUpdate(prevProps, prevState, focusWasInside) {
      // Focus was in the replaced content: move it to the surface's first button.
      if (focusWasInside) {
        this.surfaceRef.current?.querySelector('button')?.focus();
      }
      // A retry that rendered without failing: clear the flag and move focus to main.
      if (prevState.hasError && !this.state.hasError && this.state.retried) {
        this.setState({ retried: false });
        setTimeout(focusMain, 0);
      }
    }

    handleRecover() {
      this.setState({ hasError: false, retried: false, saveRefused: false });
    }

    handleRetry() {
      this.setState((state) => ({ hasError: false, retried: true, saveRefused: false, attempt: state.attempt + 1 }));
    }

    render() {
      // display: contents keeps the wrappers out of the layout.
      if (!this.state.hasError) {
        return (
          <div ref={this.contentRef} style={{ display: 'contents' }} onBlur={() => { this.lastBlurInside = Date.now(); }}>
            {this.props.children}
          </div>
        );
      }

      const userRole = this.props.userRole || currentRole();
      const productions = this.state.productionsMode;
      let initialStatus = '';
      if (!productions && this.state.retried) {
        initialStatus = userRole === 'actor' ? COPY.c5NoSidebar : COPY.c5;
      }
      // A refused save: the status line and one toast say the change wasn't saved.
      const saveRefused = productions && this.state.saveRefused;
      if (saveRefused) initialStatus = COPY.saveRefused;

      return (
        <div ref={this.surfaceRef} style={{ display: 'contents' }}>
          <AppRecoverySurface
            key={`${this.props.resetKey || ''}-${productions ? 'p' : 's'}-${this.state.attempt}`}
            mode={productions ? 'productions' : 'screen'}
            userRole={userRole}
            pathname={this.props.pathname}
            onRecover={this.handleRecover}
            onRetry={this.handleRetry}
            initialStatus={initialStatus}
            focusTryAgain={!productions && this.state.retried}
            toast={saveRefused ? COPY.saveRefused : ''}
          />
        </div>
      );
    }
  }

  global.AppRecoverySurface = AppRecoverySurface;
  global.AppErrorBoundary = AppErrorBoundary;
  global.ProductionsDashboardNotice = ProductionsDashboardNotice;
  global.ProductionsSpotUnavailable = ProductionsSpotUnavailable;
  global.productionsRecoveryCopy = COPY;
  global.productionsReadable = productionsReadable;
  global.useProductionsRefusal = useProductionsRefusal;
  global.SavedDataNotice = SavedDataNotice;
  global.unreadableSavedData = unreadableSavedData;
})(window);
