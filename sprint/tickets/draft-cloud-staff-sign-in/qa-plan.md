# QA plan (test Chrome, local server)

1. Open `#/settings/about`: no Cloud Account item in the sidebar.
2. Open `#/settings/cloud-account`: Cloud Account shows, with the Preview label and the Supabase note. Sidebar now lists it under System.
3. With blank settings: "Cloud sign in isn't set up yet".
4. With Jeremy's project settings: type a bad email, press Send Code: error next to the field. Type his email, press Send Code: code step shows.
5. Type a wrong code: error. Type the real code: "Signed in as" his email and a toast.
6. Reload: still signed in. Sign Out: back to the email step.
7. Tab through every step: focus ring visible, nothing skipped.
8. Other settings sections and saved data unchanged; no console errors.
