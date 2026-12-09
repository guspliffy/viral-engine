# TASK T2b: gogo's bed views + window + yard (builder, Sonnet)
Owns ONLY: tools/svg2d/lib/legend-tokoloshe-sets-gogo.mjs (TG, new) + storyboards/series/legend/tokoloshe/sets-gogo-sheets.mjs (new).
Read: NOTES.md STATE, DESIGN-SETS.md sections 1a-1c, 2, 3, 5; ref/tokoloshe-look-3-hero-r2.jpg (HERO), ref/tokoloshe-look-4-gogo-bed-r2.jpg
(GOGO: the bed is LEVEL), SOL-BUILD-PROMPTS-R2.md §3 + §4. REUSE the props of tools/svg2d/lib/legend-tokoloshe-sets.mjs (import, never
copy or edit it) and its view() opts convention. Colours: LK.M only (legend-tokoloshe-look.mjs).

1. DO: views GAP and HERO per section 3 (HERO = Sol look-3: lamp cropped at the LEFT edge, window centre, gogo's bed head right, puddle;
   leave room for a creature 1056 px tall = 55 % of the frame).
2. DO: view GOGO (Sol look-4 side view; bed level on full bricks, tips 3° / 6° only with bricksOut 1 / 2, corner on the floor at 25)
   and GOGO-LOW (floor level, mattress edge high, room at the top for the girl + gogo leaning over).
3. DO: view GOGO-X (closes 23, 25, 26) and WINDOW (shutter shut / open with brick wedge / slammed).
4. DO: view YARD (section 1c: moonlit yard, river reeds, the lit window the one warm square, no splash) with the stone arc path as data
   (export TG.stoneArc(t) -> {x, y, r}).
5. DO: sets-gogo-sheets.mjs renders out/legend-tokoloshe/sheets/sets-b.png (each view in its shots' states, labelled); commit your two
   files ("Tokoloshe T2b: gogo views, window, yard"). DONE WHEN: mean L >= 22 %, near-black <= 30 % per cell, no hex outside LK.M.
DON'T TOUCH: legend-tokoloshe-sets.mjs, the look module, people, creature. Deterministic. Report under 20 lines.
