TASK S-p3a: build shots 30-33 of the Jorōgumo board as storyboards/series/legend/jorogumo/p3a.mjs, exactly per the shot spec.
WHY: I11 the drag to the black corner, the chop and the rescue, the lamp relit, grandma begging him to tell. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P3.md lines 1-11 (part header) + 15-73 (your shots, 66.75-76.65 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/folklore/stock/lie.mjs, tools/svg2d/lib/legend-joro-thread.mjs, tools/svg2d/lib/folklore/stock/embrace.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): dragFeetFirst (+ reverse) + drawDrag; JH.joroHome (corner wedge S.corner, cord, cordLen, pendant); TH.thread taut / snap; A.run, A.strike + holdProp (axe, turn), A.kneel + reachTo; JP sandal onFoot wet; embrace kneel -> clutch + drawEmbrace; KLK tearful talk.
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p3a.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p3a jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 30-33; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=3 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p3a.mp4 --stills 66.8,67.6,68.5,69.1,69.2,69.5,69.7,70.0,70.25,70.4,70.7,71.0,71.6,71.8,71.95,72.3,73.5,73.7,74.5,75.6,76.5 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p3a.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=3 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p3a.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
