TASK F-<slice> (the ONE fix pass, fresh builder): fix every item in your items file, once, then prove each in motion.
WHY: the draft went through one check pass (PRECHECK.md, triaged), the director's items (DIRECTOR-FIX.md) and one Sol round
(sol/r1/sol-answer.md). There is no second check round: what you leave open stays in the video. Jonny's rules: faces clean and
alive, limbs never glitched, key images big and readable on a phone, nothing over a face.
YOUR ITEMS: fix/items-<slice>.md (Sol items first, BLOCKING on top, then check items by shot) + the director items for your
  slice in DIRECTOR-FIX.md. Do them in that order. A check item that is meant (a designed fast move, a framing cut): do not
  "fix" it, write it in your report as "INTENDED <shot> <KIND> <owner>: <why>"; the director writes board.limb-warns.txt.
READ: your items; your slice file; SLICES.md "Director answers" + the lessons lines; SHOT-SPEC-P<n>.md for your shots only;
  the lib headers your items name (grep -n + <= 60-line slices). The draft strips of your shots: sol/r1/shot-SNN*.jpg.
OWN: only your slice file. Never a lib, never board.mjs, never board.limb-warns.txt (if an item needs a lib change, write
  BLOCKED with the call and numbers, and stage around it).
PROVE: node tools/svg2d/solcheck.mjs storyboards/series/legend/jersey-devil/sol/r1/sol-answer.md --board
  storyboards/series/legend/jersey-devil/board.mjs <scratch dir> --before out/legend-jersey-devil/draft/board-nosubs.mp4
  --only <your Sol item numbers>; look at proof.jpg once. Then ONE slicecheck for your shots (in the background, ~5 min):
  node tools/svg2d/slicecheck.mjs storyboards/series/legend/jersey-devil/board.mjs --slice <slice>.mjs : no new finding.
  Put one strip of your shots after the fixes at /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/fix-<slice>.jpg
  (<= 1200 px; network mount: write, re-read ~10 s later).
COMMIT: git commit -m "fix <slice>" -- <your slice file>; never push. Shared checkout, other fixers run in parallel.
REPORT: STATUS / per item: FIXED, INTENDED (why) or NOT (why) / CHECKS / COMMITS, <= 150 words.
