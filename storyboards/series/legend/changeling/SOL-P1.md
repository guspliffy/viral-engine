# Sol part 1 (gpt-6.2-sol xhigh on Jonny's PC, 4 Dec ~03:20 Berlin; pack tmp-sol-changeling-parts d9f2dce; VERDICT: FIX 21)
Draft 1 = farm render render/changeling-d1-52a20a1 (out/legend-changeling/d1/cg-d1.mp4). Times 1x. Strips out/sol-pack/p1/.
Each item: Sol's words, then the director's DO. Owner: cg-p1.mjs (+ cg.mjs only for part-1 TIMELINE rows), creature lib.
Do NOT move any voice start (cg-mix.mjs AT) or any shot start at/after 36.74 s. Care: real baby never hurt, iron never touches it.

1. VISIBLE 0.00-2.99 1a/1b: old face + yellow eyes face us from frame 0; frown snaps to full grin at the punch-in. DO: frame 0
   keeps the face toward us (Jonny: strong weird image at frame 0), but the frown -> grin is eased over 0.5 s (u 0.4-0.9 of 1a's
   last 0.6 s) and the grin carries over the 1a->1b cut (same expression both sides).
2. VISIBLE 5.83-6.00 shot 2: grey hand recoils short of the iron; scissors twitch after it left. DO: fingertips reach the scissors
   (touch within 4 px) on 5.83, recoil from there; the scissors' swing starts ON the touch frame, damped 0.6 s.
3. MINOR 7.50-7.59 cut 2->3a: nearly closed scissors jump to wide open. DO: same open angle both sides of the cut.
4. VISIBLE 8.17-8.84 shot 3a: four grey fingers fade in in place. DO: no fade: they SLIDE in over the sill from outside (from
   behind the sill edge, clipped by it), fingertips first, 0.6 s ease-out, then small creeping finger curls.
5. MINOR 9.84-13.31 3b: sleeping baby frozen. DO: breathing (swaddle 1.5 % scale y at 0.35 Hz), one small lip/brow move.
6. MINOR 13.31-16.54 shot 4: mending hand + fabric frozen. DO: needle hand does slow stitch loops (2 per 3 s), cloth follows a little.
7. VISIBLE 17.12-17.21 shot 5: reaching hand whips over her head to across her eyes. DO: eased reach path with in-betweens, the
   hand never passes in front of her face (route outside the head silhouette).
8. VISIBLE 17.46-17.54 shot 5: scissors grow + change angle at the hand-over. DO: same scale and angle at the hand-over frame;
   gripTarget/heldProp so the hand meets the scissors where they hang.
9. VISIBLE 18.04-18.21 shot 5: lowering blade passes over the baby's bonnet, reads as touching the forehead. DO: lower path goes
   toward her lap on the side away from the baby; blade min 60 px from the bonnet at all times.
10. MINOR 19.84-23.14 shot 6: eyes already shut on frame 1 though the line says "Her eyes closed". DO: eyes half open (droopy) at
   the start, close slowly on "closed" (~21.9 s, L06 word time from voice/L06.words.json).
11. MINOR 27.72-28.80 8->10a: the mending strip with green button vanishes from her lap. DO: keep it in her lap through 10a
   (it may fall to the floor when she jumps up in 10a, falling with gravity).
12. BLOCKING 27.97-28.80 shot 9 -> 10a: real baby pops out, a hard horizontal edge clips the bundles, the replacement pops in at
   the cut. DO: shadow hands LIFT the real bundle up out of the cradle (0.4 s, eased) while the second bundle comes DOWN in the
   same frames; no hard clip edge (clip by the cradle hood shape, not a rectangle); 10a starts with the replacement already in
   place, matching 9's last frame.
13. VISIBLE 29.72-29.97 10a: mother snaps from sitting to a wide stride, scissors lap -> shoulder, empty hand whips. DO: a 0.3 s
   rise in-between (sit -> half-rise -> stand), scissors stay in the same hand at lap height then carried low; arms swing small.
14. BLOCKING 30.05-30.97 10b: her shoes slide over the cradle rim and the baby's lap: she runs THROUGH the basket. DO: restage:
   she enters from frame left/behind and stops BESIDE the cradle (feet on the floor line, never overlapping the cradle in front);
   plantFeet + stopAt. Her face fully in frame (framecheck FACE_EDGE FAIL 30.10-30.50, 93 % out).
15. VISIBLE 30.97-31.05 10b: head flips front -> rear view while the torso faces forward. DO: head and torso turn together, 3/4
   in-between; no rear-view head.
16. VISIBLE 31.13-31.46 10b->11a: stiff forearm sweeps across the bonnet, then hangs at her side on the cut. DO: the arm pose at
   10b's end = 11a's first frame; no sweep over the bonnet.
17. VISIBLE 31.46-32.54 11a: bonnet leaves the grey face exposed; mother turned away during the smile of relief. DO: per STORY
   shot 11: she leans in, the bonnet FRILL hides the face from us (frill in front, face not visible), her face toward camera 3/4
   with a soft relieved smile; face fully in frame (FACE_EDGE FAIL 32.70-33.60).
18. VISIBLE 32.54-32.71 11a: elbows snap up and out, sleeves into long sharp triangles. DO: straighten with elbows down, 0.4 s,
   arms within armcheck limits (no ELBOW_UP / ARM_POP).
19. VISIBLE 33.04-33.66 11a: scissors blink out under her hands, no release onto the thread. DO: show her hanging them back on
   the red thread over the cradle (hand to thread, let go, they swing gently) before 11b.
20. VISIBLE 33.66-33.74 11b: the eye flash also snaps on a wrinkled grin, then the face jumps back. DO: ONLY the eyes open yellow
   for 3 frames (the face stays the smooth sleeping face), then shut. No grin.
21. VISIBLE 34.06-36.74 shot 12: fists pump in lockstep, mouth locked. DO: fists alternate, off-phase and uneven (L/R 0.23 s
   apart, different heights), mouth opens/closes with the scream rhythm, head shakes a little.

## Precheck items for part 1 (PRECHECK.md, out/legend-changeling/d1/)
P1. FAIL FACE_EDGE 22.40-23.10 shot 6 (50 % out): frame her whole head inside (camera down/back a bit).
P2. FAIL FACE_EDGE 30.10-30.50 10b and 32.70-33.60 11a: covered by 14 and 17.
P3. FAIL openingcheck: 1a holds 2.78 s posted and shot 2 holds 2.63 s posted (max 2.5). DO: 1a/1b cut moves to 2.60 s (1x);
   shot 2 splits into 2a (4.75-6.20, wide on the cradle + fingers) and 2b (6.20-7.59, closer on the scissors as the fingers jerk
   back), cut on the recoil. Re-run openingcheck.
P4. LOOK FIRST 1 (29.80 10a, NECK_POP 129 px), 2 (28.00 shot 9), 5 (32.53 11a, NECK_POP 136 px): covered by 12, 13, 18.
P5. HEAD_TILT doze head vs neck 64 deg (shots 6, 8, 10a): neck follows the head (tilt split between neck and head, <= 40 apart).
P6. PROP_POP scissors 18.06 (shot 5) and 31.07 (10b); CUT_HOLDER scissors 10a->10b->11a; CUT_POSE changeling hands 11b->12:
   covered by 8, 13, 16; for 11b->12 it is a time cut (morning): mark `cut: "time"` on shot 12.
P7. ARM_POP warns in 5, 10a/b, 11a (hand-off OPEN): clear with the items above.
