TASK S-p3c: build shots 37-39 of the Jorōgumo board as storyboards/series/legend/jorogumo/p3c.mjs, exactly per the shot spec.
WHY: the reveal: black eyes over his shoulder, I13 "Clever... clever." in the woman's voice, I14 her face turned up to us and the 8-leg shadow round his as the lamp swings out. The last frame. The director has decided every pose, camera, beat and light: you execute, you never choose.
DESIGN: storyboards/series/legend/jorogumo/SHOT-SPEC-P3.md lines 1-11 (part header) + 114-153 (your shots, 85.55-93.45 s at 1x) + SLICES.md lines 29-129 (rules for every shot) +
  SLICES.md lines 1-28 (slice table) + lines 154-170 (left-overs, decisions) + timing.json (every time, cue, cut) +
  SHOT-SPEC-P3.md lines 154-177 (Departures: the ones naming your shots).
READ: those lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; then grep -n +
  <= 60-line slices) of tools/svg2d/lib/folklore/cast/jorogumo.mjs, tools/svg2d/lib/folklore/cast/jorogumo-legs.mjs, tools/svg2d/lib/folklore/stock/embrace.mjs. Other libs: grep -n a signature only; libs are imported, never copied or changed.
  Board: storyboards/series/legend/jorogumo/board.mjs (head only).
SHARED (call these, never build a copy; a missing export = BLOCKED with the call): J.falseGirl (eyes, smile, faceUp, talk); JL.joroShadow tatami (girl body, lamp, clip, open); embrace overShoulder / 180 + drawEmbrace; JH.joroHome (swing, S.at.swingBulb, pendant out) + KH.pendantFade; JP sandal onFoot wet; reachTo (bead(t)).
TARGET: key-I13 = shot 38 from u 0.5, MIRRORED (Departure 11; design/ref/key-I13.small.jpg x 2.4, then flipped): V38 calc: her face (639, 949) k 196 over his shoulder, the father's back 3/4 at the right, grandma kneeling left-behind at GK, face (265, 1071), her L hand on the bead (273, 953), the bulb (268, 741), the black corner behind her (254, 1178), the wet sandal on the girl's foot ~(511, 1398); eyes LEVEL in her own outline (not the key's slant), sandal ON her foot, her own small shadow (legs only in 39). Look at your frame beside the key once.
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/jorogumo/p3c.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a creature
  move that fails: work around it only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/jorogumo*.mjs).
COMMIT: git add <own>; git commit -m "wip p3c jorogumo" -- <own>; never push; never git add -A.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 37-39; draw returns the whole frame body (set, people,
  creature, props, thread, grade / vignette / grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only
  from x.talk(id, t); faces reported with x.face(cx, cy, r). No lettering, no drawn sound marks, no glow over a face, no gore.
MACHINE: stills only, one render at a time: JORO_PART=3 node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs
  /tmp/p3c.mp4 --stills 85.6,86.0,87.0,87.2,87.4,87.6,88.0,88.6,89.3,89.5,89.8,90.1,90.5,91.0,91.2,91.5,92.0,92.5,92.7,92.8 --dir <your scratch dir>.
CHECKS: after EACH shot: `node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p3c.mjs`
  (fix what it lists or write it as "intended: <why>" where the spec allows); at the end JORO_PART=3 node
  tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/jorogumo/board.mjs --every 0.1 (your shots: 0 findings).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names; every CHECK line of your shots holds;
- slicecheck clean for your slice; facecheck 0 on your shots;
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/p3c.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and the TARGET key and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %, every header name that differed from
  the spec) / COMMITS / LEARNED, <= 150 words.
