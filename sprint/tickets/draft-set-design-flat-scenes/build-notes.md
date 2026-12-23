# Build notes

Branch: `ticket/set-design-save-on-change` (off main at acb6228). No new files, keys or script tags.

- `SetDesignView.jsx`: removed the mount effect that filled empty set data on the flat `production.scenes[]` list and saved the production.
- The three list effects (tools, supplies, rentals) now go through `saveListIfChanged`: skip when the stored text already matches, or when nothing is stored and the list is empty; otherwise save, in try/catch, with the save failed toast on error.

Checked: the file compiles with the repo's Babel preset.

Differs from the brief: nothing.

Not changed (outside this ticket): the three list initializers parse their saved value with no try/catch, so a corrupted list key would still break Set Design. Candidate for a small follow-up.
