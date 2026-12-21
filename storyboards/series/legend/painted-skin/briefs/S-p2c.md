TASK p2c: build shots 24-27 of the Painted Skin board as storyboards/series/legend/painted-skin/p2c.mjs, exactly per the shot spec.
WHY: the run back, the old woman at the dead man's chest, the green wrist under her sleeve, the Taoist's roar and first blow. Every pose, camera, beat, light and contact is decided in the spec: you make no creative choice.
DESIGN: storyboards/series/legend/painted-skin/SHOT-SPEC-P2.md lines 150-212 (your shots) + storyboards/series/legend/painted-skin/SHOT-SPEC-P1.md lines 8-73 (rules for every shot: call order,
  placing people, pop limit, depth moves, faces + mouths, caption zone, light, props, checks, hard rules); storyboards/series/legend/painted-skin/SLICES.md lines 1-87
  (slices, board core kit, departures). Times: storyboards/series/legend/painted-skin/timing.json (1x). Your window: 51.75-59.70 s.
READ: those spec lines; the usage HEADERS only (first 40-80 lines; then grep -n + <= 60-line slices) of tools/svg2d/lib/legend-pskin-look.mjs,
  legend-pskin-world.mjs, legend-pskin-lane.mjs, legend-pskin-bedroom.mjs, folklore/stock/layers.mjs, folklore/stock/actions.mjs, folklore/stock/hold.mjs, folklore/stock/feet.mjs, folklore/stock/presets.mjs, folklore/stock/layers.mjs,
  folklore/stock/ACTIONS.md, folklore/light.mjs. Working example of a slice file: storyboards/series/legend/kuchisake/p1a.mjs (grep +
  slices). Libs are imported, never copied or changed. A call marked "(contract, check header)": use the header's real name; if the
  header has no way to do it, STOP and report BLOCKED with the call and numbers.
WRITE FIRST: your slice file within ~10 tool calls.
OWN: storyboards/series/legend/painted-skin/p2c.mjs only. Never a lib, the board, HANDOFF.md or NOTES.md.
COMMIT: git add <own>; git commit -m "wip p2c" -- <own>; on .git/index.lock wait 2 s, retry once; never push. Shared checkout.
CONTRACT: export const shots = [{ shot: n, draw: (t, x) => svg }] for shots 24-27; draw returns the whole frame body (set, people,
  creature, PK.grade / vignette / grain); the board adds root, PK.defs() and captions. Deterministic: no Math.random, no clock.
MACHINE: stills only: node tools/svg2d/render.mjs storyboards/series/legend/painted-skin/board.mjs /tmp/p2c.mp4 --stills <times> --dir <your scratch dir> (one render
  at a time; no full renders). If board.mjs is not there yet, a 10-line local harness that imports your slice and the board kit is fine
  (scratch dir, not committed).
DONE WHEN:
- every shot draws without errors at start / middle / end and at each time on its CHECK line;
- PSKIN_PART=2 node tools/svg2d/armcheck.mjs storyboards/series/legend/painted-skin/board.mjs --every 0.1, legcheck the same, contactcheck, and
  node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs storyboards/series/legend/painted-skin/board.mjs --every 0.1: no finding in YOUR shots, or each listed as
  "intended: <why>" where the spec says so; yawSnap (turn.mjs) 0 hits in your shots;
- one strip sheet of your shots (6-8 frames a shot, the CHECK times, long edge <= 1200) at
  /mnt/project-files/videos/folklore-legend/painted-skin/sheets/p2c.jpg (network mount: write, re-read ~10 s later); looked at ONCE
  against each CHECK line, fixed what failed.
NOTE: Shot 24 is a depth run (Departure 1). Shot 27: the strike at k 130 is over the pop limit by 5: armcheck decides; report the result.
OUT OF SCOPE: sound, captions, other shots, lib changes, new actions or moves, new art (the two small marks the spec names are the only ones).
REPORT: STATUS / FILES / CHECKS (per shot) / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 150 words.
