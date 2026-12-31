TASK p2a: build shots 11-15 of the El Silbón board as storyboards/series/legend/silbon/p2a.mjs, exactly per the shot spec.
WHY: the false calm (thatch bulges), 'Quieter?', I4 the sag, I5 the sack drop and the arm, the untie; the director has decided every pose, camera and beat.
DESIGN: storyboards/series/legend/silbon/SHOT-SPEC-P2.md lines 1-81 (your shots) + SHOT-SPEC-P1.md lines 1-103 (rules for every shot) + SLICES.md lines 1-30 + timing.json (all times, cues, bone counts).
READ: those spec lines; tools/svg2d/lib/folklore/stock/ACTIONS.md (the action contract); the usage HEADERS only (first 40-120 lines; grep -n +
  <= 60-line slices) of tools/svg2d/lib/folklore/cast/silbon.mjs, tools/svg2d/lib/legend-silbon-room.mjs, tools/svg2d/lib/folklore/stock/hammock.mjs. Other libs: grep -n a signature only;
  libs are imported, never copied or changed. Board: storyboards/series/legend/silbon/board.mjs (B0; head only).
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/silbon/p2a.mjs only. Never a lib, the board, timing.json, HANDOFF.md or NOTES.md. A lib bug or a Silbón move that fails: work around it
  only where the spec allows, else BLOCKED with the exact call + numbers (Fable owns cast/silbon.mjs).
COMMIT: git add <own>; git commit -m "wip p2a" -- <own>; never push.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 11-15; draw returns the whole frame body (set, people,
  creature, props, LK.grade/vignette/grain); the board adds root, defs, captions. Deterministic: no Math.random, no clock. Mouths only from
  x.talk(id, t); he never talks (st.face only). No drawn sound marks, no lettering, no glow over a face.
MACHINE: stills only: SILBON_PART=2 node tools/svg2d/render.mjs storyboards/series/legend/silbon/board.mjs /tmp/p2a.mp4 --stills 29.0,30.5,31.5,31.8,32.6,33.3,33.6,34.5,35.6,35.8,36.0,36.8,37.6,38.0,38.7,39.5,40.0
  --dir <your scratch dir> (one render at a time; no full renders).
DONE WHEN:
- every shot draws without errors at start / middle / end and at every beat time its block names;
- SILBON_PART=2 node tools/svg2d/armcheck.mjs storyboards/series/legend/silbon/board.mjs --every 0.1, legcheck the same, and
  node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/silbon/board.mjs --every 0.1: no finding in YOUR shots, or each listed as
  "intended: <why>" where the spec says so (other slices' findings are not yours);
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/silbon/sheets/p2a.jpg
  (network mount: re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, renders of the whole video.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES (every re-measured px that moved > 10 %) / COMMITS / LEARNED, <= 150 words.
