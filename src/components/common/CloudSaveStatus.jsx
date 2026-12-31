// Small cloud saving status for the sidebar footer. Shows only while cloud saving
// is on in this browser, as a pill: "Saving...", a green "Saved to cloud", or a gold
// "Couldn't save to cloud" with Retry. Colors are fixed because the sidebar is dark in both themes.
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
  let pill = 'cloud-save-pill';
  if (status.state === 'error') {
    icon = '⚠';
    text = "Couldn't save to cloud";
    pill = 'cloud-save-pill cloud-save-pill--error';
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
    pill = 'cloud-save-pill cloud-save-pill--saved';
  }

  return (
    <div className="mt-2 text-xs flex items-center gap-2">
      <span role="status" aria-live="polite" className={pill}>
        <span aria-hidden="true">{icon} </span>{text}
      </span>
      {action}
    </div>
  );
}

window.CloudSaveStatus = CloudSaveStatus;
