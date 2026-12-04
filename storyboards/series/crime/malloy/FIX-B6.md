# Fix round brief (build thread 6, 4 Dec 2026): one builder per slice, the last build round before the render

Read BRIEF-BUILD5.md HARD RULES 1-5 first (write within 10 calls, slice reads only, path-limited wip commits, at 120k
write+commit+report). They apply to you. Then this file, then your slice file, then ONLY the lines your task names.

## Your task
- Your own file only: `storyboards/series/crime/malloy/malloy-<slice>.mjs` (malloy-p3a.mjs for S41-S45). No lib edits,
  no other slice. A lib gap = a local helper in your file + one report line.
- The item list in your task message is the whole job: at most 5 items, BLOCKING first, then VISIBLE. MINOR items
  only if they cost one edit. Ids/at/end stay exactly as they are (the timeline is locked).
- Done when each item is PASS in your own strip (below) or OPEN with one line why.

## Director decisions (thread 6, these win over the shot spec)
1. CAMERA MIRROR: the shared `mkCam` (oldcel3d.mjs) stays as it is (folklore boards and the Fable-checked bar sheets
   use it). Trust the RENDERED set, not spec pixel numbers written for "+x = screen right": put figures where the
   rendered stool/door/bar actually is. No new `flipX`. p3b-1 keeps its local flip (stair views are seen only there).
2. MIKE MUST READ in every shot he is in: if a set covers him, draw him as a screen-space overlay at the spec's px
   (S11-S13 at 820,660; S46 glass overlay at 700,1520) or move the camera; never leave him hidden or tiny.
3. S55: lift the camera (or Mike) so Mike's head, hat and slack arms show ABOVE the carriers' heads; carriers' mittens
   touch his arms/legs.
4. S31 (and any lying Mike): the real kit lying Mike from the mike lib (`mikeLyingSol`), never the pink-ball placeholder.
5. Remove debug exports/switches (e.g. P1A2_BARE) from your file.
6. Look: crime hand-inked oldcel only (what the libs draw). Captions never over a face (move `cap.y`).

## Check (once after all items, once after fixes; max 3 strip reads)
From the repo root, per shot you touched:
`COLS=10 TW=200 node storyboards/series/crime/malloy/mal-strip.mjs s<id> /tmp/fix-<slice> 6`
then `node tools/preview.mjs /tmp/fix-<slice>/shot-<id>.jpg --scale 0.5` and read that preview only. Copy the final
strips to `/mnt/project-files/videos/old-cartoon/crime-malloy/board/fix6-<id>.jpg`.
`node tools/svg2d/armcheck.mjs storyboards/series/crime/malloy/malloy.mjs --lib tools/svg2d/lib/crime-malloy-mike.mjs`
only if it runs in under a minute; fix findings on YOUR shots only.

## Report (final message, <= 10 lines)
Commit hash, each item PASS/OPEN (one line), and 1-3 "learned" bullets.
