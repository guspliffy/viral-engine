TASK S-p2a: build shots 18-21 of the Jorōgumo board as storyboards/series/legend/jorogumo/p2a.mjs, exactly per the shot spec.
WHY: night 1 at the dinner table: the thread tip listening at the door gap, grandma's question about the sandal, the girl nearly telling and her father cutting her off, the thread lowering by the lamp and three faces looking up at nothing. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P2.md lines 1-11 (part header) + 15-68 (your shots, 36.60-47.50 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/legend-joro-home.mjs, tools/svg2d/lib/legend-joro-thread.mjs, tools/svg2d/lib/legend-joro-props.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): JH.joroHome (table, pendant) / anchors / VIEWS; KW.camera + KW.VIEWS["H-WIDE"]; TH.thread creep / taut (the lowering thread CT_N); JP sandal step; A.kneel held; reachTo (teapot, her arm).
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p2a.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p2a jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 18-21; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=2 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p2a.mp4 --stills 36.7,37.5,38.2,39.3,39.5,40.0,40.5,40.7,41.2,41.5,42.3,43.0,43.3,44.2,44.6,45.6,46.4,46.6,46.9,47.4 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p2a.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=2 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p2a.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
