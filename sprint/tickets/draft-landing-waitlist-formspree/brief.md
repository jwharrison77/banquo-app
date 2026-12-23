# Implementation Brief: Landing page early access form saves nothing

## Lane
Bug

## Business Rules
1. Same Formspree endpoint and payload shape as `submitForm` in `banquo-wizard__1_.html`, plus `source: 'landing'`.
2. No layout or copy changes besides the error message in `ticket.md`.
3. No localStorage keys added or changed.

## Files Likely Affected
- `banquo-landing.html` (form `name` attributes, `submitForm`, one `.form-error` style)

## Do Not Change
- The wizard, the access gate, any app screen, file names in the repo root.

## Open Decisions
None.

**STATUS:** READY FOR BUILD
