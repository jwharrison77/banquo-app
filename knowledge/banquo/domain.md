# Banquo Domain

What Banquo is made of today, checked against `src/` on 2026-12-10. If this file and the code disagree, the code wins: flag the difference instead of picking one.

## Core modules

| Module | Main files | Notes |
|---|---|---|
| Dashboard | `SuperAdminDashboard.jsx`, `DepartmentDashboard.jsx` | Admin home and per-department home |
| Contacts | `ContactsHub.jsx`, `ContactCard.jsx`, `StaffDirectory.jsx` | Contact detail view and editing still say "coming soon" |
| Production and Scene Builder | `production/ProductionsView.jsx`, `production/SceneBuilder.jsx`, `CreateProductionModal.jsx`, `CharacterCastList.jsx`, `CrewList.jsx` | Scene Builder is the source of truth for every department |
| Department tools | `production/departments/LightingView.jsx`, `SoundDepartmentView.jsx`, `WardrobeView.jsx`, `PropsView.jsx`, `SetDesignView.jsx`, `StageManagerView.jsx`, plus `production/CueSheetBuilder.jsx` | Lighting, Sound, Wardrobe, Props, Set and Stage Manager |
| Volunteers | `volunteer/` (opportunities, applications, shift scheduler, assignments, roster, reports, communication) | `VolunteerCheckIn.jsx`, `VolunteerImpactTracker.jsx`, `VolunteerPersonalCalendar.jsx` and `OpportunityDetailPage.jsx` are in `_disabled/`, so they are not live |
| Calendars | `GlobalCalendar.jsx`, `DepartmentCalendar.jsx`, `production/CalendarView.jsx`, `actor-portal/ActorPersonalCalendar.jsx` | |
| Financials and Board | `FinancialDashboard.jsx`, `financial/`, `budget/`, `BoardDashboard.jsx` | Break-even (`breakEvenService.js`) and weeks of runway (`runwayService.js`) feed the board |
| Actor portal | `actor-portal/` | Login, self dashboard, profile, personal calendar, resources |
| Donor portal | `donor-portal/` | Login, dashboard, giving history, documents, events, profile |
| Volunteer portal | `volunteer/VolunteerPortalHome.jsx`, `VolunteerLogin.jsx`, `VolunteerSelfDashboard.jsx`, `BrowseOpportunities.jsx` | |

Also live: Messages (`MessagesView.jsx`), Settings (`Settings.jsx`, `settings/`), notifications and keyboard shortcuts.

## User roles

Banquo has three role lists that do not match yet. Treat this as known drift; don't merge them without a Committed ticket.

1. **App navigation** (`src/app/App.jsx`, key `showsuite_user_role`): `admin`, `super_admin`, `venue_manager`, `client_admin`, `board_member`, `accounting_manager`, `director`, department roles (`lighting`, `sound`, `wardrobe`, `props`, `set`, `stage_manager`), `crew`, `actor`, `volunteer`. This is the list that decides what each person sees.
2. **Role selector** (`src/components/common/UserRoleSelector.jsx`, key `showsuite_current_role`): Admin, Director, Stage Manager, Lighting Designer, Sound Designer, Wardrobe Designer, Props Master, Scenic Designer, each with the departments it can open.
3. **Permissions** (`src/services/authService.js`, `hasPermission`): `admin` (all), `board_member`, `financial_officer`, `director`, `designer`. `src/services/usersService.js` defines `venue_manager`, `board_member`, `accounting_manager` and `client_admin` for the Users settings screen.

## GhostLight

GhostLight is the planned AI assistant. **It is not built.** The app shows it only as "Coming Soon" cards (admin dashboard, Production Budget, and each department view), with text like "Planned GhostLight tools for this department. Not available yet." Nothing generates content. Never describe GhostLight in the present tense, in the app or in marketing.

## Props CSV import

Handled in `src/components/production/departments/PropsView.jsx` (PapaParse with a header row). Headers are matched loosely, case insensitive:

| Field | Headers that match (start of the header) |
|---|---|
| name (required) | `Name`, `Prop Name` |
| description | `Desc...` |
| category | `Cat...` |
| function | `Function`, `Use` |
| character | `Character`, `Actor` |
| quantity | `Quant...` |
| dimensions | `Dim...` |
| color | `Color`, `Colour`, `Material` |
| status | `Stat...` |
| source | `Source`, `Vendor` |
| cost | `Cost`, `Price` |
| storage | `Storage`, `Location` |
| checkoutDate | `Check...out` |
| returnDate | `Return...` |
| condition | `Cond...` |
| imageUrl | `Image...` |
| scriptReference | `Script...` |
| assignedTo | `Assign...` |
| scene | `Scene...` |
| act | `Act...` |

Placement rules:

- A row with no prop name is skipped.
- Scene `All` (or `All Scenes`) adds the prop to every scene in that row's act. With no act, it adds the prop to every scene in the show.
- Act `Full Show` (also `All Acts`, `Entire Show`, `Whole Show`) adds the prop to every scene in the show.
- A scene number with an act places the prop in that scene of that act (matched by act name). A scene number with no act counts scenes across the whole show.
- A row that matches no scene is skipped and counted.

Known gap: rows are checked one at a time while importing. There is no separate structure check of the whole file before writing, which `data-contract.md` requires for new import work.

### Files the old instructions mention that do not exist

Older instructions refer to `props_import_template.csv`, `sample_props.csv`, `Props_List_Updated.csv`, `PROPS_IMPORT_GUIDE.md` and `CSV_IMPORT_GUIDE.md`. None of them are in this repo. Don't cite them or recreate them from memory. If a template is needed, it is a ticket.
