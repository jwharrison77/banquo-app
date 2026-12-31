Requirements current as of 2026-12-31. Reflects all decisions through 2026-12-31.

# The theatre's data is copied to the cloud while staff work

**Type:** Enhancement
**Lane:** Committed (Cloud saving with Supabase, step 2 of 5)

## Summary

After signing in to a cloud account (step 1), a staff member can turn on cloud saving. Banquo then keeps a copy of the theatre's saved data in Supabase and updates it a moment after every change, so clearing a browser or switching computers no longer loses work. The privacy policy and terms are updated in the same change, since data now leaves the browser when someone chooses this.

## Acceptance Criteria

- [ ] Signed in, Cloud Account shows a Cloud Saving panel that says where the data is: only in this browser, only in the cloud, or both.
- [ ] Start Cloud Saving downloads a backup file of this browser's data, creates the theatre in the cloud, copies every data key, and confirms with a count.
- [ ] With cloud saving on, a change saved anywhere in Banquo reaches the cloud within a few seconds. The panel shows saving, saved with the time, changes waiting, or a plain error.
- [ ] Use Cloud Copy downloads a backup file of this browser's data (if any), replaces this browser's data with the cloud copy, and reloads.
- [ ] When both have data, the panel offers Use Cloud Copy and Replace Cloud Copy, each with a confirmation that names what is replaced.
- [ ] On page load with cloud saving on, changes made on another computer are brought in, and the app reloads once to show them. A key edited in this browser since its last cloud save keeps this browser's version.
- [ ] While cloud saving is on, the sidebar footer shows a pill: "Saving..." after a change, then a green "Saved to cloud" (text at least 4.5:1), or "Couldn't save to cloud" with Retry, or "Cloud saving paused" with Sign In when signed out. It's announced politely to screen readers and hidden when cloud saving is off.
- [ ] Turn Off Cloud Saving stops copying and leaves both copies as they are.
- [ ] Delete Cloud Copy asks first, then removes the theatre and all its saved data from the cloud. This browser's data stays.
- [ ] Signed out, changes wait in this browser and are sent after signing back in.
- [ ] Temporary passwords for invited users never reach the cloud.
- [ ] No existing localStorage key is renamed or reshaped, and every save behaves exactly as before, errors included.
- [ ] Privacy policy and terms say what cloud saving stores, where, who can reach it, and how to delete it.

## Assumptions
- ⚠️ Assumption: one theatre per cloud account for now. Adding other staff to the same theatre comes with email invites (step 5).
- ⚠️ Assumption: the later save wins when two computers change the same saved area. Each saved area (for example all productions) is one unit.
- ⚠️ Assumption: removing a whole saved area (Delete All Data, Delete Donor Data) isn't copied to the cloud, so a reset on one computer can't empty the cloud copy. Use Delete Cloud Copy for that.
- ⚠️ Assumption: the screen stays behind the `#/settings/cloud-account` link during the preview.

## Decisions
- 2026-12-30, Jeremy: Supabase; cloud saving is Committed; start step 2.
- 2026-12-30, Jeremy: wording of the privacy policy and terms approved.
- 2026-12-30, Jeremy: add an always visible cloud save status to the sidebar footer in step 2, styled as a green pill.

## Impact Checks
- **Notifications and communications:** None new.
- **Permissions:** Row Level Security limits each theatre's rows to its members. The owner can delete the cloud copy.
- **Data:** New keys `banquo_cloud_link`, `banquo_cloud_pending`, `banquo_cloud_synced`. Supabase tables `theatres`, `theatre_members`, `theatre_data` (setup in `supabase/step2-cloud-saving.sql`, run by Jeremy).
