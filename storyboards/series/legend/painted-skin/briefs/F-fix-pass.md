TASK F-<slice> (the ONE fix pass, fresh builder): fix every item listed for your slice file(s), once, then prove each in motion.
WHY: the draft went through one check pass (PRECHECK.md), the director's look at every strip (FIX-PASS-LIST.md) and one Sol round
(sol/r1/answer.md). There is no second check round: what you leave open stays in the video. Jonny's rules: faces clean, limbs never
glitched, key images big and readable on a phone, nothing over a face.
YOUR ITEMS: FIX-PASS.md, section for your slice (the director grouped every item there with its how). Do them in that order.
READ: FIX-PASS.md (your section only); your slice file; SLICES.md "Director answers" + "Lessons from p1a"; the lib headers your
  items name (grep -n + <= 60-line slices). The draft strips of your shots: sol/r1/shot-SNN.jpg.
OWN: only your slice file(s). Never a lib (if an item needs a lib change, write BLOCKED with the call and numbers, and stage around it).
PROVE: node tools/svg2d/solcheck.mjs storyboards/series/legend/painted-skin/sol/r1/answer.md --board storyboards/series/legend/painted-skin/board.mjs
  <scratch dir> --only <your Sol item numbers>, plus stills at each item's time for director items; look at each sheet once.
  Gates for your shots (PSKIN_PART=<n>, --every 0.1): armcheck, legcheck, contactcheck, facecheck, headcheck: no new finding, and
  the PRECHECK lines in your shots fixed or written as "intended: <why>" in your report.
  Put one strip of your shots after the fixes at /mnt/project-files/videos/folklore-legend/painted-skin/sheets/fix-<slice>.jpg
  (<= 1200 px; network mount: write, re-read ~10 s later).
COMMIT: git commit -m "fix <slice>" -- <your files>; never push. Shared checkout, other fixers in parallel.
REPORT: STATUS / per item: FIXED or NOT (why) / CHECKS / COMMITS, <= 150 words.
