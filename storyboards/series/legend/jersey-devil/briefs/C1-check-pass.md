TASK C1: the ONE check pass: farm-render the draft, run every computed check once, and build the Sol pack. No fixes.
WHY: one check pass over the whole board, then one Sol frame round (Codex on Jonny's PC) looking for odd faces and body
glitches, then one fix pass. Your output is the evidence the fix pass works from.
READ: tools/svg2d/farm.mjs header, tools/svg2d/precheck.mjs header, tools/svg2d/strips.mjs header, docs/templates/SOL-PROMPT.md.
STEPS:
1. node tools/svg2d/farm.mjs storyboards/series/legend/jersey-devil/board.mjs --name legend-jersey-devil --extra out/legend-jersey-devil/vo
   --force "draft for the one check pass + Sol round; limb findings go to the fix pass" . Wait for the run with
   run_in_background (gh api run status every ~2-3 min, never a tight loop); fetch the artifact (board.mp4 + board-nosubs.mp4)
   into out/legend-jersey-devil/draft/. Mux out/legend-jersey-devil/mix.wav onto board.mp4 -> draft-1x.mp4 (-c:v copy).
2. node tools/svg2d/precheck.mjs --scene storyboards/series/legend/jersey-devil/board.mjs --video <draft-1x.mp4> --speed 1
   --lib tools/svg2d/lib/folklore/cast/jersey-devil.mjs --out storyboards/series/legend/jersey-devil/ -> PRECHECK.md. Add nothing.
3. node tools/svg2d/strips.mjs <board> <board-nosubs.mp4> out/legend-jersey-devil/sol/ --fps 12 -> sheet.jpg, shot-*.jpg, beats.txt.
   Also one phone sheet (8 frames across the video at phone size 360 px wide) and one 1200 px contact sheet per part
   (shots 1-11, 12-21, 22-29) at /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/draft-P1.jpg, -P2.jpg, -P3.jpg
   (network mount: write, re-read ~10 s later). Keep every Sol image <= 1600 px long edge.
4. Sol pack: copy sheet.jpg, the phone sheet, beats.txt and all shot-*.jpg into storyboards/series/legend/jersey-devil/sol/r1/
   and write sol/r1/prompt.md from docs/templates/SOL-PROMPT.md: title "The Jersey Devil", 82.30 s board (76.2 s
   posted), STORY = one line per shot from STORY.md (shot, time from timing.json, picture), JONNY'S NOTES "none",
   KNOWN AND INTENDED = PRECHECK.md "intended" lines + "the Devil is a creature by design: horse-skull head hanging across its neck (HEAD_TILT), goat legs bending backward at the hock, three claws + a thumb, wings; the board is MIRRORED on purpose",
   FILES = the image file NAMES (they will sit next to prompt.md on his PC). Add to the watch list: "FACES first: odd
   expressions, eyes, mouths; then arms, hands, neck, legs, feet (Jonny 10 Dec)". Ask for the answer in English.
   Commit sol/r1/ (the images too) + PRECHECK.md on branch jersey-devil-video and push it: git -c push.negotiate=true push -u
   origin jersey-devil-video (retry up to 4 times on network errors). The PC downloads the pack from the public raw URLs.
COMMIT: git add <your files>; git commit -m "C1 check pass + Sol pack" -- <your files>. Shared checkout.
DONE WHEN: draft-1x.mp4 exists; PRECHECK.md written; the 3 part sheets on the mount; sol/r1/ pushed. Report the raw URL base
  (https://raw.githubusercontent.com/guspliffy/viral-engine/<commit sha>/storyboards/series/legend/jersey-devil/sol/r1/) and the
  list of file names, the precheck summary (counts per check), STATUS, <= 150 words.
EXTRA (Jersey Devil): before step 1, read storyboards/series/legend/jersey-devil/board.limb-warns.txt (the director's intended lines) and
  keep it. KNOWN AND INTENDED in the Sol prompt also lists: cuts inside a shot (framing changes) that read as pops; the girl's hands
  0.44 hh (gate 0.45). The Sol prompt asks Sol to check every CLOSE face (Mother, the girl, the Devil) and to say for each finding:
  shot, time, what, where in the frame, how to fix (one line each), BLOCKING or not. The girl is ~9, Mother is worn out but not old.
