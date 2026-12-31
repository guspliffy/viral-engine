TASK B0: the Jorōgumo board core, board.mjs (timing, voices, the talk driver, captions, the kit, TIMELINE, slice loading, two looks, the black end).
WHY: every slice builder renders its shots through this file, and every on-screen mouth is driven from it (x.talk); a missing slice must still
  render (black with its shot number) so the slices can be built in any order.
DESIGN: storyboards/series/legend/jorogumo/SLICES.md section "Board core" (lines 130-144) + "Director decisions" (lines 163-170).
READ: SLICES.md lines 1-28 and 130-170; storyboards/series/legend/silbon/board.mjs (93 lines: copy it, change only what SLICES.md says);
  storyboards/series/legend/jorogumo/timing.json; lines.json; tools/svg2d/lib/folklore/talk.mjs (usage header, first 30 lines);
  tools/svg2d/lib/legend-joro-look.mjs + legend-kuchi-look.mjs (exports only: grep -n "^export"); tools/svg2d/lib/captions.mjs only as
  grep -n + slices. Nothing else.
WRITE FIRST: board.mjs within ~8 tool calls.
OWN: storyboards/series/legend/jorogumo/board.mjs (and a tiny storyboards/series/legend/jorogumo/proof/board-smoke.mjs if useful).
COMMIT: git add <own>; git commit -m "wip B0 jorogumo" -- <own>; never push; never git add -A.
CONTRACT: as Silbón: export W, H, FPS, DUR, T, LINE, LINES, ORDER, TIMELINE, draw(t), parts(t), probe(t) (framecheck + the mouth check:
  probe(t).talks = { id: x.talk(id, t) } for timing.json `onScreen`), SUBS; the kit x = { u, t0, t1, shot, T, face(x, y, r), talk(id, t),
  mouth(who, t), word(id, i), wordEnd(id, i), LINE, TIM, cut } (cut = the shot's timing.json `cuts` array or []).
  - Looks: shots 1-17 add JLK.defs() (legend-joro-look.mjs), shots 18-39 KLK.defs() (legend-kuchi-look.mjs): one defs per frame by shot number.
  - Mouths: ONE makeTalk({ lines: LINE, vo: VO, loud: ["L17"], trim: TIM.trim }) (L12 trim 0.40); x.talk closes at LINE[id].at + voEnd + 0.03.
  - LINE from lines.json text (captions read "Jorōgumo", never the words.json "Jo -Rou -Gumo"), word times from words.json shifted by trim.
  - SLICES = ["p1a","p1b","p1c","p1d","p2a","p2b","p2c","p3a","p3b","p3c"]; PARTOF(n) = n <= 17 ? 1 : n <= 29 ? 2 : 3; env JORO_PART=1|2|3.
    A missing slice renders its shots black (#08060c) with the shot number.
  - Captions: Silbón OPT (band y 200-640, y 420, reveal), KEY and keyColor from SLICES.md; holdEnd as Silbón; none at t >= 92.75.
  - From timing.json cues.black (92.75) a full black frame (no set, no captions) to END 93.45.
MACHINE: yours for stills (node tools/svg2d/render.mjs <board> /tmp/b0.mp4 --stills 0.8,4.0,13.0,20.8,29.0,32.0,43.5,52.0,62.5,74.0,80.0,83.0,88.0,93.0
  --dir <scratch dir>).
DONE WHEN:
- node -e import of board.mjs works; TIMELINE has 39 shots matching timing.json; every LINE has words and an envelope; DUR 93.45;
  x.talk("L06", 28.90) > 0; x.talk("L11", 43.25) === 0 (past its voEnd: she is cut off); x.word("L12", 0) within 43.17-43.25 (trimmed);
  x.talk("L01", 1.0) is defined (narrator: no slice uses it); probe(29.0).talks has L06;
- stills render (black shot numbers + captions) without errors; L02's caption reads "Jorōgumo"; no caption at 93.0 and the frame is black;
- one stills sheet at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/board-core.jpg (long edge <= 1200; network mount: re-read
  ~10 s later) showing captions in the upper band and the black end frame.
OUT OF SCOPE: any shot drawing (slices), the sound mix, renders of the whole video.
REPORT: STATUS / FILES / CHECKS / ASSUMPTIONS / NOTES / COMMITS / LEARNED, at most 120 words.
