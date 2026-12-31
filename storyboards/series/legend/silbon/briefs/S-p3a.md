TASK p3a: build shots 21-25 of the El Silbón board as storyboards/series/legend/silbon/p3a.mjs, exactly per the shot spec.
WHY: the idea and the plate, I7 the hand hovering over her, the plate set, 205 at her face, I8 the held bone; the director has decided every pose, camera and beat.
DESIGN: storyboards/series/legend/silbon/SHOT-SPEC-P3.md lines 1-81 (your shots) + SHOT-SPEC-P2.md lines 9-14 (the bone moves) + SHOT-SPEC-P1.md lines 1-103 (rules for every shot) + SLICES.md lines 1-30 + timing.json (all times, cues, bone counts).
READ: those spec lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; grep -n +
  <= 60-line slices) of tools/svg2d/lib/folklore/cast/silbon.mjs, tools/svg2d/lib/legend-silbon-props.mjs, tools/svg2d/lib/folklore/stock/hold.mjs. Other libs: grep -n a signature only;
  libs are imported, never copied or changed. Board: storyboards/series/legend/silbon/board.mjs (B0; head only).
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/silbon/p3a.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a Silbón move that fails: work around it
  only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/silbon.mjs).
COMMIT: git add <own>; git commit -m "wip p3a" -- <own>; never push.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 21-25; draw returns the whole frame body (set, people,
  creature, props, LK.grade/vignette/grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only from
  x.talk(id, t); he never talks (st.face only). No drawn sound marks, no lettering, no glow over a face.
MACHINE: stills only: SILBON_PART=3 node tools/svg2d/render.mjs storyboards/series/legend/silbon/board.mjs /tmp/p3a.mp4 --stills 57.3,57.7,58.2,58.8,59.3,59.6,60.3,61.0,61.7,62.2,63.0,63.5,63.8,64.3,65.0,65.65,66.2,67.0,67.6,68.8,70.0
  --dir <your scratch dir> (one render at a time; no full renders).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names;
- SILBON_PART=3 node tools/svg2d/armcheck.mjs storyboards/series/legend/silbon/board.mjs --every 0.1, legcheck the same, and
  node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/silbon/board.mjs --every 0.1: no finding in YOUR shots, or each listed as
  "intended: <why>" where the spec says so (other slices' findings are not yours);
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/silbon/sheets/p3a.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %) / COMMITS / LEARNED, <= 150 words.
