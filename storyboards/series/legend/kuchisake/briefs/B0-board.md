TASK B0: the Kuchisake board core, board.mjs (timing, voices, captions, the kit, TIMELINE, slice loading).
WHY: every slice builder renders its shots through this file, and the mouths of every speaker are driven from it (x.talk).
DESIGN: storyboards/series/legend/kuchisake/SLICES.md section "Board core" (and "Director answers").
READ: SLICES.md (whole, ~110 lines); storyboards/series/legend/kishi/board.mjs (88 lines: copy it, change only what SLICES.md
  says); timing.json; lines.json; storyboards/series/legend/kishi/timing.json (format only, head); tools/svg2d/lib/captions.mjs
  only as grep -n + slices. Nothing else.
OWN: storyboards/series/legend/kuchisake/board.mjs (and a tiny storyboards/series/legend/kuchisake/proof/board-smoke.mjs if useful).
COMMIT: git add <own>; git commit -m "wip B0" -- <own>; never push.
CONTRACT: as Kishi: export W, H, FPS, DUR, T, LINE, TIMELINE, draw(t), probe(t) (framecheck), the kit x = { u, t0, t1, shot, T,
  face(x, y, r), talk(id, t), word(id, w, k), wordEnd(id, w, k), LINE }; slices p1a..p3c from SLICES.md, a missing slice renders
  its shots black with the shot number; KUCHI_PART=1|2|3 limits TIMELINE; timing.json trim for L05 / L23 applied to the envelope
  and the word times; captions per SLICES.md (KEY words, keyColor, holdEnd, none at t >= 87.45); black frame from 87.45 to END.
  Caption text for L03 = "They call her Kuchisake-onna." (the say map is for the voice only).
MACHINE: yours for stills (node tools/svg2d/render.mjs <board> /tmp/x.mp4 --stills 0.5,20,40,60,80 --dir <scratch dir>).
DONE WHEN:
- node -e import of board.mjs works; TIMELINE has 34 shots matching timing.json; every LINE has words and an envelope;
  x.talk("L07", 21.2) > 0; stills render (black shot numbers + captions) without errors.
- one stills sheet at /mnt/project-files/videos/folklore-legend/kuchisake/sheets/board-core.jpg (long edge <= 1200; network mount:
  write, re-read ~10 s later) showing captions in the upper band.
OUT OF SCOPE: any shot drawing (slices), the sound mix, renders of the whole video.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 120 words.
