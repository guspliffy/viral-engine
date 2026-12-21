TASK S-p2b: build shots 22-25 of the Jorōgumo board as storyboards/series/legend/jorogumo/p2b.mjs, exactly per the shot spec.
WHY: night 2, moonlight: I9 the thread creeps in under the door and drags the other sandal out; her voice offering to let the girl sleep; grandma's "You can tell me."; he chooses silence, guarding the wall with the axe. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P2.md lines 1-11 (part header) + 69-123 (your shots, 47.50-59.70 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/legend-joro-home.mjs, tools/svg2d/lib/folklore/stock/lie.mjs, tools/svg2d/lib/legend-joro-thread.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): JH.joroHome (moon, glow, futons, quilts) + KH.gapSliver; KW.VIEWS["H-GAP"]; TH.thread creep -> hook -> drag + the CEILING THREAD; JP sandal drag, axe lying / on knees; futonLie (look, sitUp, wallSit) + drawFuton.
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p2b.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p2b jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 22-25; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=2 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p2b.mp4 --stills 47.6,48.3,48.9,49.3,49.7,50.3,50.7,50.8,51.8,52.5,53.5,54.1,54.6,54.9,55.6,57.0,58.0,58.2,58.7,59.6 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p2b.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=2 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p2b.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
