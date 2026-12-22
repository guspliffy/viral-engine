# The ONE fix pass of the board: rules for every fixer
- Repo /home/user/viral-engine, branch black-eyed-video (stay on it, never push, never `git add -A`, never stash). C = storyboards/series/legend/black-eyed. Several fixers work here at once, each on other slice files; 4 cores: one render at a time.
- READ: your items file(s) C/fix/items-<slice>.md, and the lines for your shots in C/briefs/FIX-LIST.md (the director's: they win); your shots in C/SHOT-SPEC-P<n>.md; your slice file(s); the header of C/kit.mjs; the usage headers of the libs you call (grep, short slices). Nothing else.
- ORDER: BLOCKING first. Every item: decide the smallest change that makes it right, change it, look at it once (one still or a small strip, long edge <= 1200 px), correct once, go on. No endless polishing. An item you cannot hold in two tries: hide it by framing (camera, a prop, somebody in front) and say so.
- What counts is what a viewer sees on a phone: whole faces, arms that start at a shoulder and end at what they touch, feet on the floor, one clear action per shot, nothing that pops.
- KEEP: story, order, cut times, lines, look, the approved cameras except where an item changes them. Nobody freezes; the two black-eyed children stand dead still.
- THE SECRET: nothing in 28-34 may show whose hand June holds.
- Shadows and silhouettes of people: K.sil(svg of the real figure).
- Breath from behind a head shows beside it, never over hair or face. Puffs start at the mouth.
- LIBS are not yours (report a lib fault with exact numbers), unless your prompt names one.
- RENDER: BEK_PART=<1|2|3> node tools/svg2d/render.mjs C/board.mjs /tmp/bf-<slice>/x.mp4 --stills <t,..> --dir /tmp/bf-<slice>
- After your last fix: slicecheck on your file(s) once, in the background (`node tools/svg2d/slicecheck.mjs C/board.mjs --slice C/slices/<slice>.mjs --fps 6`); fix only new, visible findings. ARM_SHORT 1.83-1.9, HAND_SIZE .37-.44 and pops exactly on a cut are intended.
- WEIGHT: a frame under 700 KB of svg where you touch it.
- COMMIT after every item group: `git add <own>; git commit -m "fix <slice> black-eyed: <what>" -- <own>` with the trailers
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01KjyEUKocYD6vF8Srfbrpxv
- END: one strip per slice (5-6 frames a shot, long edge <= 1180 px) to /mnt/project-files/videos/folklore-legend/black-eyed/sheets/fix-<slice>.jpg.
- REPORT, at most 150 words: STATUS / item: DONE | HIDDEN | OPEN / COMMITS / LEARNED.
