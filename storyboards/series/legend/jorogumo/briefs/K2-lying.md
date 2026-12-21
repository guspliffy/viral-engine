TASK K2: three new stock moves for people on the ground: `lieSide`, `futonLie`, `dragFeetFirst` (stock, reusable).
stage: design
WHY: the girl sleeps on a warm rock by the pool with one foot in the water while a thread winds round her ankle (shots 1-3,
5: her eyelids flutter with each pulse and close again; she slides 0.3 hh toward the water, then her legs are in to the
knees); three people lie on futons under quilts (22-27: eyes open/shut, the father sits up in 14 f, then sits with the axe
across his knees and his head drops asleep); the girl is dragged feet first across the tatami on her front, clawing at the
mats (30-31), and pulled back out by her arms (the same move reversed). Lying is the stock's weakest area (not approved
yet): clean hips, knees and feet on the ground, no limb through the floor, hair and hem trail.
DESIGN: design/DESIGN.md section 4 (rows 1-3, 22-27, 30-31), 3 (girl palettes, barefoot); STORY.md shots 1-5, 22-31. Rules:
  briefs/COMMON.md. Target: design/ref/key-I1.small.jpg (the girl asleep on the rock, bottom-left).
READ: briefs/COMMON.md; design/DESIGN.md section 4; tools/svg2d/lib/folklore/stock/README.md; tools/svg2d/lib/folklore/stock/
  ACTIONS.md; tools/svg2d/lib/folklore/stock/hammock.mjs lines 1-60 (hammockLie: the only lying pose so far: reuse its body
  layout ideas). More only as grep -n + <= 60-line slices (actions.mjs crawl / kneel, child.mjs, feet.mjs, the limb logs).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create only these; append-only lines in stock/README.md and stock/ACTIONS.md):
  - tools/svg2d/lib/folklore/stock/lie.mjs:
    `lieSide(A, t, o)`: on her side, knees bent, head on her arm, profile and 3/4-from-above (o.view "side" | "above"), o.dir;
    o.footIn 0..1 (one foot over the edge into water: give the foot/ankle points for the thread loops), o.slide hh over time
    (body slides along the surface, feet first toward o.toward), o.sink 0..1 (legs into the water to the knees: return the
    water-cut line hint), lids via o.lids "fakeSleep" | "slit" | "open" + o.pulse (lids slit 4 f per pulse time list), o.wake
    (sits up a little, expr shout, for shot 5's grab: one wrist up toward o.grabAt).
    `futonLie(A, t, o)`: on her/his back, head on a pillow at o.pillow (screen point), quilt over the body to the chest (draw
    the quilt here: o.quilt colour key; DESIGN-SETS 3: faded indigo / rust / pale pink), arms under or one out; o.eyes "shut" |
    "open" | "look" (toward o.lookAt), o.sitUp (start time: sits up in 14 f, quilt slides to the lap), o.wallSit (back against
    a wall, knees up, an axe across the knees via hold.mjs holdProp, o.doze start: head drops onto the axe over 1 s); for man,
    child, elder; views: from the side, 3/4 from above, from the feet (looking up the futon), from straight above.
    `dragFeetFirst(A, t, o)`: prone on her front, arms reaching forward, clawing in turn (8 f a hand: fingers catch the mat and
    slide), body pulled toward o.toward at o.speed hh/s (feet first, so the feet lead), nightshirt hem and hair trail;
    o.reverse = pulled back by the arms (hands held by o.handsTo point); returns the ankle points (the thread is tied there)
    and a clip hint for the board (legs swallowed by the dark corner).
  - proofs: tools/svg2d/lib/folklore/stock/proof/lie.mjs (one 12 fps TIMELINE: each move start to end AND into the move that
    follows it in the story: lieSide sleep -> pulses -> slide -> sink -> wake; futonLie shut -> open -> sitUp -> wallSit ->
    doze; dragFeetFirst forward -> reverse; for the girl presets girl-redskirt / girl-palenight if committed (else a stock
    child), the man, granny-kappogi).
CONTRACT: usage header at the top of lie.mjs (params, defaults, views, what each returns, draw order vs props / quilt / water).
MACHINE: shared; keep renders small.
DONE WHEN:
- sheets lie-moves.jpg (each move in 8-12 frames per view, at phone size k 40 / 80 / 150) — looked at once next to key-I1,
  fixed what reads wrong (hips, knees and feet on the surface; no limb through the ground; the face readable when lying).
- node tools/svg2d/lib/folklore/proof/parity.mjs still passes (nothing old changed).
- stock/proof/lie.mjs: limbgate, armcheck --every 0.1, legcheck --every 0.1, facecheck --every 0.1, contactcheck -> 0 or
  "intended: <why>".
OUT OF SCOPE: embrace and presets (K1, in parallel: use what is committed), the thread (another builder: give the ankle points),
  water (falls builder), the futon mattress/pillow (home builder: you get the pillow point), props, sets, shots.
REPORT: as COMMON.md + the README / ACTIONS lines.
