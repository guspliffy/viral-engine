TASK p3a: build shots 25-27 of the Kuchisake-onna board as storyboards/series/legend/kuchisake/p3a.mjs, exactly per the shot spec.
WHY: each shot is a picture worth watching on a phone with danger in it; the director has decided every pose, camera and beat.
DESIGN: storyboards/series/legend/kuchisake/SHOT-SPEC-P3.md lines 20-75 (your shots) + SHOT-SPEC-P1.md lines 8-78 (rules for
  every shot: frame call order, placing people by anchors, mouths from x.talk, caption-safe zone, hard rules). SLICES.md section "Director answers" item 4 overrides shots 25/26 (door opens, grandma in the doorway, the girl runs in; o.slam).
READ: those spec lines; storyboards/series/legend/kuchisake/FINDINGS.md; SLICES.md lines 1-25; the usage HEADERS only (first
  40-80 lines; grep -n + <= 60-line slices) of tools/svg2d/lib/legend-kuchi-creature.mjs, tools/svg2d/lib/legend-kuchi-look.mjs, tools/svg2d/lib/legend-kuchi-world.mjs, tools/svg2d/lib/legend-kuchi-box.mjs, tools/svg2d/lib/legend-kuchi-home.mjs, tools/svg2d/lib/legend-kuchi-props.mjs, tools/svg2d/lib/folklore/stock/presets.mjs (head), layers.mjs (head),
  folklore/stock/README.md, folklore/stock/ACTIONS.md. Working example of a slice file: storyboards/series/legend/kishi/p1a.mjs
  (grep + slices). Libs (KB.lane (25), KH home (26-27), KP props) are imported, never copied or changed. The board core: storyboards/series/legend/kuchisake/board.mjs (head).
WRITE FIRST: your own slice file within ~10 tool calls.
OWN: storyboards/series/legend/kuchisake/p3a.mjs only. Never a lib, the board, HANDOFF.md or NOTES.md. A lib bug: work around it
  in your slice if the spec allows, else report it BLOCKED with the exact call + numbers.
COMMIT: git add <own>; git commit -m "wip p3a" -- <own>; never push.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 25-27 (Kishi contract; draw returns the whole frame
  body: set, people, creature, LK.grade/vignette/grain; the board adds root, defs, captions). Deterministic: no Math.random, no clock.
MACHINE: stills only: node tools/svg2d/render.mjs storyboards/series/legend/kuchisake/board.mjs /tmp/p3a.mp4 --stills <times> --dir <your scratch dir>
  (one render at a time; no full renders).
DONE WHEN:
- every shot draws without errors at start / middle / end and at each beat time the spec names;
- KUCHI_PART=3 node tools/svg2d/armcheck.mjs storyboards/series/legend/kuchisake/board.mjs --every 0.1 and legcheck the same and
  node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/kuchisake/board.mjs --every 0.1: no finding in YOUR
  shots, or each one listed as "intended: <why>" when the spec says it is (other slices' findings are not yours);
- one strip sheet of your shots (6-8 frames a shot, long edge <= 1200) at /mnt/project-files/videos/folklore-legend/kuchisake/sheets/p3a.jpg
  (network mount: write, re-read ~10 s later); you looked at it ONCE against each shot's CHECK line and fixed what failed.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves.
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
