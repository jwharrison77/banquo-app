# Build notes

- Branch `ticket/sample-data-guard`, off main 9d4aa35.
- Checked in a Node harness that loads the same plain scripts as `index.html` in order, with a fake localStorage.

| Case | main | this branch |
|---|---|---|
| Empty browser | seeds | seeds (same) |
| Productions only | productions replaced | kept, nothing seeded |
| Contacts and donations, no productions | both replaced | kept, nothing seeded |
| Productions unreadable | volunteer sample data still seeded | nothing seeded |
| Volunteers saved, no opportunities | volunteers replaced | kept, nothing seeded |
| Real data, no volunteer keys | demo volunteers added | nothing seeded |
| Only calendar events or only budgets | sample shows added | nothing seeded |

- One small change in what people see: an older account that has real work but no volunteer data no longer gets demo volunteers added. Volunteer pages show their empty states instead.

## QA in Jeremy's test Chrome (Browser 2627), 2026-12-30

His data saved first (21 keys) and restored after, matching exactly. Server on his Mac, branch `ticket/sample-data-guard`.

1. Empty browser: 3 sample shows, 8 contacts, 5 volunteers and 5 opportunities loaded. Pass.
2. Productions only: the saved show stayed exactly as saved, no contacts, actors or volunteers written. Pass.
3. Contacts and donations only: both stayed, no sample shows or actors written. Pass.
4. Volunteers and shifts saved, no opportunities: volunteers and shifts stayed, nothing seeded. Pass.
5. Restore Demo Data function still loads the sample data. Pass (called the same function the Settings button uses, to skip its confirm pop-up).
6. No console errors. Pass.
