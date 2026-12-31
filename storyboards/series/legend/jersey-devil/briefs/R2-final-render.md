TASK R2 (same as R1, after a shot 10 framing fix): the final render of The Jersey Devil, the posted 1.08x cut and the final precheck. No fixes, no creative choices.
READ: tools/svg2d/farm.mjs header, tools/svg2d/precheck.mjs header, tools/svg2d/speed.mjs header (<= 40 lines each).
STEPS:
1. node tools/svg2d/limbgate.mjs storyboards/series/legend/jersey-devil/board.mjs --lib tools/svg2d/lib/folklore/cast/jersey-devil.mjs
   (in the background, ~6 min). It must PASS. If it FAILs, STOP and report the UNTRIAGED lines (do not edit any file).
2. Push the branch (git -c push.negotiate=true push -u origin jersey-devil-video, retry up to 4 times on network errors), then
   node tools/svg2d/farm.mjs storyboards/series/legend/jersey-devil/board.mjs --name legend-jersey-devil --extra out/legend-jersey-devil/vo
   --force "openingcheck: shot 2B keeps the JD-BED framing of shot 1 by design, the change is the shadow's wings opening across the wall". Wait with run_in_background (gh api run status every ~2-3 min, never a tight loop); fetch the artifact
   (board.mp4 + board-nosubs.mp4) into out/legend-jersey-devil/final/. Mux out/legend-jersey-devil/mix.wav onto board.mp4 ->
   out/legend-jersey-devil/final/final-1x.mp4 (-c:v copy, -c:a aac -b:a 192k, -shortest off: the video length rules).
3. node tools/svg2d/speed.mjs out/legend-jersey-devil/final/final-1x.mp4 -> final-1x-1.08x.mp4. ffprobe it: 1080x1920, 30 fps,
   audio present; report its duration.
4. node tools/svg2d/precheck.mjs --scene storyboards/series/legend/jersey-devil/board.mjs --video out/legend-jersey-devil/final/final-1x.mp4
   --speed 1 --lib tools/svg2d/lib/folklore/cast/jersey-devil.mjs --out storyboards/series/legend/jersey-devil/ -> PRECHECK.md (overwrites
   the draft one). Report its count line and every FAIL line, word for word. Add nothing.
5. Copy final-1x-1.08x.mp4 to /mnt/project-files/videos/folklore-legend/jersey-devil/final/jersey-devil-1.08x.mp4 and make ONE
   contact sheet of the 1.08x cut (24 frames evenly over the video, 4 rows, 1200 px wide) at
   /mnt/project-files/videos/folklore-legend/jersey-devil/sheets/final-sheet.jpg (network mount: write, re-read ~10 s later; check sizes).
COMMIT: git commit -m "R2 final render precheck" -- storyboards/series/legend/jersey-devil/PRECHECK.md (+ any look-first sheets precheck
  wrote in the clip folder); push the branch. Shared checkout: never git add -A.
REPORT: STATUS / limbgate line / farm run id / final duration (1x and 1.08x) / precheck count line + FAIL lines / files / COMMITS, <= 150 words.
