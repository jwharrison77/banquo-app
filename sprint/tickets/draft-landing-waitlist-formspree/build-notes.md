# Build notes

- Added `name` attributes to the form's fields, an error line (`role="alert"`) under the submit button, and a `.form-error` style copied from the wizard's `.inline-error`.
- `submitForm` is now async: builds the payload, posts to the wizard's Formspree form, keeps the success message as it was.
- Error copy differs from the wizard's ("or email us directly") because the landing page lists no address to email.
- JS syntax checked with `node --check`. No headless browser in the cloud session, so behavior is checked in Jeremy's Chrome (see `qa-plan.md`).
