TASK B5: the five new moves for the boat and the shallows, each proven as a stock action.
stage: design
WHY: rowing, sitting stiff and pulling an arm carry 15 shots; a hand that slides off an oar or an arm ruins them.
READ whole: CLIP/briefs/COMMON.md, CLIP/design/DESIGN.md section 4 (move table); LIB/folklore/stock/ACTIONS.md; image CLIP/design/ref/key-I1.jpg (boy leaning over), key-I8.jpg (pulling). By slices: stock/actions.mjs (sit, reach, crawl, lapHold), stock/hold.mjs (reachTo, holdBoth), stock/lie.mjs (dragFeetFirst: base for clawSand), stock/life.mjs header.
OWN: LIB/folklore/stock/boat-moves.mjs (NEW: all five; import from actions.mjs / hold.mjs / lie.mjs, change those files only for a real bug and say so), LIB/folklore/stock/proof/boat-moves.mjs. B4 owns child / man / presets / layers: use existing presets as stand-ins (child round + tunic, man-woodcutter) until `boy-fisher` / `papa-fisher` exist.
BUILD (each: state(t) in play()'s shape { pose, yaw, x } + contact targets as screen points or functions of t, so live() can wrap it):
1. `leanOver(A, t, { edge: [x, y], hand: (t) => [x, y], yaw })` child: chest on an edge, chin on the folded far arm, the near arm hanging down to `hand` (trailing, then snatched back in 5 f); 3/4 and profile, both sides.
2. `rowSeat(A, t, { grips: (t) => [[x, y], [x, y]], seat: [x, y], T: 40 / 30, effort 0..1 })` man seated, both hands locked to the grips, trunk swings 24 deg from the hips, head stays up; front 3/4 (yaw 25-40) and profile; into `stop` (lets go, hands to knees), `idle`.
3. `stiffSit(A, t, { seat, shake 0..1 })` child and man, held breath (no idle sway: say which live() options to use), eyes only: `look` as a function of t.
4. `clawSand(A, t, { x, y, reach })` child and man, prone in profile, arms ahead in turn, legs trailing in water, sliding back `slip` cm then holding; 2-3 s.
5. `pullArm(A, t, { grab: (t) => [x, y], lean 0..1 })` child standing, BOTH hands on a man's forearm, leaning back, feet braced and slipping 10 cm; and the man's half `giveArm(A, t, { hand: (t) => [x, y] })` + his `kneelTo` (from standing to one knee facing the child, 1.4 s) with one arm held by the child all the way.
Also: write down which stock moves do the rest (sit talk, hold a line tight, hack with a knife = strike seated, wade = walk cut at the shin, stand up in water, hug hands) with the exact call, tested once each at k 120-170.
DONE WHEN: sheets movesA.jpg + movesB.jpg (8 frames per move, stand-in edge / oar / forearm drawn, contact points marked), the TIMELINE board stock/proof/boat-moves.mjs through limbgate, armcheck and legcheck --every 0.1, facecheck: 0 or "intended: <why>"; each move starts and ends in a pose the next one can take. A usage header.
REPORT adds the ACTIONS.md lines.
