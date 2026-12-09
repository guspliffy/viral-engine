# Part 7 board briefs (director part 7, 4 Dec 2026). BUILDER-RULES.md WINS over everything here and over BOARD-BRIEF.md.
Common (every part builder): you own ONE file tk-<id>.mjs (+ wip-<part>/FINDINGS.md lines you add). It exports `shots` (array, time order,
exact at/end from SHOT-SPEC). Shot contract + kit K: the header comment of tk.mjs (sed -n 1,40p) and `grep -n "K\.\w* *=" tk.mjs`.
Spec: SHOT-SPEC.md lines 1-63 (DIRECTOR DECISIONS win + header), then ONLY your shot lines below, MISSING 561-580 / 1128-end via grep.
Libs: tools/svg2d/lib/legend-tokoloshe-*.mjs: grep -n + sed -n <=60 lines. Voices out/legend-tokoloshe/voice/. Numbers are decided:
never choose staging, camera, acting or timing; the caption split + y is the one free thing (>= 30 px clear of every K.face).
Check your window only: node storyboards/series/legend/tokoloshe/tk-still.mjs (middles, half size, max 3 looks) and
tk-render.mjs --from A --to B (draft) + node tools/svg2d/precheck.mjs --scene storyboards/series/legend/tokoloshe/tk.mjs --video <draft>
--lib tools/svg2d/lib/legend-tokoloshe-people.mjs: 0 FAIL. Commit (never push). Do NOT edit NOTES.md: the director writes your bullet
from your report. Report: per shot PASS / OPEN in text, + FILES, + 3-6 learned bullets if capped.

## B-P1a: tk-p1a.mjs = shots 1-6 (0.00-21.40), SHOT-SPEC lines 64-244.
START by copying wip-p1/tk-p1-wip.mjs to tk-p1a.mjs (shots 1, 2a, 2b already typed; read wip-p1/FINDINGS.md, 7 lines) and commit it.
Then shot 2 OPENs from FINDINGS (foot reads as a thin brown strip, eyes low, hand small/far from toe), then shots 3-6.
## B-P1b: tk-p1b.mjs = shots 7-12 (21.40-36.00), SHOT-SPEC lines 245-388. Read wip-p1/FINDINGS.md (7 lines) and grep the helpers it
names in wip-p1/tk-p1-wip.mjs (faceOf, eyesLid, footPose, putFoot: copy them, max 60 lines read).
## B-P3b: tk-p3b.mjs = shots 31-36 (80.90-96.20), SHOT-SPEC lines 581-647 (B header: grep only the anchors you use) + 996-1127.
Read wip-p3/FINDINGS.md first if it exists (B-P3a writes it) and copy helpers from tk-p3a.mjs by grep.

## B-P2c: owns tk-p2a.mjs (shots 13-18, 36.00-51.30). Read wip-p2/FINDINGS-P2a.md (7 lines) + wip-p2/sn.mjs first. Items, in order:
1 shot 18 (48.90-51.30, SHOT-SPEC: grep -n "^SHOT 18", read its block): solve x/y so gripR lands on (600,1480), claw tip 30 px behind the fist.
2 DIRECTOR (part 7): 2nd dent goes ON the mattress top in BEDTOP at the spec's x 600 (y = mattress top line there), in 13b and DENT2 of 15.
3 DIRECTOR: shot 17 hero is sized by HEIGHT 1000-1100 px (CHECK wins over the 940 px width); body/tail may run off-frame.
4 DIRECTOR: 13a shift the crop/camera so the whole face is in frame and the mitten clears the lamp glass (smallest move).
5 DIRECTOR: push-ins the clamp flattens (14a/13b/15/17): take the nearest legal cx/cy and raise end z by +0.06 so the push still reads.
## B-P2d: owns tk-p2b.mjs (shots 19-24, 51.30-65.30). Read wip-p2/FINDINGS-P2b.md (8 lines) first. Items, in order:
1 fix 22: draw the view with bricksOut 1 clipped (no painted top brick under the foot leg, no banded patch); grep the sets lib for bricksOut.
2 shot 23 (GOGO-X, girl eyes_stone + the hand), 3 shot 24 (second brick, hand_edge, reach): grep -n "^SHOT 2[34]" SHOT-SPEC.md, read those blocks.
4 tidy the leftover K_E. Then the half-size sheet + draft 51.30-65.30 + precheck.
## R2-P2 people k fix: owns tools/svg2d/lib/legend-tokoloshe-people.mjs + people-sheets.mjs. asleep_foot curl 1 ignores k: make k 0->1
lerp the hanging R leg (curl 1 pose) to the pulled-up tuck (the L leg's tuck), k 0 = today's exact pose (frame 0 must not move). Print
hip/knee/ankle/toe at k 0, 0.5, 1 for the FRAME0 placement in the commit message. armcheck 0 FAIL.
