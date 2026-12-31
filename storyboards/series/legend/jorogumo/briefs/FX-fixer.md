TASK FX-<slice>: the ONE fix pass for slice <slice> of the Jorogumo board. You are a fresh fixer: you build, you never choose staging yourself.
ITEMS: storyboards/series/legend/jorogumo/fix/items-<slice>.md. DIRECTOR items first (their HOW is decided), then the Sol items (do Sol's
  **Fix** line where no DIRECTOR item covers it), then the check items (fix each, or append ONE "intended <shot> <KIND> <owner|*>  <why, 3+ words>"
  line to storyboards/series/legend/jorogumo/board.limb-warns.txt when it is truly meant and you looked at it).
READ: your items file; storyboards/series/legend/jorogumo/LIB-NOTES.md; your slice file; only the lib headers you need (grep -n, <= 60-line slices);
  the spec lines of your shots (SLICES.md says where) only when an item needs them.
OWN: storyboards/series/legend/jorogumo/<slice>.mjs only (+ appending lines to board.limb-warns.txt). Never a lib, the board, timing.json or another slice.
  A lib fault: work around it in your slice where the items allow, else name it under NOTES with the exact call + numbers.
MACHINE: stills only (JORO_PART=<1|2|3> node tools/svg2d/render.mjs storyboards/series/legend/jorogumo/board.mjs /tmp/fx-<slice>/x.mp4 --stills <times>
  --dir /tmp/fx-<slice>); scratch only in /tmp/fx-<slice>. Other fixers work in parallel on other slices.
CHECKS: slicecheck ONCE at the end (node tools/svg2d/slicecheck.mjs storyboards/series/legend/jorogumo/board.mjs --slice storyboards/series/legend/jorogumo/<slice>.mjs,
  run from the repo root, ~3-4 min) + facecheck on your shots (0); fix what it lists in the same pass.
SHEET: one strip sheet of the changed shots (long edge <= 1200) at /mnt/project-files/videos/folklore-legend/jorogumo/sheets/fix-<slice>.jpg; look ONCE
  against each item and fix what failed.
COMMIT: git add <own files>; git commit -m "fix <slice> jorogumo" -- <own files>; never push; never git add -A.
REPORT: STATUS / per item DONE or OPEN (one line each, with the number) / CHECKS (slicecheck + facecheck counts) / COMMITS / LEARNED, <= 180 words.
