TASK S-p1b: build shots 5-8 of the Jorōgumo board as storyboards/series/legend/jorogumo/p1b.mjs, exactly per the shot spec.
WHY: I3 the grab at the rock edge (her legs in the water, his axe lost), the thread pulling back, I4 her face through the gap in the falls, the slack and the stump winding. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P1.md lines 1-11 (part header) + 92-166 (your shots, 7.65-15.35 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/legend-joro-falls.mjs, tools/svg2d/lib/folklore/cast/jorogumo.mjs, tools/svg2d/lib/legend-joro-thread.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): FW.pool / anchor / rings / waterLine (falls); J.drawJoro + J.joroSpin pull/pause (face sweet, dim 0 in 7); TH.thread taut/tighten/loops/slack + TH.ankleOf + TH.stumpLoops; lieSide (sink, wake, grabAt) + drawLie; A.kneel (fast, Departure 1) + reachTo; JP axe sliding.
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p1b.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p1b jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 5-8; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=1 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p1b.mp4 --stills 7.7,7.95,8.3,8.75,9.4,9.6,10.05,10.5,10.9,11.5,12.3,12.4,12.7,13.1,13.6,14.3,14.5,15.0,15.3 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p1b.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=1 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p1b.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
