TASK L-lib-root (opus-rule: lib-root): fix three shared-lib faults ONCE in the lib, so the 10 Jorogumo slices that call them are clean.
OWN: tools/svg2d/lib/folklore/stock/embrace.mjs, tools/svg2d/lib/folklore/stock/lie.mjs, tools/svg2d/lib/legend-joro-thread.mjs (+ their proofs in
  stock/proof/ and tools/svg2d/lib/legend-joro-thread-proof*.mjs). Never a slice file, the board, other stock files, or the cast libs.
READ: reports/director-items.md section LIB-ROOT; LIB-NOTES.md; the usage headers of the three libs (first 60-120 lines, then grep -n);
  stock/ACTIONS.md; the X5 notes at the end of tools/svg2d/lib/folklore/stock/README.md (embrace was rebuilt flat with fixed elbow sides).
ITEMS:
L1 embrace (shots 9-12, 32, 34-39 all use it): (a) HAND_IN_FACE: her clutch / wrap fingertips end INSIDE her own head (S09-S11 girl.R
   15.4-20.3, S32 73.5): her hand must rest on his back / neck, never inside her head outline; (b) FACE_CROSS: his R upper arm and her
   forearm pass over HER face in clutch, walk and overShoulder (facecheck hits in 9-12, 34-39): arms go round below / behind her face;
   (c) HEAD_TILT: dad neck vs head 45-55 deg (11, 34, 35, 37, 38, 39) and girl 48 / 93 deg (12, 36): keep head-neck <= 35 deg (tilt the
   neck less, turn the head instead). Prove: stock/proof/embrace.mjs sheet (all yaws used: 35 / -35 / 180 / overShoulder / walk / kneel),
   then facecheck + armcheck + headcheck on the Jorogumo board for shots 9-12, 32, 34-39 = 0 of these kinds.
L2 lieSide: the slide (~0.22 at S03 5.63) pops the top elbow 114 px in 1/12 s; make the top arm follow the slide smoothly (ARM_POP 0).
L3 thread: TH.thread pluckAt accepts an array of times (each time plucks); one number still works.
PARITY: node tools/svg2d/lib/folklore/proof/parity.mjs must stay "same" for every old video (append-only, defaults unchanged for old callers).
CHECKS: node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/p1c.mjs (and
  p3b, p3c, p1a): the embrace / lie findings above gone; JORO_PART=<n> node tools/svg2d/lib/folklore/stock/proof/facecheck.mjs
  storyboards/series/legend/jorogumo/board.mjs --every 0.1 for the embrace shots. Scratch in /tmp/l-root only.
SHEET: one before/after sheet (long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/lib-root.jpg; look ONCE.
COMMIT: git add <own>; git commit -m "lib-root jorogumo: embrace, lie, thread" -- <own>; never push; never git add -A.
REPORT: STATUS / FILES / CHECKS (before -> after counts per kind) / PARITY / NOTES / COMMITS / LEARNED, <= 150 words.
