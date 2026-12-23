# QA plan (Jeremy's Chrome, local server on 8080, page /banquo-landing.html)

Steps 1 to 3 swap in a fake Formspree reply in the page, so nothing is sent.

1. Fake success, organization: pick Theatre Group, fill every field, submit. Expect the button to read "Saving your seat…", then "Saved". Fake receives type org, source landing, orgType troupe, orgName, orgLocation, season.
2. Fake failure: reload, fill as an artist (Performer), submit. Expect the error line under the button, the form still filled, the button usable again.
3. Fake success, artist through "Set up an artist profile": pick two roles, add a location, continue, fill name and email, submit. Expect roles listing both picks, artistLocation, geoOptIn yes.
4. Optional, only on Jeremy's yes: one real submission with a test email, then he checks the entry in his Formspree inbox.
