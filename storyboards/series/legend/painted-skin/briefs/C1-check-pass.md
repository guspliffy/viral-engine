TASK C1: the ONE check pass: farm-render the draft, run every computed check once, and build the Sol pack. No fixes.
WHY: one check pass over the whole board, then one Sol frame round (Codex on Jonny's PC) looking for odd faces and body
glitches, then one fix pass. Your output is the evidence the fix pass works from.
READ: tools/svg2d/farm.mjs header, tools/svg2d/precheck.mjs header, tools/svg2d/strips.mjs header, docs/templates/SOL-PROMPT.md.
STEPS:
1. node tools/svg2d/farm.mjs storyboards/series/legend/painted-skin/board.mjs --name legend-painted-skin --extra out/legend-painted-skin/vo
   --force "draft for the one check pass + Sol round; limb findings go to the fix pass" . Wait for the run with
   run_in_background (gh api run status every ~2-3 min, never a tight loop); fetch the artifact (board.mp4 + board-nosubs.mp4)
   into out/legend-painted-skin/draft/. Mux out/legend-painted-skin/mix.wav onto board.mp4 -> draft-1x.mp4 (-c:v copy).
2. node tools/svg2d/precheck.mjs --scene storyboards/series/legend/painted-skin/board.mjs --video <draft-1x.mp4> --speed 1
   --lib tools/svg2d/lib/legend-pskin-creature.mjs --out storyboards/series/legend/painted-skin/ -> PRECHECK.md. Add nothing.
3. node tools/svg2d/strips.mjs <board> <board-nosubs.mp4> out/legend-painted-skin/sol/ --fps 12 -> sheet.jpg, shot-*.jpg, beats.txt.
   Also one phone sheet (8 frames across the video at phone size 360 px wide) and one 1200 px contact sheet per part
   (shots 1-15, 16-31, 32-44) at /mnt/project-files/videos/folklore-legend/painted-skin/sheets/draft-P1.jpg, -P2.jpg, -P3.jpg
   (network mount: write, re-read ~10 s later). Keep every Sol image <= 1600 px long edge.
4. Sol pack: copy sheet.jpg, the phone sheet, beats.txt and all shot-*.jpg into storyboards/series/legend/painted-skin/sol/r1/
   and write sol/r1/prompt.md from docs/templates/SOL-PROMPT.md: title "The Painted Skin (Huapi)", 102.95 s board (95.3 s
   posted), STORY = one line per shot from STORY.md (shot, time from timing.json, picture), JONNY'S NOTES "none",
   KNOWN AND INTENDED = PRECHECK.md "intended" lines + "the demon's green body, saw teeth and claws are the design",
   FILES = the image file NAMES (they will sit next to prompt.md on his PC). Add to the watch list: "FACES first: odd
   expressions, eyes, mouths; then arms, hands, neck, legs, feet (Jonny 10 Dec)". Ask for the answer in English.
   Commit sol/r1/ (the images too) + PRECHECK.md on branch painted-skin-video and push it: git -c push.negotiate=true push -u
   origin painted-skin-video (retry up to 4 times on network errors). The PC downloads the pack from the public raw URLs.
COMMIT: git add <your files>; git commit -m "C1 check pass + Sol pack" -- <your files>. Shared checkout.
DONE WHEN: draft-1x.mp4 exists; PRECHECK.md written; the 3 part sheets on the mount; sol/r1/ pushed. Report the raw URL base
  (https://raw.githubusercontent.com/guspliffy/viral-engine/<commit sha>/storyboards/series/legend/painted-skin/sol/r1/) and the
  list of file names, the precheck summary (counts per check), STATUS, <= 150 words.
