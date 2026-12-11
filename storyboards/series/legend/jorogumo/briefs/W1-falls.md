TASK W1: S1 THE WATERFALL POOL (dusk + grey dawn) as one 3D plan with its named views, the Jorōgumo look table, the moving
water as ONE shared helper `falls(view, t, mood)`, and the set's bank entry `jorogumo-falls`.
stage: design
WHY: shots 1-17 (the first 31 s, where the viewers decide to stay) all happen here. Frame 0 must be a strong weird image at
once: a white waterfall over a dark wet cliff, a gold-lit cliff where her huge 8-legged shadow lands, a deep green pool,
the girl asleep on a warm flat rock with one foot in the water. The WATER ALWAYS MOVES (Jonny's rule): the falls in layered
strands that scroll, foam that rolls, spray that drifts, rings that spread, glints that slide. A still frame of water = FIX.
DESIGN: design/DESIGN-SETS.md sections 2 (S1, views list), 4 (MOODS: dusk gold, violet threat, gold returns at 10; grey dawn,
  no sun, no blossom, mist band, cold teal water); STORY.md shots 1-17 (what each view must show). Rules: briefs/COMMON.md.
TARGET (keys, 1080 x 1920; look at your frame beside the key once):
  - key-I1 (design/ref/key-I1.small.jpg) = view F-FRAME0: falls column x 560-1000 from y ~260 down to a foam band at y ~950-1060;
    the wet cliff left of the falls x 40-600, y 300-1000, gold-lit where the low sun hits (the 8-leg shadow lands there, F2
    draws it: leave that area of cliff smooth and lit); a thinner band of strands (THE GAP) in the falls' left third (her
    dim shape stands behind it); the pool y 1000-1500, deep green to black-teal; the warm flat rock shelf bottom-left x 0-700,
    y 1450-1800 with the girl (head left ~x 150 y 1560, her foot in the water ~x 560 y 1640); the old cedar stump at the left
    edge ~x 60-220, y 1150-1350; cedar trunks and ferns at the edges. NOT: her face behind the falls, a slack S thread.
  - key-I6 (key-I6.small.jpg) = view F-RISE (grey dawn): low across the pool from the bank; the woman rises mid-right
    (x 520-820, water line y ~1150); the falls behind her top centre-right; the father 3/4 from behind in the left foreground
    (feet ~x 300 y 1850, k ~120). Sky grey-rose #c9a8a6, mist band on the pool, NO sun disc, NO cherry blossom, no pink.
READ: briefs/COMMON.md; design/DESIGN-SETS.md (whole); STORY.md shots 1-17; tools/svg2d/lib/legend-kuchi-look.mjs (96 lines:
  copy its shape for the look); tools/svg2d/lib/legend-kuchi-world.mjs lines 1-70 (camera(), V(), views: import camera from
  it, do not copy); tools/svg2d/lib/folklore/sets/bank/silbon.mjs (whole: the bank entry shape) + bank/index.mjs;
  tools/svg2d/lib/legend-silbon-porch.mjs lines 1-50 (a set painter's header). Water ideas: grep -n in
  tools/svg2d/lib/legend-scotland.mjs (loch) and legend-sea.mjs, <= 60-line slices. design/ref/key-I1.small.jpg, key-I6.small.jpg,
  style-ref-lechuza-nm.small.jpg.
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create/change only these):
  - tools/svg2d/lib/legend-joro-look.mjs: makeLook table (folklore/look.mjs) with MOODS dusk / threat-violet / dawn (+ the
    night rows for act 3 are NOT yours: act 3 uses legend-kuchi-look.mjs); mood(threat, dawn 0..1); grade, vignette, grain.
  - tools/svg2d/lib/legend-joro-falls.mjs: PLAN (cm, x east, y south, h up; hh 25.5 cm; pool ~12 m across, falls ~9 m, the
    rock shelf 2.2 x 1.4 m at the water, the stump 90 cm across 60 cm high, the chopping block + log at the clearing edge, the
    path), ANCHORS (girlHead, girlFoot, ankle, rockEdge, stump, stumpHole, gap (her face behind the falls), cliffShadow
    (centre + size of the shadow area), pool centre, axePlop, sandalFloat path (from the girl's foot toward the falls, 2 s),
    riseAt (where she rises), fatherBank, poleTip, chop block, path), VIEWS F-FRAME0 F-ANKLE F-FACE F-EDGE F-LOW F-GAP
    F-STUMP F-WIDE F-RISE F-BANK (+ F-SINK if 17 needs its own; DESIGN-SETS 2 says what each shows), camera via KW.camera,
    people spots per view [[x, y, k]], anchor(view, name) -> screen {x, y, k}; the set painter pool(view, t, o) ->
    { back, mid, front, light } (cliff, falls, foam, pool, rock, stump + its torn-out state o.stumpGone 0..1 with the dark
    hole and flying roots/stones/chunks for shot 9, forest, sky) so people sit between back/mid/front; o.dawn 0..1, o.threat.
  - THE SHARED WATER HELPER in the same file: `falls(view, t, mood)` (the strands, foam, spray, mist, glints for that view) +
    `rings(list, t)` where list = [{x, y, t0, k}] (contact rings from the girl's foot, the axe plop, the stump, her rise/sink,
    the hand, the leg tip: F1/F2 give the points) + `waterLine(view, x0, x1, t)` (the wobbling line + reflection a body is
    cut at; returns { y(x), clipId, svg }) + `swell(x, y, amt, t)` (the bulge before she rises, amt from F1's bulge(t)).
  - tools/svg2d/lib/folklore/sets/bank/jorogumo.mjs (entry `jorogumo-falls`, dusk + dawn via o.dawn) and the one import
    line in bank/index.mjs; storyboards/series/legend/jorogumo/proof/shared-falls.mjs (falls() over every view, dusk and
    dawn, 2 s at 12 fps, rings + waterLine + swell + stumpGone 0 -> 1) and tools/svg2d/lib/legend-joro-falls-proof.mjs.
CONTRACT: a usage header at the top of legend-joro-falls.mjs (every export, units, origin, options with defaults, layer
  order). Never import video code you would have to change; import KW.camera read-only.
MACHINE: shared; keep renders small.
DONE WHEN:
- sheets: falls-views.jpg (one tile per view, dusk; F-RISE / F-BANK / F-WIDE also dawn), falls-motion.jpg (F-FRAME0 and
  F-GAP at t 0, .25, .5, 1, 2 s: every water layer visibly moved; rings; stumpGone 0 -> 1 in 6 frames), next to key-I1 and
  key-I6 once; fixed what reads wrong.
- a printed motion check: for each view, mean pixel difference of the water areas between t 0 and t 0.1 > 0 (nothing still).
- node tools/svg2d/lib/folklore/sets/bank/sheet.mjs --video jorogumo draws every view at t 0 and 2 without error.
- proof/shared-falls.mjs: limbgate + headcheck --fps 12 -> 0 (no people: a clean pass).
OUT OF SCOPE: people, the creature, her shadow (F2), the thread, props (the axe and sandal are the props builder's: give
  anchors), act 3 (the home), sound.
REPORT: as COMMON.md + the view table (name, camera, people spots, key anchors in px).
