# Landing page early access form saves nothing

**Lane:** Bug (confirmed by Jeremy picking "Hook up landing page", 2026-12-23)

## Problem
`banquo-landing.html` has a "Request early access" form. Its submit only swaps in a "Saved" message. Nothing is sent or stored, so anyone who signs up there is lost. The Get started wizard (`banquo-wizard__1_.html`) already sends signups to a Formspree form.

## Fix
Send the landing page form to the same Formspree form, with the same fields the wizard sends, plus `source: landing` so entries can be told apart.

## Acceptance criteria
1. Submitting the form sends first name, last name, email and the audience details to the Formspree form.
2. Organizations send orgType, orgName, orgLocation and season. Artists send roles, artistLocation and (when they used profile setup) geoOptIn.
3. While sending, the button reads "Saving your seat…" and is disabled.
4. On success, the existing "Saved" message shows, as today.
5. On failure, the form stays filled, the button comes back, and this message appears under it (announced to screen readers):
   > Something went wrong saving your seat. Your details are still here, so please try again in a minute.

⚠️ Assumption: the Formspree form still accepts entries. Not checked without a real test submission.
