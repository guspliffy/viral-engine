TASK B0: the Jersey Devil board core, board.mjs (timing, voices, the talk driver, captions, the kit, TIMELINE, slice loading, the mirror, the black end).
WHY: every slice builder renders its shots through this file, and every speaker's mouth is driven from it (x.talk); he never talks.
DESIGN: storyboards/series/legend/jersey-devil/SLICES.md section "Board core" (all of it; director decisions D1-D7 accepted as their defaults).
READ: SLICES.md (Board core section); storyboards/series/legend/silbon/board.mjs (copy it, change only what SLICES.md says);
  storyboards/series/legend/jersey-devil/timing.json; lines.json; tools/svg2d/lib/folklore/talk.mjs (usage header, first 30 lines);
  tools/svg2d/lib/folklore/sets/bank/rawhead.mjs (first 30 lines, for the look); tools/svg2d/lib/captions.mjs only as grep -n + slices.
OWN: storyboards/series/legend/jersey-devil/board.mjs (+ proof/board-smoke.mjs if useful).
COMMIT: git add <own>; git commit -m "wip B0" -- <own>; never push (shared checkout).
CONTRACT: as Silbón's: export W, H, FPS, DUR (82.30, whole frames), T, LINE, TIMELINE, draw(t), parts(t), probe(t), SUBS; the kit x per SLICES.md.
  Slices p1a p1b p1c p1d p2a p2b p2c p3a p3b p3c; a missing slice renders its shots black with the (unmirrored) shot number.
MACHINE: yours for stills (node tools/svg2d/render.mjs <board> /tmp/x.mp4 --stills 0.8,5.0,17.0,30.0,47.5,66.0,79.0,81.9 --dir <own scratch dir>).
DONE WHEN:
- node -e import of board.mjs works; TIMELINE has 29 shots matching timing.json; every LINE has words and an envelope; x.talk("L02", <inside L02>) > 0;
  x.talk past voEnd === 0; L08/L16 beats use TIM.voiced;
- stills render (black shot numbers + captions) without errors; captions use lines.json text, upper band, unmirrored; a black frame at 81.9;
- one stills sheet /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/board-core.jpg (long edge <= 1200; network mount: re-read ~10 s later).
REPORT: STATUS / FILES / CHECKS / NOTES / COMMITS / LEARNED, <= 120 words.
