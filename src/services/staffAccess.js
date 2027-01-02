/**
 * Staff access rules (cloud saving, step 6)
 * What each staff role, as set in Settings, User Management, can see and save.
 * The cloud enforces the same key rules in supabase/step6-staff-roles.sql.
 * Keep BOARD_CANNOT_SAVE and VIEW_ONLY_CAN_READ in step with that file when either changes.
 */
(function (global) {
  'use strict';

  const STAFF_ROLES = ['venue_manager', 'board_member', 'accounting_manager'];

  const ROLE_NAMES = {
    venue_manager: 'Venue Manager',
    board_member: 'Board Member',
    accounting_manager: 'Accounting Manager'
  };

  // Screens each role can open (null means every screen). Matches getNavigationTabs in App.jsx.
  // donors, actors and volunteers are old addresses that open a tab of Contacts.
  const SCREENS = {
    venue_manager: null,
    board_member: ['dashboard', 'financial', 'productions', 'calendar', 'contacts', 'messages', 'settings',
      'donors', 'actors', 'volunteers', 'volunteer-management', 'volunteer-portal', 'donor-login'],
    accounting_manager: ['dashboard', 'financial', 'contacts', 'settings', 'donors', 'donor-login']
  };

  // Settings sections each role can open (null means every section)
  const SETTINGS = {
    venue_manager: null,
    board_member: ['donor-levels', 'campaigns', 'acknowledgments', 'venues', 'cloud-account', 'about'],
    accounting_manager: ['cloud-account', 'about']
  };

  // Saved data a Board Member can read but not change: users, organization and import settings
  const BOARD_CANNOT_SAVE = [
    'showsuite_users', 'showsuite_organization', 'showsuite_org_info', 'showsuite_branding_version',
    'showsuite_user_preferences', 'showsuite_import_logs', 'showsuite_mapping_presets'
  ];

  // Saved data an Accounting Manager can read (they can't change any of it)
  const VIEW_ONLY_CAN_READ = [
    'showsuite_donations', 'showsuite_contacts', 'showsuite_campaigns', 'showsuite_donorLevels',
    'showsuite_donor_levels', 'showsuite_production_budgets', 'showsuite_productions',
    'showsuite_organization', 'showsuite_org_info', 'showsuite_org_runway', 'showsuite_branding_version',
    'scenestave_theme_mode', 'scenestave_button_theme', 'scenestave_alloc_mode', 'scenestave_locked_depts',
    'banquo_pledges', 'showsuite_users', 'showsuite_notifications', 'showsuite_acknowledgment_templates',
    'showsuite_report_history', 'showsuite_user_preferences'
  ];

  function isStaffRole(role) {
    return STAFF_ROLES.includes(role);
  }

  // A role this file doesn't know (or no role) is treated as having no limits here:
  // that is the owner, or a theatre whose cloud doesn't have step 6 yet.
  function canReadKey(role, key) {
    if (role === 'accounting_manager') return VIEW_ONLY_CAN_READ.includes(key);
    return true;
  }

  function canSaveKey(role, key) {
    if (role === 'accounting_manager') return false;
    if (role === 'board_member') return !BOARD_CANNOT_SAVE.includes(key);
    return true;
  }

  function isViewOnly(role) {
    return role === 'accounting_manager';
  }

  function canSeeScreen(role, screen) {
    if (!isStaffRole(role)) return true;
    const list = SCREENS[role];
    return list === null || list.includes(screen);
  }

  function canSeeSetting(role, section) {
    if (!isStaffRole(role)) return true;
    const list = SETTINGS[role];
    return list === null || list.includes(section);
  }

  // Null when every section is open
  function settingsFor(role) {
    return isStaffRole(role) ? SETTINGS[role] : null;
  }

  function roleName(role) {
    return ROLE_NAMES[role] || 'staff';
  }

  global.staffAccess = {
    STAFF_ROLES,
    isStaffRole,
    canReadKey,
    canSaveKey,
    isViewOnly,
    canSeeScreen,
    canSeeSetting,
    settingsFor,
    roleName
  };
})(window);
