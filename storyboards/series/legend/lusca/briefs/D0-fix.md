# Fix brief (the one fix pass; your message names the slice)
TASK: do every item of CLIP/fix/items-<slice>.md in CLIP/<slice>.mjs, exactly as written. The how is decided; a number that cannot work = take the nearest that does and say so. CLIP = storyboards/series/legend/lusca, LIB = tools/svg2d/lib.
READ, nothing else: your items file; your slice file; timing.json only your shots' keys (`node -e`); the HEADER of a lib only when you call something new from it. Never change a lib, the board, timing.json or another slice. A lib that fails = BLOCKED with the call and the numbers; go on with the other items.
STILL TRUE: people run through live(); its pose function may read the frame's camera (CUR). Deterministic, no Math.random. Hands never in a face, no limb that starts nowhere, both rope ends always on a knot. Captions sit at y 340-500: no face, no fist there. Do not touch what no item names.
VOICES were read again: line times come from x.word / x.talk (never type a word time).
SEE IT: `node /home/user/viral-engine/storyboards/series/legend/lusca/fix/bs.mjs <out.jpg> <cols> <cell width> <t> <t> …` draws labelled stills of the real board (keep the sheet <= 1200 px wide, t in board seconds). For a move: 8 stills 0.1 s apart. At most 5 sheets in all.
MACHINE: 4 cores for 6 of you; nothing over 280 s.
END: `node tools/svg2d/slicecheck.mjs CLIP/board.mjs --slice CLIP/<slice>.mjs` once; fix real limb findings your change caused; a finding the item means goes as `intended S.. KIND owner  why` into CLIP/.limb-warns.<slice>.txt. One last sheet (one cell per item, after) to /mnt/project-files/videos/folklore-legend/lusca/sheets/fix-<slice>.jpg.
Commit after every 2 items: `git add <own files>; git commit -m "fix <slice>" -- <own files>` (index.lock: wait 2 s, retry); never push.
REPORT <= 110 words: STATUS, items done / not done and why, limb findings left, LEARNED.
