TASK B0: the Painted Skin board core, board.mjs (timing, voices, talk driver, captions, the kit, TIMELINE, slice loading, black frames).
WHY: every slice builder renders its shots through this file, and every speaker's mouth is driven from it (x.talk via folklore/talk.mjs).
DESIGN: storyboards/series/legend/painted-skin/SLICES.md section "Board core" (lines 33-47).
READ: SLICES.md lines 1-47; storyboards/series/legend/kuchisake/board.mjs (90 lines: copy it, change only what SLICES.md says);
  storyboards/series/legend/painted-skin/timing.json; lines.json; tools/svg2d/lib/folklore/talk.mjs (header, first 40 lines);
  tools/svg2d/lib/captions.mjs only as grep -n + slices. Nothing else.
OWN: storyboards/series/legend/painted-skin/board.mjs (and a tiny storyboards/series/legend/painted-skin/proof/board-smoke.mjs if useful).
COMMIT: git add <own>; git commit -m "wip B0" -- <own>; on .git/index.lock wait 2 s, retry once; never push. Shared checkout.
CONTRACT: as Kuchisake: export W, H, FPS, DUR, T, LINE, TIMELINE, draw(t), probe(t) (framecheck), parts(t); the kit x = { u, t0, t1,
  shot, T, LINE, word(id, w, k), wordEnd(id, w, k), talk(id, t) = TK.talkAt(id, t), mouth(who, t) = TK.mouthOf(who, t), face(x, y, r) }
  with TK = makeTalk({ lines: LINE, vo: VO, loud: ["L06", "L11", "L14", "L17"] }) (talk.mjs; it replaces Kuchisake's own wav envelope
  for mouths; keep the envelope only if captions.mjs needs it). LK -> PK = legend-pskin-look.mjs (PK.defs()). VO = out/legend-painted-skin/vo
  if it exists, else /mnt/project-files/videos/folklore-legend/painted-skin/vo. No trims (timing.json `trim` is empty). Slices p1a, p1b,
  p1c, p1d, p2a, p2b, p2c, p2d, p3a, p3b, p3c; PARTOF(n) = n <= 15 ? 1 : n <= 31 ? 2 : 3; env PSKIN_PART=1|2|3 limits TIMELINE; a
  missing slice renders its shots black with the shot number. Captions: Kuchisake OPT, KEY and keyColor from SLICES.md, holdEnd as
  Kuchisake; BLACK = [[93.30, 93.70], [102.15, 102.95]]: in these windows the board returns a full black frame (no set, no captions),
  whatever the slice draws. Farm name legend-painted-skin.
MACHINE: yours for stills (node tools/svg2d/render.mjs <board> /tmp/x.mp4 --stills 0.5,20,50,80,93.5,102.5 --dir <scratch dir>).
DONE WHEN:
- node -e import of board.mjs works; TIMELINE has 44 shots matching timing.json (END 102.95); every LINE has words; x.talk("L07", 21.0)
  > 0 and x.talk("L07", 19.0) == 0; stills render (black shot numbers + captions) without errors; 93.5 and 102.5 are black, no caption.
- one stills sheet at /mnt/project-files/videos/folklore-legend/painted-skin/sheets/board-core.jpg (long edge <= 1200; network mount:
  write, re-read ~10 s later) showing captions in the upper band (y 200-640).
- print each line's caption span (at .. holdEnd) and flag any that runs into a black window.
OUT OF SCOPE: any shot drawing (slices), the sound mix, renders of the whole video, fixing L11's words.json (report its lag).
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 120 words.
