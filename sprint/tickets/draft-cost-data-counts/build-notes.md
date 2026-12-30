# Build notes

- Branch `ticket/cost-data-counts`, off main b1cbcc3.
- `sumSceneCostsCents` now reads its lists from the shared `getSceneCostLists`; a Node harness confirmed spent figures match main for acts, flat scenes, no scenes and no production.
- Lighting label changed from "fixtures" to "items", since gels and cues count too.
- Left alone: Props and Set Design cards keep their own older counts (Set skips `set.elements`).

## QA in Jeremy's test Chrome (Browser 2627), 2026-12-30

His data saved first (21 keys) and restored after, matching exactly. Server on his Mac, branch `ticket/cost-data-counts`. The department pages only open for a department role, so the role was set during the test and removed after.

1. QA production, Lighting: "2 items with cost data", spent $138.50. Pass.
2. QA production, Sound: "2 items with cost data", spent $135.00. Pass.
3. QA production, Wardrobe: "2 of 3 costumes have cost data", "1 costumes missing cost", $95.00. Pass.
4. Tootsie sample show: Lighting 28, Sound 21 (was 0 on main), Wardrobe 23 of 23. Matches a separate count of the saved scenes. Pass.
5. No console errors. Pass.
