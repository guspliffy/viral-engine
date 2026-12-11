TASK S-p1a: build shots 1-4 of the Jorōgumo board as storyboards/series/legend/jorogumo/p1a.mjs, exactly per the shot spec.
WHY: frame 0 = I1 (the sleeping girl, the thread from the falls winding round her ankle, the 8-leg shadow on the gold cliff), I2 the loops + the sandal floating off, the spell on her face, the father running with the axe. This slice proves frame 0, the shadow, the thread, the falls and the caption check before the other nine are briefed. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P1.md lines 1-11 (part header) + 15-91 (your shots, 0.00-7.65 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/legend-joro-falls.mjs, tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs, tools/svg2d/lib/legend-joro-thread.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): FW.pool / FW.anchor / FW.rings / FW.sandalAt (legend-joro-falls.mjs); J.drawJoro + J.joroSpin (cast/jorogumo.mjs, dim 1); JL.joroProfileBody + JL.joroShadow (cast/jorogumo-legs.mjs); TH.thread taut/loops + TH.ankleOf (legend-joro-thread.mjs); lieSide + drawLie (stock/lie.mjs); JP.prop sandal step/float, axe (legend-joro-props.mjs); carry (stock/hold.mjs); A.run.
TARGET: key-I1 = shot 1 at u 0 (design/ref/key-I1.small.jpg, 450 x 800: x 2.4): falls x 560-1000 from y ~260 to the foam y 950-1060; the gap in the falls' left third; the gold-lit cliff x 40-600, y 300-1000 with the 8-leg shadow; pool y 1000-1500; rock x 0-700, y 1450-1800; girl head ~(150, 1560), wet foot ~(560, 1640); stump x 60-220, y 1150-1350. Fix its deviations (no face behind the falls, the thread taut). Look at your f0 beside the key once.
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p1a.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p1a jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 1-4; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=1 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p1a.mp4 --stills 0.0,0.15,0.32,1.0,1.8,2.5,2.6,2.75,3.4,4.2,5.05,5.2,5.85,6.4,7.0,7.6 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p1a.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=1 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p1a.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and the TARGET key and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
