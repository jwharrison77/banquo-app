# QA plan (Jeremy's Chrome, local server on 8080, page /banquo-landing.html)

Steps 1 to 3 swap in a fake Formspree reply in the page, so nothing is sent.

1. Fake success, organization: pick Theatre Group, fill every field, submit. Expect the button to read "Saving your seat…", then "Saved". Fake receives type org, source landing, orgType troupe, orgName, orgLocation, season.
2. Fake failure: reload, fill as an artist (Performer), submit. Expect the error line under the button, the form still filled, the button usable again.
3. Fake success, artist through "Set up an artist profile": pick two roles, add a location, continue, fill name and email, submit. Expect roles listing both picks, artistLocation, geoOptIn yes.
4. Optional, only on Jeremy's yes: one real submission with a test email, then he checks the entry in his Formspree inbox.

## Results (2026-12-23, Jeremy's Chrome, localhost:8080, fake Formspree reply, nothing sent)
1. Pass. Button read "Saving your seat…" and was disabled while sending, then "Saved". Sent type org, source landing, orgType troupe, orgName, orgLocation, season.
2. Pass. Error line showed under the button (role alert), form stayed filled, button usable again. Retry with a good reply then saved and the error went away.
3. Pass. Sent roles "Actor, Stage Manager", artistLocation from profile setup, geoOptIn yes.
4. Not run (optional real submission).
