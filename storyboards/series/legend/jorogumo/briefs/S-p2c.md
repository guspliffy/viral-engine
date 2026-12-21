TASK S-p2c: build shots 26-29 of the Jorōgumo board as storyboards/series/legend/jorogumo/p2c.mjs, exactly per the shot spec.
WHY: night 3: the father asleep on the axe, the girl's eyes open, "there's a lady on the ceiling", I10 the true form unfolding on the TWANG, the lamp out into black. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P2.md lines 1-11 (part header) + 124-172 (your shots, 59.70-66.75 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/legend-joro-home.mjs, tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs, tools/svg2d/lib/folklore/stock/lie.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): JH.joroHome (lamp low, boards, H-UP, ceilingFace) + KH.pendantFade; JL.joroCeiling (twangAt, cordX); futonLie (doze, eyes open / up) + drawFuton; TH.thread (the ceiling thread).
TARGET: key-I10 = shot 28 from u 0.55 (design/ref/key-I10.small.jpg x 2.4): ceiling planks fill the frame; the abdomen top centre (~540, 205, ~360 wide); her upside-down face ~(540, 575) with black eyes; hair 8 locks toward the frame bottom to ~y 1080; legs reach both frame edges; the bulb low centre (y 1300-1450) with its cord >= 1.2 hh from her face on screen (never across it); the girl's eyes + fringe at the bottom edge. Look at your frame beside the key once.
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p2c.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p2c jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 26-29; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=2 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p2c.mp4 --stills 59.8,60.6,61.2,61.4,61.6,62.5,63.5,64.0,64.12,64.2,64.3,64.45,64.7,65.5,66.0,66.15,66.3,66.45,66.7 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p2c.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=2 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p2c.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and the TARGET key and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
