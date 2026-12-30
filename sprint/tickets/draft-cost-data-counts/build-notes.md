# Build notes

- Branch `ticket/cost-data-counts`, off main b1cbcc3.
- `sumSceneCostsCents` now reads its lists from the shared `getSceneCostLists`; a Node harness confirmed spent figures match main for acts, flat scenes, no scenes and no production.
- Lighting label changed from "fixtures" to "items", since gels and cues count too.
- Left alone: Props and Set Design cards keep their own older counts (Set skips `set.elements`).
