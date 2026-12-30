# QA plan (test Chrome, data saved first and restored after)

1. Test production with scene costs: 2 fixtures (one with a cost), 1 gel with a cost; Lighting card says "2 items with cost data".
2. Sound: 1 cue and 1 equipment item with costs, 1 music with none; card says "2 items with cost data".
3. Wardrobe: 1 costume in `wardrobe.costumes` with a cost, 2 in `wardrobe.items` (one $0.00, one empty); card says "2 of 3 costumes have cost data" and "1 costumes missing cost".
4. Spent figures on all three cards match the Financial page.
5. No console errors.
