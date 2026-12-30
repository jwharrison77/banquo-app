Requirements current as of 2026-12-30. Reflects all decisions through 2026-12-30.

# "With cost data" counts miss items that have a cost

**Type:** Bug
**Lane:** Bug (from the Banquo backlog, item 1)
**Severity:** Low

## Summary

The budget cards on the Lighting, Sound and Wardrobe pages show how many items have a cost. On main at b1cbcc3:

- Lighting and Sound count the department's budget line items, not the scene items (fixtures, gels, cues, music, equipment) whose costs make up the spent figure. So they say "0 fixtures with cost data" while the spent figure shows money.
- Wardrobe counts only `wardrobe.items`. It skips `wardrobe.costumes`, which the spent figure includes, and skips productions with flat `production.scenes`. A costume with a number 0 cost counted as missing while a typed "0" counted as having a cost.

## Expected Behavior

Each count covers the same scene lists the spent figure reads, in both scene shapes.

## Acceptance Criteria

- [ ] Lighting counts fixtures, gels and cues that have a cost; label reads "items with cost data".
- [ ] Sound counts cues, music and equipment that have a cost.
- [ ] Wardrobe counts costumes in both `wardrobe.costumes` and `wardrobe.items`; "missing cost" is the rest.
- [ ] Productions with flat `production.scenes` are counted too.
- [ ] A cost filled in as $0 counts as having cost data; an empty cost does not.
- [ ] Spent figures are unchanged.

⚠️ Assumption: $0 counts as cost data (a cost was entered), so donated items aren't flagged as missing.

## Impact Checks
- **Notifications and communications:** No impact identified.
- **Permissions:** No impact identified.
- **Data:** Read only. No keys renamed or reshaped.
