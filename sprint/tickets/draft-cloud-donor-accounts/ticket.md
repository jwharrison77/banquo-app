# Donors sign in to the donor portal from any device

## Lane
Committed (Cloud saving with Supabase, step 4 of 5)

## Problem
The donor sign in screen says a code was emailed, but no email goes out and any 6 digit number gets in. Donors can't sign in from home, and the screen isn't safe as it is.

## What we're building
Part one (this branch):
1. Donors sign in with their email and an 8 digit emailed code, on any device. The old "any 6 digits" sign in is gone; staff "view as donor" keeps working on the theatre's computer.
2. A donor is matched to the theatre's donor record by email. The theatre's browser sends each donor a private copy: their details, their own gifts, their rank, receipts, upcoming shows.
3. Dashboard, Donation History, Events and Shows, My Profile (view only for now) and My Documents work for a signed in donor. A donor on more than one theatre's list picks the theatre at the top.
4. My Documents shows a receipt for each money gift, from the theatre's own receipt template, to view or download. The sample files are gone.
5. The donor's screens hide the staff sidebar, header and notifications.

Part two (merged part one in PR 56, Dec 31):
6. My Profile can be edited by a donor signed in from home. Changes go only to the theatre they're viewing; the email stays read only.
7. Pledge a Gift replaces Send Donation, with the approved wording. A pledge never counts in any total; staff see it under Pledges waiting on payment on the Financial Donations screen and Mark Received (records a donation dated today) or Remove it. The donor sees it as Pledged in Donation History.

## Decisions
- Dec 31, Jeremy: donors get login, dashboard, view and edit profile, donation history, upcoming shows for the theatres they give to, view and download documents, and Send Donation.
- Dec 31, Jeremy: Send Donation saves a pledge the theatre confirms; wording approved ("Pledge a Gift", "Online payment isn't available yet...").
- Dec 31: finding a theatre without an invite is a Backlog Candidate (public listing page theatres opt into).

## Out of scope
Real online payments, theatre discovery, email invites (step 5).

⚠️ Assumption: receipts appear only once the theatre has entered its name and tax ID in Settings, so no donor gets a receipt with blanks.
⚠️ Assumption: staff notes on a gift aren't sent to the donor, since they may be internal.

## Found while testing
- Dec 31: staff can't edit a donor's email, and nothing in the app marks a gift acknowledged (the old buttons aren't on any screen). Receipts now cover every money gift instead. Both gaps are Backlog Candidates.
