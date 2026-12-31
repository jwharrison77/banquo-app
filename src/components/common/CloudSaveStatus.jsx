// Small cloud saving status for the sidebar footer. Shows only while cloud saving
// is on in this browser: "Saving...", "Saved to cloud", or "Couldn't save to cloud" with Retry.
function CloudSaveStatus() {
  const sync = window.cloudSyncService;
  const [status, setStatus] = React.useState(() => sync?.getStatus?.() ?? null);

  React.useEffect(() => {
    if (!sync) return undefined;
    const onStatus = (event) => setStatus(event.detail);
    window.addEventListener('banquo-cloud-sync', onStatus);
    return () => window.removeEventListener('banquo-cloud-sync', onStatus);
  }, []);

  if (!sync || !status?.linked) return null;

  let icon = '☁';
  let text = 'Cloud saving on';
  let action = null;
  let tone = 'cloud-save-status';
  if (status.state === 'error') {
    icon = '⚠';
    text = "Couldn't save to cloud";
    tone = 'cloud-save-status cloud-save-status--error';
    action = (
      <button type="button" className="cloud-save-retry" onClick={() => sync.flush()}>Retry</button>
    );
  } else if (status.state === 'paused') {
    icon = '⏸';
    text = 'Cloud saving paused';
    action = <a href="#/settings/cloud-account" className="cloud-save-retry">Sign In</a>;
  } else if (status.state === 'saving' || status.pending > 0) {
    text = 'Saving...';
  } else if (status.state === 'saved') {
    icon = '✓';
    text = 'Saved to cloud';
  }

  return (
    <div className={`${tone} mt-2 text-xs flex items-center gap-2`}>
      <span role="status" aria-live="polite">
        <span aria-hidden="true">{icon} </span>{text}
      </span>
      {action}
    </div>
  );
}

window.CloudSaveStatus = CloudSaveStatus;
