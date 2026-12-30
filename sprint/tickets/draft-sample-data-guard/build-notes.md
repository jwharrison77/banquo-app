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
