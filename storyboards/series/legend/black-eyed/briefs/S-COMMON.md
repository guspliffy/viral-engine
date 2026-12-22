# Slice builders: common brief (Black-Eyed Children)
Repo /home/user/viral-engine, branch black-eyed-video (stay on it; never push, never `git add -A`, never `git stash`). C = storyboards/series/legend/black-eyed. Several builders work in this checkout at the same time on other files; the machine has 4 cores: one render at a time, stills only.
WHY: a folklore short for phones. Every pose, camera, beat and light is decided in the spec: you execute, you never choose. If the spec contradicts itself or a move fails: work round it only where the spec allows, else report BLOCKED with the exact call and numbers.
READ: C/SLICES.md whole; your shots in C/SHOT-SPEC-P<n>.md (part header + your shots); C/timing.json; the usage HEADER of C/kit.mjs; the headers of the libs SLICES.md names for your slice (first comment block only, then grep -n + short slices); tools/svg2d/lib/folklore/stock/ACTIONS.md by grep for the actions you use; C/proof/staging.mjs: the entry of each of your framings (its cameras and people are measured and approved: START from them, stand-in poses replaced by the acting; where spec and staging cameras differ, staging wins). The approved framings as pictures: /tmp/st/staging-<1..5>.jpg (look at yours once).
WRITE FIRST: your slice file within ~10 tool calls.
OWN: C/slices/<slice>.mjs only.
CONTRACT: `export const shots = [{ shot: n, draw: (t, x) => svg }]`; draw returns the whole frame body through K.frame / K.closet (the board adds root, defs, captions). Deterministic, no Math.random, no clock, no state kept between frames. Mouths only from x.talk(id, t). x.face(cx, cy, r) for every face, x.cap(y) as the shot says. June and Sam only from K.june / K.sam and only with K.drawLayered or drawSib. Times of cues and words from x (never typed twice).
ACTING: nobody freezes: every held person has live() (dw / sib have it inside; anybody else gets it from stock/life.mjs; never twice). Motion eases in and settles. The two black-eyed children are the opposite: dead still, one move, dead still.
BREATH goes the way the face looks (a front face: down and to the side it leans to), starts AT the mouth from the pose's pts, and never lies over anybody's eyes or mouth. A person seen from behind: the puff shows beside the head, on the side the face points to, behind the head.
SINGLE SOURCE: look at every arm once at 1200 px: an elbow higher than the shoulder, or a hand that ends in the air beside what it should touch, is a fault: fix it before you report.
RENDER stills: `node tools/svg2d/render.mjs C/board.mjs /tmp/<slice>.mp4 --stills <t,t,...> --dir /tmp/bek-s-<slice>` with BEK_PART=<1|2|3>; if that renderer fails, render through playwright from /opt/node-tools as C/proof/staging.mjs does.
CHECKS after each shot: `node tools/svg2d/slicecheck.mjs C/board.mjs --slice C/slices/<slice>.mjs`: fix what it lists; ARM_SHORT 1.83-1.9 and HAND_SIZE .44 are the fine finish's own geometry (write them in your report as intended, do not chase them). At the end the facecheck (tools/svg2d/lib/folklore/stock/proof/facecheck.mjs) on your shots.
LOOK: one strip of your shots, 6 frames a shot including every beat time (long edge <= 1200 px), against every CHECK line and the staging framing. Fix once what fails; then stop. Also look at two frames 1/30 s apart at each contact: nothing jumps.
WEIGHT: under 700 KB a frame, measured at your heaviest.
COMMIT after each shot: `git add <own>; git commit -m "wip <slice> black-eyed" -- <own>` with the trailers
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01KjyEUKocYD6vF8Srfbrpxv
At the end copy the strip to /mnt/project-files/videos/folklore-legend/black-eyed/sheets/<slice>.jpg.
OUT OF SCOPE: libs, board, kit, timing, sound, captions, other shots.
REPORT, at most 150 words: STATUS / CHECKS per shot / what you could not hold / NOTES / COMMITS / LEARNED.
