TASK B0: the El Silbón board core, board.mjs (timing, voices, the talk driver, captions, the kit, TIMELINE, slice loading, the black end).
WHY: every slice builder renders its shots through this file, and every speaker's mouth is driven from it (x.talk); he never talks.
DESIGN: storyboards/series/legend/silbon/SLICES.md section "Board core" (+ "Director decisions" once answered).
READ: SLICES.md (whole, ~65 lines); storyboards/series/legend/kuchisake/board.mjs (90 lines: copy it, change only what SLICES.md says);
  storyboards/series/legend/silbon/timing.json; lines.json; tools/svg2d/lib/folklore/talk.mjs (usage header, first 30 lines);
  tools/svg2d/lib/captions.mjs only as grep -n + slices. Nothing else.
OWN: storyboards/series/legend/silbon/board.mjs (and a tiny storyboards/series/legend/silbon/proof/board-smoke.mjs if useful).
COMMIT: git add <own>; git commit -m "wip B0" -- <own>; never push.
CONTRACT: as Kuchisake: export W, H, FPS, DUR, T, LINE, TIMELINE, draw(t), parts(t), probe(t) (framecheck + the mouth check: probe(t).talks
  = { id: x.talk(id, t) } for the on-screen lines in timing.json `onScreen`), SUBS; the kit x = { u, t0, t1, shot, T, face(x, y, r), talk(id, t),
  mouth(who, t), word(id, i), wordEnd(id, i), LINE, TIM }. Mouths: ONE makeTalk (folklore/talk.mjs) built from LINE + the vo folder, loud
  ["L05","L06","L18"], trim {}; x.talk closes at LINE[id].at + timing.voEnd[id] + 0.03. Slices p1a, p1b, p1c, p2a, p2b, p3a, p3b; a missing
  slice renders its shots black with the shot number; SILBON_PART=1|2|3 limits TIMELINE (1-10, 11-20, 21-30). Captions per SLICES.md
  (text from lines.json, KEY, keyColor, holdEnd, none at t >= 84.25); full black frame from timing.json cues.black (84.25) to END 85.10.
MACHINE: yours for stills (node tools/svg2d/render.mjs <board> /tmp/x.mp4 --stills 0.8,5.0,17.0,27.0,47.5,66.0,79.0,84.5 --dir <scratch dir>).
DONE WHEN:
- node -e import of board.mjs works; TIMELINE has 30 shots matching timing.json; every LINE has words and an envelope;
  x.talk("L02", 4.0) > 0; x.talk("L16", 67.2) === 0 (past voEnd); x.talk("L01", 1.0) is defined (narrator: no slice uses it);
- stills render (black shot numbers + captions) without errors; captions read "El Silbón" (L04) and "mija" (L13), not the words.json spellings;
- one stills sheet at /mnt/project-files/videos/folklore-legend/silbon/sheets/board-core.jpg (long edge <= 1200; network mount: re-read ~10 s
  later) showing captions in the upper band and a black frame at 84.5.
OUT OF SCOPE: any shot drawing (slices), the sound mix, renders of the whole video.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 120 words.
