# Damaged contacts, donations, campaigns or donor levels at start up

**Type:** Bug · **Lane:** Bug · **Severity:** Medium

## What happened before this fix
- `App.jsx` read `showsuite_contacts`, `showsuite_donations`, `showsuite_campaigns` and `showsuite_donorLevels` with a bare `JSON.parse`, in App's own effect (above the error boundary). Any one damaged meant a black screen on every page.
- The campaigns and donor levels services seeded their defaults whenever the saved value didn't read as a list, at script load and on every load call, so damaged data was replaced quietly.
- Contacts and donations read damaged data as an empty list, so the next save (adding a contact, logging a gift, removing an actor) wrote over it.
- A full backup taken while one of them was damaged held an empty list for it, so restoring that backup would wipe it.

## Business rules
1. Missing data is not damage. Damaged text, a value that isn't a list, or storage that can't be reached is.
2. No black screen. Damaged lists show as empty and the notice says so.
3. Nothing writes over a damaged list: service saves refuse (error toast), defaults never seed over it, a full backup leaves it out, Delete Donor Data leaves damaged contacts alone.
4. Restore from Backup and Reset All Data still replace the data on purpose.
5. No key is renamed, moved or reshaped. No new key.

## Copy (approved by Jeremy 2026-12-30)
> Couldn't read the saved contacts and donations. Nothing was changed or deleted. Until it's fixed, they show as empty and changes to them won't save.

> Download a copy first, before you restore or reset anything. If you have a backup, use Restore from Backup in Settings, Data Management.

Buttons: **Download a Copy**, **Try Again**. Names only the lists that can't be read.

> Couldn't save your change because the saved contacts couldn't be read. Nothing was changed.

Actor role, actor portal and donor portal, Try Again only:
> Couldn't read some saved data, so parts of this page may be empty. Nothing was changed or deleted. Let the person who manages Banquo for your theatre know.

Small status lines added in the build (same pattern as productions):
> Downloaded a copy of the data that couldn't be read. Nothing in Banquo was changed.

> Couldn't download a copy. Nothing was changed.

> Checked again and still couldn't read it. Nothing was changed.

## Out of scope
- Screens with their own empty states for these lists (Contacts, Settings, Financial) keep them; the notice explains.
- The demo key `showsuite_donorLevels` only gets the safe read (no notice).
- While donor levels can't be read, logging a gift may clear that donor's level until levels are restored and recalculated.
