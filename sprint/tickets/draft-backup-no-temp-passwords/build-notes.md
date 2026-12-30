# Build notes

- Branch `ticket/backup-no-temp-passwords`, off main 26192fc.
- Node harness on the two helpers: password removed, bad JSON copied as is, same browser restore keeps it, empty browser restore leaves it out, older backup keeps its own. All pass.
- Left alone: the temporary password still shows in the toast after adding a client org and in a console log in `usersService.js`.
