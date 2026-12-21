TASK P3: the Jorōgumo props as ONE props lib + prop-shelf entries: THE RED SANDAL (shared, all its states), the woodcutter's
axe, the long bamboo pole; each with its in-hand proof.
stage: design
WHY: the little red sandal is the story's planted object: it floats off at 2.4 s, a pale hand takes it under (12), she holds it
up by its strap (16), one sits on the genkan step (18-19), the thread drags the other out through the door gap (22), and a WET
one is on the false girl's foot (34, 39): the sign that what came back is not his daughter. It must read RED at 70 px side-on.
The axe is the father's: run with it (4), slides off the rock into the pool (5), offered back flat on her palms (14), across
his knees (25-26), the chop (31).
DESIGN: design/DESIGN-SETS.md section 3 (props); design/DESIGN.md sections 3 ("the girl is BAREFOOT; the sandals are props;
  the wet one drawn from her foot's own points"), 5 ("the sandal a red block -> the DESIGN-SETS prop"), 7 (red sole edge,
  cream insole only). Rules: briefs/COMMON.md.
  The sandal: a small girl's zori (24 x 9 cm sole): cream insole, a RED sole edge band (reads side-on), red cloth thong
  strap (hanao) in a V; floating = tilted, half sunk, bobbing, a ring at its edge; wet = darker red, a glint line, ONE drop
  that forms at the heel and falls (drop path returned so the board can land it on his wrist, shot 34).
READ: briefs/COMMON.md; design/DESIGN-SETS.md section 3; tools/svg2d/lib/folklore/props/index.mjs (whole: the shelf entry
  shape); tools/svg2d/lib/legend-silbon-props.mjs lines 1-60 (a props lib header); tools/svg2d/lib/folklore/stock/hold.mjs
  lines 1-50 (holdProp / reachTo spec); tools/svg2d/lib/folklore/stock/README.md. More only as grep -n + <= 60-line slices
  (stock/draw.mjs or the pose log for the foot points: heel, ball, toe of each foot at any yaw).
WRITE FIRST: your first own file within ~10 tool calls.
OWN (create/change only these):
  - tools/svg2d/lib/legend-joro-props.mjs: prop(kind, x, y, k, st, t) for kinds sandal | axe | pole; SIZE; gripPoint(kind, st);
    sandal states st.state: float (t: bob, drift along a path you are given, o.rings out), strap (hangs from a held strap point,
    swings 6 f behind the hand), step (on a floor), drag (pulled by its strap toward a moving point, slides on the floor, tips
    over the sill), onFoot (from the stock foot's heel/ball/toe points + yaw: the sole under the foot, strap between toes 1-2),
    wet 0..1 (any state), drop (t since the drop formed: returns the drop's point so the board places it).
    axe: held (grip at the handle end third), palms (flat on two open palms: two contact points returned), lying (on a floor,
    on knees), sliding (off a rock edge, then sinking with a plop point), strike (from holdProp in A.strike).
    pole: 300 cm bamboo, nodes every 35 cm, held two-handed (two grip points), tip in water (the tip point returned for rings).
  - the prop-shelf lines in tools/svg2d/lib/folklore/props/index.mjs (entries joro-sandal, joro-axe, joro-pole: draw, hold(k),
    size, anchor, tags) — only append, change nothing else there.
  - tools/svg2d/lib/legend-joro-props-proof.mjs and storyboards/series/legend/jorogumo/proof/shared-sandal.mjs (every sandal
    state over its range at 12 fps, incl. onFoot on a stock child foot at yaw 0 / 35 / 90 / 180 and kneeling, and every
    state into the one that follows it in the story: float -> taken under; strap swing; step -> drag -> out the gap;
    onFoot wet + drop) and proof/axe-hold.mjs (holdProp on the stock man: carry in a run, palms on a tall woman's two
    mittens, across knees seated, strike).
CONTRACT: usage header (every kind, every st key with its default, sizes in cm, origin per kind, grip points, return values).
MACHINE: shared; keep renders small.
DONE WHEN:
- sheets props.jpg (all kinds and states at phone size; the sandal at 70 px side-on reads red), props-hands.jpg (in-hand: axe
  in run / palms / knees / strike; sandal by the strap; sandal on a foot at 4 yaws, nothing through a hand or a foot) — looked
  at once, fixed what reads wrong.
- node tools/svg2d/lib/folklore/props/sheet.mjs draws the new entries without error.
- proof/shared-sandal.mjs and proof/axe-hold.mjs: limbgate + headcheck --fps 12 (+ armcheck --every 0.1 on axe-hold) -> 0 or
  "intended: <why>".
OUT OF SCOPE: the thread (another builder; your drag state takes its end point), water rings (falls builder: you return the
  ring points), people's moves, sets, shots.
REPORT: as COMMON.md.
