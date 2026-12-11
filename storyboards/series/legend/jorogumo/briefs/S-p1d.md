TASK S-p1d: build shots 13-17 of the Jorōgumo board as storyboards/series/legend/jorogumo/p1d.mjs, exactly per the shot spec.
WHY: grey dawn: the pole probing, I6 she rises bone dry with his axe on her palms, "Is this yours?", I7 the sandal by its strap with the held smile (the rule and the threat), I8 the spider leg sliding under after her. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P1.md lines 1-11 (part header) + 225-296 (your shots, 23.85-36.60 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/folklore/cast/jorogumo.mjs, tools/svg2d/lib/legend-joro-falls.mjs, tools/svg2d/lib/legend-joro-props.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): J.joroRise (.bulge) / drawJoro (palms, strap, tilt, talk, held) / joroSink; JL.joroLegTip (cast/jorogumo-legs.mjs); FW.pool dawn / swell / waterLine / rings; JP pole (holdProp + 2nd grip reachTo), axe palms -> held, sandal strap wet; holdProp / reachTo.
TARGET: key-I6 = shot 14 from u 1.3 (design/ref/key-I6.small.jpg x 2.4): the woman mid-right x 520-820, water line y ~1150, the falls behind her top centre-right, the father 3/4 from behind in the left foreground (feet ~(300, 1850), k ~120); grey-rose sky, a mist band, NO sun disc, NO blossom, no pink; no leg under the water; towel knot small. Look at your frame beside the key once.
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p1d.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p1d jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 13-17; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=1 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p1d.mp4 --stills 23.9,24.15,24.65,25.2,25.4,25.6,25.8,26.1,26.6,27.5,28.3,28.5,28.9,29.3,29.7,30.1,30.4,30.7,31.2,32.4,33.5,34.0,34.4,34.7,35.0,35.2,35.4,35.7,36.5 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p1d.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=1 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p1d.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and the TARGET key and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
