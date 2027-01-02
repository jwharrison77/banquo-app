/**
 * VolunteerManagementHub.jsx
 * Staff home for volunteers: one screen that switches between the volunteer
 * overview, opportunities, shifts, applications, roster, messages and reports.
 * Opened from Contacts > Volunteers > Manage Volunteers (#/volunteer-management).
 */

(function () {
  const { useState } = React;

  const VOLUNTEER_SECTIONS = [
    { id: 'overview', label: 'Overview' },
    { id: 'opportunities', label: 'Opportunities' },
    { id: 'shifts', label: 'Shifts' },
    { id: 'applications', label: 'Applications' },
    { id: 'roster', label: 'Roster' },
    { id: 'messages', label: 'Messages' },
    { id: 'reports', label: 'Reports' }
  ];

  // The older screens name their targets in a few ways; map them to a section.
  const SECTION_FOR_TARGET = {
    dashboard: 'overview',
    overview: 'overview',
    opportunities: 'opportunities',
    shifts: 'shifts',
    'schedule-shift': 'shifts',
    assign: 'shifts',
    applications: 'applications',
    'review-applications': 'applications',
    roster: 'roster',
    messages: 'messages',
    communication: 'messages',
    reports: 'reports'
  };

  function MissingScreen({ name }) {
    return (
      <div className="p-6 text-center text-gray-500" role="status">
        The {name} screen didn't load. Refresh the page to try again.
      </div>
    );
  }

  function VolunteerManagementHub({ userRole = 'admin' }) {
    const [section, setSection] = useState('overview');
    const [options, setOptions] = useState({});

    const navigate = (target, opts = {}) => {
      if (target === 'volunteer-portal') {
        window.location.hash = '/volunteer-portal';
        return;
      }
      const next = SECTION_FOR_TARGET[target];
      if (!next) return;
      setOptions(opts || {});
      setSection(next);
    };

    const pick = (id) => { setOptions({}); setSection(id); };

    const render = (Component, name, props) =>
      Component ? React.createElement(Component, { userRole, onNavigate: navigate, ...props }) : <MissingScreen name={name} />;

    let body;
    if (section === 'overview') {
      body = render(window.VolunteerDashboard, 'volunteer overview', {});
    } else if (section === 'opportunities') {
      const creating = options.mode === 'create';
      body = render(window.VolunteerOpportunitiesManager, 'opportunities', {
        key: creating ? 'create' : 'list',
        initialView: creating ? 'create' : 'list',
        onBack: creating ? () => pick('opportunities') : null
      });
    } else if (section === 'shifts') {
      body = render(window.VolunteerShiftScheduler, 'shift scheduler', {
        key: options.shiftId || 'shifts',
        initialAssignShiftId: options.shiftId || null
      });
    } else if (section === 'applications') {
      body = render(window.VolunteerApplicationReview, 'applications', {});
    } else if (section === 'roster') {
      body = render(window.VolunteerRosterView, 'roster', {});
    } else if (section === 'messages') {
      body = render(window.VolunteerCommunication, 'messages', {});
    } else {
      body = render(window.VolunteerReports, 'reports', {});
    }

    return (
      <div className="space-y-4" aria-label="Volunteer management">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>Volunteers</h1>
          <button
            type="button"
            onClick={() => { window.location.hash = '/volunteers'; }}
            className="px-3 py-2 min-h-[44px] text-sm font-medium rounded-lg border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400"
          >
            Back to Contacts
          </button>
        </div>
        <nav aria-label="Volunteer sections" className="flex flex-wrap gap-1 bg-gray-800 rounded-xl p-1 w-fit">
          {VOLUNTEER_SECTIONS.map(s => {
            const active = s.id === section;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => pick(s.id)}
                aria-current={active ? 'page' : undefined}
                className={`px-4 py-2 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                  active ? 'bg-violet-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </nav>
        <div>{body}</div>
      </div>
    );
  }

  window.VolunteerManagementHub = VolunteerManagementHub;
})();
