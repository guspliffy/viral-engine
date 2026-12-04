# TASK T2c: morning + nest views (builder, Sonnet)
Owns ONLY: tools/svg2d/lib/legend-tokoloshe-sets-morning.mjs (TM, new) + storyboards/series/legend/tokoloshe/sets-morning-sheets.mjs (new).
Read: NOTES.md STATE, DESIGN-SETS.md sections 1a, 1b (MORNING, NEST), 1d, 2, 3, 5; ref/tokoloshe-look-5-nest.jpg (round 1, valid for the
nest) + SOL-BUILD-PROMPTS.md §5 (round 1, nest only). REUSE the props of legend-tokoloshe-sets.mjs (import, never edit it) and its view()
opts convention. Colours: LK.M only.

1. DO: view MORNING (FRAME0's framing by day, h .8; sun patch through the open SSE door, shutter shut with 2 gold plank lines, lamp low).
2. DO: the nest prop (70 x 45 u, river reeds + mud, hollow the shape of a small body 55 x 25, wet) with opts.pull 0..1 (dragged out by
   the broom) and the stone in the hollow with running water + a drop (opts.drop 0..1).
3. DO: view NEST (Sol look-5: low under her bed looking SE to the open door; lamp left; room for the girl's feet + gogo's hem).
4. DO: views FACE-M (background only: NEST's wall + door soft behind a face) and NEST-X (the stone at N 48 px/u, 336x264 px, wet glint).
5. DO: sets-morning-sheets.mjs renders out/legend-tokoloshe/sheets/sets-c.png; commit your two files ("Tokoloshe T2c: morning + nest").
   DONE WHEN: mean L >= 22 %, near-black <= 30 % per cell, no hex outside LK.M.
DON'T TOUCH: other libs. Deterministic. Report under 20 lines.
