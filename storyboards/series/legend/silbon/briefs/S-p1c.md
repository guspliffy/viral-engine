TASK p1c: build shots 8-10 of the El Silbón board as storyboards/series/legend/silbon/p1c.mjs, exactly per the shot spec.
WHY: the loud whistle and the far figure, the ají hung, the rule said with its victim; the director has decided every pose, camera and beat.
DESIGN: storyboards/series/legend/silbon/SHOT-SPEC-P1.md lines 231-268 (your shots) + SHOT-SPEC-P1.md lines 1-103 (rules for every shot) + SLICES.md lines 1-30 + timing.json (all times, cues, bone counts).
READ: those spec lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; grep -n +
  <= 60-line slices) of tools/svg2d/lib/legend-silbon-room.mjs, tools/svg2d/lib/folklore/stock/hammock.mjs, tools/svg2d/lib/folklore/stock/hold.mjs. Other libs: grep -n a signature only;
  libs are imported, never copied or changed. Board: storyboards/series/legend/silbon/board.mjs (B0; head only).
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/silbon/p1c.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a Silbón move that fails: work around it
  only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/silbon.mjs).
COMMIT: git add <own>; git commit -m "wip p1c" -- <own>; never push.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 8-10; draw returns the whole frame body (set, people,
  creature, props, LK.grade/vignette/grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only from
  x.talk(id, t); he never talks (st.face only). No drawn sound marks, no lettering, no glow over a face.
MACHINE: stills only: SILBON_PART=1 node tools/svg2d/render.mjs storyboards/series/legend/silbon/board.mjs /tmp/p1c.mp4 --stills 15.2,16.0,16.8,17.6,18.2,19.0,19.5,20.2,21.0,21.6,23.0,24.0,25.0,27.0,28.7
  --dir <your scratch dir> (one render at a time; no full renders).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names;
- SILBON_PART=1 node tools/svg2d/armcheck.mjs storyboards/series/legend/silbon/board.mjs --every 0.1, legcheck the same, and
  node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/silbon/board.mjs --every 0.1: no finding in YOUR shots, or each listed as
  "intended: <why>" where the spec says so (other slices' findings are not yours);
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/silbon/sheets/p1c.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %) / COMMITS / LEARNED, <= 150 words.
