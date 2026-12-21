TASK S-p3b: build shots 34-36 of the Jorōgumo board as storyboards/series/legend/jorogumo/p3b.mjs, exactly per the shot spec.
WHY: I12 the wet red sandal on her foot and the drop on his wrist (only for us), her small question, his tender answer that breaks the rule, grandma's face going white. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P3.md lines 1-11 (part header) + 74-113 (your shots, 76.65-85.55 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/folklore/stock/embrace.mjs, tools/svg2d/lib/legend-joro-props.mjs, tools/svg2d/lib/legend-joro-home.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): embrace clutch / headUp / stroke (overShoulder, 35) + drawEmbrace; JP sandal onFoot wet + drop (JP.LAST.drop, JP.footPoints); reachTo (knee, thigh wipe, bead); bodyLight multiply (36B); JH.joroHome relit.
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p3b.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p3b jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 34-36; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=3 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p3b.mp4 --stills 76.7,77.1,77.5,77.9,78.1,78.2,78.5,79.0,79.2,79.6,80.5,81.5,81.9,82.6,83.4,84.4,84.6,85.0,85.5 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p3b.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=3 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p3b.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
