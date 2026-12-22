# Pre-Sol check: out/legend-lusca/draft.mp4

1181 findings (scalecheck 0, framecheck 2, armcheck 26, headcheck 24, handcheck 21, legcheck 6, contactcheck 2, cutcheck 19, motioncheck 1081, soundcheck 0, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## LOOK FIRST: the 10 biggest pose jumps inside shots

Burst sheets: /home/user/viral-engine/storyboards/series/legend/lusca/look-first/item-FIX<n>.jpg. Each is a real in-between to add, a planned cut (mark the motioncheck line "intended"), or fine.

1. 63.07-63.10 s  shot S27  diff 34.82
2. 10.97-11.00 s  shot S06  diff 32.93
3. 5.07-5.10 s  shot S03  diff 30.23 + HEAD NECK_POP
4. 68.47-68.50 s  shot S29  diff 29.95 + HEAD NECK_POP
5. 41.07-41.10 s  shot S17  diff 28.7 + HEAD NECK_POP
6. 68.77-68.80 s  shot S29  diff 26.17 + HEAD NECK_POP
7. 47.37-47.40 s  shot S20  diff 25.63 + HEAD NECK_POP
8. 47.47-47.50 s  shot S20  diff 25.36 + HEAD NECK_POP
9. 7.87-7.90 s  shot S05  diff 24.85 + HEAD NECK_POP
10. 47.17-47.20 s  shot S20  diff 23.96 + HEAD NECK_POP

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 3 file(s)
```

## framecheck (exit 1)

```
37.20-37.20  FAIL CAPTION_CARRY caption of L10 (ended 36.95 s) still up in shot S16 (began 37.2 s)  [shot S16]
 78.80-79.00  FAIL FACE_EDGE     f0 face up to 99% outside the frame  [shot S33]
framecheck storyboards/series/legend/lusca/board.mjs: 906 samples, 2 FAIL, 0 WARN -> FAIL
```

## armcheck (exit 0)

```
2.79-2.79 s  WARN ARM_POP  shot S02  boy.L#0  wrist moves 112.05 px in 1/12 s (limit 60)  (1 sample)
2.79-2.79 s  WARN ARM_POP  shot S02  boy.R#0  wrist moves 253.44 px in 1/12 s (limit 60)  (2 samples)
10.29-10.29 s  WARN ARM_POP  shot S06  papa.R#0  wrist moves 84.7 px in 1/12 s (limit 60)  (2 samples)
12.04-12.04 s  WARN ARM_POP  shot S07  lusca.drag#0  wrist moves 199.94 px in 1/12 s (limit 60)  (2 samples)
12.04-12.04 s  WARN ARM_RATIO  shot S07  lusca.drag#0  upper/forearm 0.57 (limit 0.75-1.33)  (1 sample)
12.04-12.04 s  WARN ELBOW_UP  shot S07  lusca.drag#0  elbow 170.44 px above the shoulder, wrist 124.67 px below it  (1 sample)
13.02-13.02 s  WARN ARM_POP  shot S08  papa.L#0  wrist moves 190.27 px in 1/12 s (limit 60)  (1 sample)
13.02-13.02 s  WARN ARM_POP  shot S08  papa.R#0  wrist moves 200.97 px in 1/12 s (limit 60)  (1 sample)
20.68-20.68 s  WARN ARM_POP  shot S10  papa.R#0  elbow moves 64.47 px in 1/12 s (limit 60)  (1 sample)
26.17-26.17 s  WARN ARM_POP  shot S11  papa.R#0  wrist moves 63.4 px in 1/12 s (limit 60)  (1 sample)
39.62-39.62 s  WARN ARM_RATIO  shot S17  lusca.bucket#0  upper/forearm 2.14 (limit 0.75-1.33)  (1 sample)
39.62-39.62 s  WARN ARM_RATIO  shot S17  lusca.net#0  upper/forearm 1.59 (limit 0.75-1.33)  (1 sample)
39.62-39.62 s  WARN ARM_RATIO  shot S17  lusca.fish#0  upper/forearm 1.55 (limit 0.75-1.33)  (1 sample)
42.92-42.92 s  WARN ARM_POP  shot S18  lusca.walk#0  wrist moves 111.36 px in 1/12 s (limit 60)  (2 samples)
42.92-45.55 s  WARN ARM_RATIO  shot S18  lusca.walk#0  upper/forearm 1.63 (limit 0.75-1.33)  (2 samples)
45.62-46.85 s  WARN ARM_RATIO  shot S19  lusca.close#0  upper/forearm 2.6 (limit 0.75-1.33)  (3 samples)
47.89-48.85 s  WARN ARM_RATIO  shot S20  lusca.r0#0  upper/forearm 4.21 (limit 0.75-1.33)  (2 samples)
47.89-48.85 s  WARN ARM_RATIO  shot S20  lusca.r0#1  upper/forearm 4.26 (limit 0.75-1.33)  (2 samples)
47.89-48.85 s  WARN ARM_RATIO  shot S20  lusca.r1#1  upper/forearm 1.71 (limit 0.75-1.33)  (2 samples)
48.85-48.85 s  WARN ARM_RATIO  shot S20  lusca.r1#0  upper/forearm 1.38 (limit 0.75-1.33)  (1 sample)
50.09-50.09 s  WARN ARM_POP  shot S21  papa.R#0  elbow moves 63.11 px in 1/12 s (limit 60)  (2 samples)
54.52-54.89 s  WARN ELBOW_UP  shot S23  lusca.w7#0  elbow 19.3 px above the shoulder, wrist 23.33 px below it  (2 samples)
56.53-56.53 s  WARN ARM_POP  shot S24  boy.R#0  elbow moves 100.37 px in 1/12 s (limit 60)  (2 samples)
61.14-61.14 s  WARN CROSS  shot S26  boy.R#0  1.49 head widths over the midline (1.49 the joint, sleeve edge included; limit 0.35)  (1 sample)
65.12-65.12 s  WARN ARM_POP  shot S28  boy.L#0  wrist moves 122.72 px in 1/12 s (limit 60)  (1 sample)
65.12-65.12 s  WARN ARM_POP  shot S28  boy.R#0  wrist moves 158.63 px in 1/12 s (limit 60)  (1 sample)
armcheck: 26 findings in 15 shots (508 arms judged in 111 samples, start/middle/end of each shot)
armcheck: NOTE tools/svg2d/lib/legend-lusca-scene-boat.mjs calls neither attachedArm nor logArm: its own arms are NOT judged
armcheck: NOTE tools/svg2d/lib/legend-lusca-scene-flat.mjs calls neither attachedArm nor logArm: its own arms are NOT judged
```

## headcheck (exit 0)

```
0.02-1.85 s  WARN HEAD_TILT  shot S01  boy#0  head 9.34 deg, neck 90.52 deg: 81.18 deg apart (limit 40)  (23 samples)
1.92-2.92 s  WARN HEAD_TILT  shot S02  boy#0  head 0.09 deg, neck 73.04 deg: 72.94 deg apart (limit 40)  (13 samples)
5.05-5.39 s  WARN NECK_POP  shot S03  papa#0  neck base moves 83.7 px in 1/12 s (limit 60)  (6 samples)
5.05-5.39 s  WARN NECK_POP  shot S03  boy#0  neck base moves 243.02 px in 1/12 s (limit 60)  (6 samples)
7.70-9.20 s  WARN NECK_POP  shot S05  boy#0  neck base moves 167.8 px in 1/12 s (limit 60)  (18 samples)
8.04-8.95 s  WARN NECK_POP  shot S05  papa#0  neck base moves 363.63 px in 1/12 s (limit 60)  (6 samples)
17.57-17.65 s  WARN NECK_POP  shot S09  boy#0  neck base moves 450.26 px in 1/12 s (limit 60)  (2 samples)
20.77-20.85 s  WARN NECK_POP  shot S10  papa#0  neck base moves 112.78 px in 1/12 s (limit 60)  (2 samples)
35.42-35.50 s  WARN NECK_POP  shot S15  papa#0  neck base moves 105.13 px in 1/12 s (limit 60)  (2 samples)
35.42-35.50 s  WARN NECK_POP  shot S15  boy#0  neck base moves 285.22 px in 1/12 s (limit 60)  (2 samples)
41.04-41.12 s  WARN NECK_POP  shot S17  papa#0  neck base moves 167.11 px in 1/12 s (limit 60)  (2 samples)
41.04-41.12 s  WARN NECK_POP  shot S17  boy#0  neck base moves 221.92 px in 1/12 s (limit 60)  (2 samples)
47.00-48.67 s  WARN NECK_POP  shot S20  papa#0  neck base moves 138.73 px in 1/12 s (limit 60)  (18 samples)
47.00-48.67 s  WARN NECK_POP  shot S20  boy#0  neck base moves 144.24 px in 1/12 s (limit 60)  (16 samples)
47.84-48.84 s  WARN HEAD_TILT  shot S20  papa#0  head 0 deg, neck 71.38 deg: 71.38 deg apart (limit 40)  (13 samples)
47.84-48.84 s  WARN HEAD_TILT  shot S20  boy#0  head 0 deg, neck 73.64 deg: 73.64 deg apart (limit 40)  (13 samples)
48.92-51.25 s  WARN HEAD_TILT  shot S21  papa#0  head 0 deg, neck 77.63 deg: 77.63 deg apart (limit 40)  (29 samples)
48.92-51.25 s  WARN HEAD_TILT  shot S21  boy#0  head 0 deg, neck 81.23 deg: 81.23 deg apart (limit 40)  (29 samples)
55.49-55.57 s  WARN NECK_POP  shot S24  boy#0  neck base moves 62.39 px in 1/12 s (limit 60)  (2 samples)
60.75-60.84 s  WARN NECK_POP  shot S26  papa#0  neck base moves 70.95 px in 1/12 s (limit 60)  (2 samples)
68.45-68.79 s  WARN NECK_POP  shot S29  boy#0  neck base moves 244.05 px in 1/12 s (limit 60)  (6 samples)
68.45-68.79 s  WARN NECK_POP  shot S29  papa#0  neck base moves 195.29 px in 1/12 s (limit 60)  (6 samples)
79.07-80.15 s  WARN HEAD_TILT  shot S33  boy#0  head -0.27 deg, neck -78.97 deg: 78.69 deg apart (limit 40)  (14 samples)
79.15-79.32 s  WARN NECK_POP  shot S33  boy#0  neck base moves 141.6 px in 1/12 s (limit 60)  (4 samples)
24.17-24.25 s  NOTE POSE_SWAP  shot S11  boy  moves up to 646.38 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
31.84-31.92 s  NOTE POSE_SWAP  shot S14  papa, boy  moves up to 1088.73 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
47.75-47.84 s  NOTE POSE_SWAP  shot S20  papa, boy  moves up to 754.15 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
63.09-63.17 s  NOTE POSE_SWAP  shot S27  papa  moves up to 1770.03 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
79.07-79.15 s  NOTE POSE_SWAP  shot S33  boy  moves up to 1128.45 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
headcheck: 24 findings in 14 shots (1533 heads judged in 1090 samples at 12 fps)
headcheck: NOT JUDGED tools/svg2d/lib/legend-lusca-scene-boat.mjs draws heads and calls neither logHead nor attachedNeck
headcheck: NOT JUDGED tools/svg2d/lib/legend-lusca-scene-flat.mjs draws heads and calls neither logHead nor attachedNeck
```

## handcheck (exit 0)

```
2.79-2.79 s  WARN HAND_POP  shot S02  boy.L#0  fingertip moves 199.88 px in 1/12 s (limit 70)  (1 sample)
2.79-2.79 s  WARN HAND_POP  shot S02  boy.R#0  fingertip moves 383.83 px in 1/12 s (limit 70)  (1 sample)
10.29-10.29 s  WARN HAND_POP  shot S06  papa.R#0  fingertip moves 88.54 px in 1/12 s (limit 70)  (1 sample)
12.04-12.04 s  WARN HAND_POP  shot S07  lusca.drag#0  fingertip moves 199.94 px in 1/12 s (limit 70)  (1 sample)
12.04-12.04 s  WARN WRIST_BEND  shot S07  lusca.drag#0  hand turned 167.14 deg from the forearm (limit 80)  (1 sample)
13.02-13.02 s  WARN HAND_POP  shot S08  papa.L#0  fingertip moves 344.59 px in 1/12 s (limit 70)  (1 sample)
13.02-13.02 s  WARN HAND_POP  shot S08  papa.R#0  fingertip moves 343.14 px in 1/12 s (limit 70)  (1 sample)
18.45-18.45 s  WARN HAND_IN_FACE  shot S09  papa.R#0  fingertip inside boy's head (touch: { id: "boy" } when it is meant)  (1 sample)
39.62-39.62 s  WARN WRIST_BEND  shot S17  lusca.bucket#0  hand turned 95.85 deg from the forearm (limit 80)  (1 sample)
42.92-42.92 s  WARN WRIST_BEND  shot S18  lusca.walk#0  hand turned 86.08 deg from the forearm (limit 80)  (1 sample)
45.62-46.23 s  WARN HAND_EDGE  shot S19  lusca.close#0  0.48 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (2 samples)
45.62-46.85 s  WARN WRIST_BEND  shot S19  lusca.close#0  hand turned 132.22 deg from the forearm (limit 80)  (3 samples)
46.92-46.92 s  WARN HAND_EDGE  shot S20  lusca.rip#0  0.43 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (1 sample)
47.89-48.85 s  WARN WRIST_BEND  shot S20  lusca.r0#0  hand turned 150.28 deg from the forearm (limit 80)  (2 samples)
47.89-48.85 s  WARN WRIST_BEND  shot S20  lusca.r0#1  hand turned 129.17 deg from the forearm (limit 80)  (2 samples)
56.53-56.53 s  WARN HAND_POP  shot S24  boy.R#0  fingertip moves 109.4 px in 1/12 s (limit 70)  (1 sample)
63.48-65.05 s  WARN WRIST_BEND  shot S27  lusca.ankle#0  hand turned 84.69 deg from the forearm (limit 80)  (2 samples)
65.12-65.12 s  WARN HAND_POP  shot S28  boy.L#0  fingertip moves 178.6 px in 1/12 s (limit 70)  (1 sample)
65.12-65.12 s  WARN HAND_POP  shot S28  boy.R#0  fingertip moves 223.53 px in 1/12 s (limit 70)  (1 sample)
68.94-68.94 s  WARN WRIST_BEND  shot S29  lusca.ankle#0  hand turned 80.24 deg from the forearm (limit 80)  (1 sample)
70.82-73.05 s  WARN WRIST_BEND  shot S30  lusca.ankle#0  hand turned 84.92 deg from the forearm (limit 80)  (3 samples)
handcheck: 21 findings in 14 shots (508 hands judged in 111 samples, start/middle/end of each shot)
handcheck: NOTE tools/svg2d/lib/legend-lusca-scene-flat.mjs draws hands and calls neither logHand, attachedArm nor mittHand: its own hands are NOT judged
```

## legcheck (exit 0)

```
9.45-9.45 s  WARN FOOT_OFF  shot S05  papa  pelvis 0.38 head heights outside both planted feet (limit 0.35)  (1 sample)
24.59-26.25 s  WARN FOOT_OFF  shot S11  papa  pelvis 0.6 head heights outside both planted feet (limit 0.35)  (2 samples)
47.89-47.89 s  WARN FOOT_BACK  shot S20  papa.L#0  the foot points backwards (-0.34 along the facing)  (1 sample)
47.89-47.89 s  WARN FOOT_BACK  shot S20  papa.R#0  the foot points backwards (-0.34 along the facing)  (1 sample)
47.89-47.89 s  WARN FOOT_BACK  shot S20  boy.L#0  the foot points backwards (-0.38 along the facing)  (1 sample)
47.89-47.89 s  WARN FOOT_BACK  shot S20  boy.R#0  the foot points backwards (-0.38 along the facing)  (1 sample)
legcheck: 6 findings in 3 shots (304 legs judged in 111 samples)
legcheck: NOTE tools/svg2d/lib/legend-lusca-scene-boat.mjs draws legs or feet but never calls logLeg: its legs are NOT judged
legcheck: NOTE tools/svg2d/lib/legend-lusca-scene-flat.mjs draws legs or feet but never calls logLeg: its legs are NOT judged
```

## contactcheck (exit 0)

```
10.52-10.94 s  WARN PROP_POP  shot S06  knife  moves 289.66 px in 1/12 s (limit 80; free: "<why>" when it flies)  (2 samples)
71.07-71.07 s  WARN PROP_POP  shot S30  knife  moves 181.21 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
contactcheck: 2 findings in 2 shots (18 props and 0 feet judged in 369 samples, every 0.25 s)
contactcheck: NOTE tools/svg2d/lib/legend-lusca-scene-boat.mjs logs no prop, foot or surface: its contacts are NOT judged
contactcheck: NOTE tools/svg2d/lib/legend-lusca-scene-flat.mjs logs no prop, foot or surface: its contacts are NOT judged
```

## cutcheck (exit 0)

```
6.60 s  WARN CUT_POSE  cut S03 -> S04  papa.L  hand open -> hold across the cut
7.60 s  WARN CUT_POSE  cut S04 -> S05  papa.L  hand hold -> open across the cut
7.60 s  WARN CUT_REACH  cut S04 -> S05  papa.L  wrist -0.93 -> 0.85 head heights against the shoulder (limit 1.2): the hand jumps across the cut
9.50 s  WARN CUT_POSE  cut S05 -> S06  papa.L  hand open -> hold across the cut
33.90 s  WARN CUT_POSE  cut S14 -> S15  papa.R  hand open -> hold across the cut
33.90 s  WARN CUT_POSE  cut S14 -> S15  boy.R  hand open -> hold across the cut
39.60 s  WARN CUT_POSE  cut S16 -> S17  papa.R  hand open -> hold across the cut
42.90 s  WARN CUT_POSE  cut S17 -> S18  papa.L  hand hold -> open across the cut
42.90 s  WARN CUT_POSE  cut S17 -> S18  papa.R  hand hold -> open across the cut
42.90 s  WARN CUT_POSE  cut S17 -> S18  boy.L  hand hold -> open across the cut
42.90 s  WARN CUT_POSE  cut S17 -> S18  boy.R  hand hold -> open across the cut
48.90 s  WARN CUT_POSE  cut S20 -> S21  papa.R  hand hold -> open across the cut
57.80 s  WARN CUT_POSE  cut S24 -> S25  boy.R  hand open -> hold across the cut
57.80 s  WARN CUT_POSE  cut S24 -> S25  papa.L  hand open -> hold across the cut
57.80 s  WARN CUT_POSE  cut S24 -> S25  papa.R  hand hold -> open across the cut
60.40 s  WARN CUT_POSE  cut S25 -> S26  boy.R  hand hold -> open across the cut
61.90 s  WARN CUT_POSE  cut S26 -> S27  papa.L  hand hold -> open across the cut
80.20 s  WARN CUT_POSE  cut S33 -> S34  boy.L  hand open -> hold across the cut
80.20 s  WARN CUT_POSE  cut S33 -> S34  boy.R  hand open -> hold across the cut
cutcheck: 19 findings at 11 of 36 cuts (0 time jumps skipped)
```

## motioncheck (exit 0)

```
0.07-0.10 s  WARN SNAP  shot S01  diff 8.78 = 8782314.8 x 0.00 (median before)
0.17-0.20 s  WARN SNAP  shot S01  diff 8.73 = 8727824.1 x 0.00 (median before)
0.27-0.30 s  WARN SNAP  shot S01  diff 8.70 = 8697083.3 x 0.00 (median before)
0.37-0.40 s  WARN SNAP  shot S01  diff 9.44 = 9436666.7 x 0.00 (median before)
0.47-0.50 s  WARN SNAP  shot S01  diff 9.62 = 9618842.6 x 0.00 (median before)
0.57-0.60 s  WARN SNAP  shot S01  diff 9.52 = 9520648.1 x 0.00 (median before)
0.67-0.70 s  WARN SNAP  shot S01  diff 9.51 = 9511342.6 x 0.00 (median before)
0.77-0.80 s  WARN SNAP  shot S01  diff 9.85 = 9854027.8 x 0.00 (median before)
0.87-0.90 s  WARN SNAP  shot S01  diff 9.93 = 9929444.4 x 0.00 (median before)
0.97-1.00 s  WARN SNAP  shot S01  diff 9.62 = 9617407.4 x 0.00 (median before)
1.07-1.10 s  WARN SNAP  shot S01  diff 9.71 = 9707592.6 x 0.00 (median before)
1.17-1.20 s  WARN SNAP  shot S01  diff 9.49 = 9489213.0 x 0.00 (median before)
1.27-1.30 s  WARN SNAP  shot S01  diff 9.52 = 9519629.6 x 0.00 (median before)
1.37-1.40 s  WARN SNAP  shot S01  diff 8.97 = 8972083.3 x 0.00 (median before)
1.47-1.50 s  WARN SNAP  shot S01  diff 8.61 = 8610833.3 x 0.00 (median before)
1.57-1.60 s  WARN SNAP  shot S01  diff 8.08 = 8083611.1 x 0.00 (median before)
1.67-1.70 s  WARN SNAP  shot S01  diff 7.81 = 7811713.0 x 0.00 (median before)
1.67-1.70 s  WARN CUT_POP  shot cut@1.6  3 frames after the cut at 1.6 s: diff 7.81 = 39.1 x
1.77-1.80 s  WARN SNAP  shot S01  diff 7.42 = 7416620.4 x 0.00 (median before)
1.77-1.80 s  WARN CUT_POP  shot cut@1.6  6 frames after the cut at 1.6 s: diff 7.42 = 37.1 x
1.97-2.00 s  WARN SNAP  shot S02  diff 8.04 = 8044166.7 x 0.00 (median before)
2.07-2.10 s  WARN SNAP  shot S02  diff 10.06 = 10055694.4 x 0.00 (median before)
2.17-2.20 s  WARN SNAP  shot S02  diff 10.73 = 10734120.4 x 0.00 (median before)
2.27-2.30 s  WARN SNAP  shot S02  diff 9.94 = 9944351.9 x 0.00 (median before)
2.37-2.40 s  WARN SNAP  shot S02  diff 7.64 = 7639583.3 x 0.00 (median before)
2.37-2.40 s  WARN CUT_POP  shot cut@2.3  3 frames after the cut at 2.3 s: diff 7.64 = 38.2 x
2.47-2.50 s  WARN SNAP  shot S02  diff 6.81 = 6805231.5 x 0.00 (median before)
2.47-2.50 s  WARN CUT_POP  shot cut@2.3  6 frames after the cut at 2.3 s: diff 6.81 = 34.0 x
2.57-2.60 s  WARN SNAP  shot S02  diff 6.44 = 6442222.2 x 0.00 (median before)
2.67-2.70 s  WARN SNAP  shot S02  diff 5.95 = 5950092.6 x 0.00 (median before)
2.67-2.70 s  WARN CUT_POP  shot cut@2.9  6 frames before the cut at 2.9 s: diff 5.95 = 29.8 x
2.77-2.80 s  WARN SNAP  shot S02  diff 7.88 = 7883287.0 x 0.00 (median before)
2.77-2.80 s  WARN CUT_POP  shot cut@2.9  3 frames before the cut at 2.9 s: diff 7.88 = 39.4 x
2.87-2.90 s  WARN SNAP  shot S02  diff 16.59 = 16592777.8 x 0.00 (median before)
2.97-3.00 s  WARN SNAP  shot S02  diff 17.42 = 17420463.0 x 0.00 (median before)
3.07-3.10 s  WARN SNAP  shot S02  diff 9.92 = 9920277.8 x 0.00 (median before)
3.17-3.20 s  WARN SNAP  shot S02  diff 4.66 = 4655463.0 x 0.00 (median before)
3.17-3.20 s  WARN CUT_POP  shot cut@3.1  3 frames after the cut at 3.1 s: diff 4.66 = 23.3 x
3.27-3.30 s  WARN SNAP  shot S02  diff 4.97 = 4967916.7 x 0.00 (median before)
3.27-3.30 s  WARN CUT_POP  shot cut@3.1  6 frames after the cut at 3.1 s: diff 4.97 = 24.8 x
3.37-3.40 s  WARN SNAP  shot S02  diff 6.08 = 6075648.1 x 0.00 (median before)
3.47-3.50 s  WARN SNAP  shot S02  diff 7.37 = 7368981.5 x 0.00 (median before)
3.47-3.50 s  WARN CUT_POP  shot cut@3.7  6 frames before the cut at 3.7 s: diff 7.37 = 36.8 x
3.57-3.60 s  WARN SNAP  shot S02  diff 7.42 = 7418194.4 x 0.00 (median before)
3.57-3.60 s  WARN CUT_POP  shot cut@3.7  3 frames before the cut at 3.7 s: diff 7.42 = 37.1 x
3.77-3.80 s  WARN SNAP  shot S03  diff 2.12 = 2115925.9 x 0.00 (median before)
3.77-3.80 s  WARN CUT_POP  shot cut@3.7  3 frames after the cut at 3.7 s: diff 2.12 = 10.6 x
3.87-3.90 s  WARN SNAP  shot S03  diff 2.01 = 2007638.9 x 0.00 (median before)
3.87-3.90 s  WARN CUT_POP  shot cut@3.7  6 frames after the cut at 3.7 s: diff 2.01 = 10.0 x
3.97-4.00 s  WARN SNAP  shot S03  diff 2.05 = 2053287.0 x 0.00 (median before)
4.07-4.10 s  WARN SNAP  shot S03  diff 2.61 = 2610925.9 x 0.00 (median before)
4.17-4.20 s  WARN SNAP  shot S03  diff 2.35 = 2345555.6 x 0.00 (median before)
4.27-4.30 s  WARN SNAP  shot S03  diff 2.55 = 2550601.9 x 0.00 (median before)
4.37-4.40 s  WARN SNAP  shot S03  diff 2.49 = 2491388.9 x 0.00 (median before)
4.47-4.50 s  WARN SNAP  shot S03  diff 2.84 = 2839259.3 x 0.00 (median before)
4.57-4.60 s  WARN SNAP  shot S03  diff 2.65 = 2650231.5 x 0.00 (median before)
4.67-4.70 s  WARN SNAP  shot S03  diff 2.64 = 2637037.0 x 0.00 (median before)
4.77-4.80 s  WARN SNAP  shot S03  diff 2.32 = 2318611.1 x 0.00 (median before)
4.87-4.90 s  WARN SNAP  shot S03  diff 2.86 = 2864120.4 x 0.00 (median before)
4.87-4.90 s  WARN CUT_POP  shot cut@5.1  6 frames before the cut at 5.1 s: diff 2.86 = 14.3 x
4.97-5.00 s  WARN SNAP  shot S03  diff 2.88 = 2881944.4 x 0.00 (median before)
4.97-5.00 s  WARN CUT_POP  shot cut@5.1  3 frames before the cut at 5.1 s: diff 2.88 = 14.4 x
5.07-5.10 s  WARN SNAP  shot S03  diff 30.23 = 30225833.3 x 0.00 (median before)
5.17-5.20 s  WARN SNAP  shot S03  diff 2.59 = 2589444.4 x 0.00 (median before)
5.17-5.20 s  WARN CUT_POP  shot cut@5.1  3 frames after the cut at 5.1 s: diff 2.59 = 12.9 x
5.27-5.30 s  WARN SNAP  shot S03  diff 3.97 = 3969814.8 x 0.00 (median before)
5.27-5.30 s  WARN CUT_POP  shot cut@5.1  6 frames after the cut at 5.1 s: diff 3.97 = 19.8 x
5.37-5.40 s  WARN SNAP  shot S03  diff 14.66 = 14660555.6 x 0.00 (median before)
5.47-5.50 s  WARN SNAP  shot S03  diff 6.14 = 6142222.2 x 0.00 (median before)
5.47-5.50 s  WARN CUT_POP  shot cut@5.4  3 frames after the cut at 5.4 s: diff 6.14 = 30.7 x
5.57-5.60 s  WARN SNAP  shot S03  diff 7.32 = 7319768.5 x 0.00 (median before)
5.57-5.60 s  WARN CUT_POP  shot cut@5.4  6 frames after the cut at 5.4 s: diff 7.32 = 36.6 x
5.67-5.70 s  WARN SNAP  shot S03  diff 8.06 = 8058194.4 x 0.00 (median before)
5.77-5.80 s  WARN SNAP  shot S03  diff 8.78 = 8775046.3 x 0.00 (median before)
5.87-5.90 s  WARN SNAP  shot S03  diff 9.70 = 9702916.7 x 0.00 (median before)
5.97-6.00 s  WARN SNAP  shot S03  diff 20.43 = 20425000.0 x 0.00 (median before)
6.07-6.10 s  WARN SNAP  shot S03  diff 9.80 = 9799953.7 x 0.00 (median before)
6.17-6.20 s  WARN SNAP  shot S03  diff 9.71 = 9708101.9 x 0.00 (median before)
6.27-6.30 s  WARN SNAP  shot S03  diff 9.80 = 9801388.9 x 0.00 (median before)
6.37-6.40 s  WARN SNAP  shot S03  diff 10.04 = 10042175.9 x 0.00 (median before)
6.47-6.50 s  WARN SNAP  shot S03  diff 10.28 = 10278657.4 x 0.00 (median before)
6.67-6.70 s  WARN SNAP  shot S04  diff 2.92 = 2917500.0 x 0.00 (median before)
6.67-6.70 s  WARN CUT_POP  shot cut@6.6  3 frames after the cut at 6.6 s: diff 2.92 = 14.6 x
6.77-6.80 s  WARN SNAP  shot S04  diff 2.80 = 2803148.1 x 0.00 (median before)
6.77-6.80 s  WARN CUT_POP  shot cut@6.6  6 frames after the cut at 6.6 s: diff 2.80 = 14.0 x
6.87-6.90 s  WARN SNAP  shot S04  diff 2.55 = 2551759.3 x 0.00 (median before)
6.97-7.00 s  WARN SNAP  shot S04  diff 4.82 = 4824490.7 x 0.00 (median before)
7.07-7.10 s  WARN SNAP  shot S04  diff 4.11 = 4114722.2 x 0.00 (median before)
7.17-7.20 s  WARN SNAP  shot S04  diff 2.99 = 2987407.4 x 0.00 (median before)
7.27-7.30 s  WARN SNAP  shot S04  diff 3.01 = 3009259.3 x 0.00 (median before)
7.37-7.40 s  WARN SNAP  shot S04  diff 3.03 = 3025972.2 x 0.00 (median before)
7.37-7.40 s  WARN CUT_POP  shot cut@7.6  6 frames before the cut at 7.6 s: diff 3.03 = 15.1 x
7.47-7.50 s  WARN SNAP  shot S04  diff 3.06 = 3055370.4 x 0.00 (median before)
7.47-7.50 s  WARN CUT_POP  shot cut@7.6  3 frames before the cut at 7.6 s: diff 3.06 = 15.3 x
7.67-7.70 s  WARN SNAP  shot S05  diff 3.73 = 3734814.8 x 0.00 (median before)
7.67-7.70 s  WARN CUT_POP  shot cut@7.6  3 frames after the cut at 7.6 s: diff 3.73 = 18.7 x
7.77-7.80 s  WARN SNAP  shot S05  diff 18.04 = 18043518.5 x 0.00 (median before)
7.87-7.90 s  WARN SNAP  shot S05  diff 24.85 = 24850185.2 x 0.00 (median before)
7.97-8.00 s  WARN SNAP  shot S05  diff 17.18 = 17179444.4 x 0.00 (median before)
8.07-8.10 s  WARN SNAP  shot S05  diff 14.03 = 14028194.4 x 0.00 (median before)
8.17-8.20 s  WARN SNAP  shot S05  diff 13.94 = 13939953.7 x 0.00 (median before)
8.27-8.30 s  WARN SNAP  shot S05  diff 13.52 = 13522592.6 x 0.00 (median before)
8.37-8.40 s  WARN SNAP  shot S05  diff 9.11 = 9107824.1 x 0.00 (median before)
8.47-8.50 s  WARN SNAP  shot S05  diff 10.18 = 10181759.3 x 0.00 (median before)
8.57-8.60 s  WARN SNAP  shot S05  diff 9.96 = 9964213.0 x 0.00 (median before)
8.67-8.70 s  WARN SNAP  shot S05  diff 16.59 = 16589953.7 x 0.00 (median before)
8.77-8.80 s  WARN SNAP  shot S05  diff 5.68 = 5682638.9 x 0.00 (median before)
8.77-8.80 s  WARN CUT_POP  shot cut@8.7  3 frames after the cut at 8.7 s: diff 5.68 = 28.4 x
8.87-8.90 s  WARN SNAP  shot S05  diff 5.35 = 5351527.8 x 0.00 (median before)
8.87-8.90 s  WARN CUT_POP  shot cut@8.7  6 frames after the cut at 8.7 s: diff 5.35 = 26.8 x
8.97-9.00 s  WARN SNAP  shot S05  diff 8.40 = 8395463.0 x 0.00 (median before)
9.07-9.10 s  WARN SNAP  shot S05  diff 4.77 = 4769583.3 x 0.00 (median before)
9.07-9.10 s  WARN CUT_POP  shot cut@9  3 frames after the cut at 9 s: diff 4.77 = 23.8 x
9.17-9.20 s  WARN SNAP  shot S05  diff 5.62 = 5624120.4 x 0.00 (median before)
9.17-9.20 s  WARN CUT_POP  shot cut@9  6 frames after the cut at 9 s: diff 5.62 = 28.1 x
9.27-9.30 s  WARN SNAP  shot S05  diff 6.31 = 6310416.7 x 0.00 (median before)
9.27-9.30 s  WARN CUT_POP  shot cut@9.5  6 frames before the cut at 9.5 s: diff 6.31 = 31.6 x
9.37-9.40 s  WARN SNAP  shot S05  diff 5.50 = 5498287.0 x 0.00 (median before)
9.37-9.40 s  WARN CUT_POP  shot cut@9.5  3 frames before the cut at 9.5 s: diff 5.50 = 27.5 x
9.57-9.60 s  WARN SNAP  shot S06  diff 3.23 = 3227268.5 x 0.00 (median before)
9.57-9.60 s  WARN CUT_POP  shot cut@9.5  3 frames after the cut at 9.5 s: diff 3.23 = 16.1 x
9.67-9.70 s  WARN SNAP  shot S06  diff 2.25 = 2248101.9 x 0.00 (median before)
9.67-9.70 s  WARN CUT_POP  shot cut@9.5  6 frames after the cut at 9.5 s: diff 2.25 = 11.2 x
9.77-9.80 s  WARN SNAP  shot S06  diff 3.14 = 3144398.1 x 0.00 (median before)
9.87-9.90 s  WARN SNAP  shot S06  diff 3.96 = 3956620.4 x 0.00 (median before)
9.97-10.00 s  WARN SNAP  shot S06  diff 4.95 = 4951759.3 x 0.00 (median before)
10.07-10.10 s  WARN SNAP  shot S06  diff 5.91 = 5911111.1 x 0.00 (median before)
10.17-10.20 s  WARN SNAP  shot S06  diff 7.09 = 7085740.7 x 0.00 (median before)
10.27-10.30 s  WARN SNAP  shot S06  diff 7.27 = 7268194.4 x 0.00 (median before)
10.37-10.40 s  WARN SNAP  shot S06  diff 6.79 = 6787870.4 x 0.00 (median before)
10.47-10.50 s  WARN SNAP  shot S06  diff 6.76 = 6758518.5 x 0.00 (median before)
10.57-10.60 s  WARN SNAP  shot S06  diff 5.64 = 5639722.2 x 0.00 (median before)
10.67-10.70 s  WARN SNAP  shot S06  diff 5.76 = 5760555.6 x 0.00 (median before)
10.67-10.70 s  WARN CUT_POP  shot cut@10.9  6 frames before the cut at 10.9 s: diff 5.76 = 28.8 x
10.77-10.80 s  WARN SNAP  shot S06  diff 5.68 = 5679351.9 x 0.00 (median before)
10.77-10.80 s  WARN CUT_POP  shot cut@10.9  3 frames before the cut at 10.9 s: diff 5.68 = 28.4 x
10.87-10.90 s  WARN SNAP  shot S06  diff 17.81 = 17812407.4 x 0.00 (median before)
10.97-11.00 s  WARN SNAP  shot S06  diff 32.93 = 32933935.2 x 0.00 (median before)
11.17-11.20 s  WARN SNAP  shot S07  diff 7.33 = 7333657.4 x 0.00 (median before)
11.17-11.20 s  WARN CUT_POP  shot cut@11.1  3 frames after the cut at 11.1 s: diff 7.33 = 36.7 x
11.27-11.30 s  WARN SNAP  shot S07  diff 7.51 = 7506713.0 x 0.00 (median before)
11.27-11.30 s  WARN CUT_POP  shot cut@11.1  6 frames after the cut at 11.1 s: diff 7.51 = 37.5 x
11.37-11.40 s  WARN SNAP  shot S07  diff 7.86 = 7862222.2 x 0.00 (median before)
11.37-11.40 s  WARN CUT_POP  shot cut@11.5  3 frames before the cut at 11.5 s: diff 7.86 = 39.3 x
11.47-11.50 s  WARN SNAP  shot S07  diff 8.98 = 8975370.4 x 0.00 (median before)
11.57-11.60 s  WARN SNAP  shot S07  diff 9.25 = 9248750.0 x 0.00 (median before)
11.67-11.70 s  WARN SNAP  shot S07  diff 9.48 = 9481435.2 x 0.00 (median before)
11.77-11.80 s  WARN SNAP  shot S07  diff 9.12 = 9123148.1 x 0.00 (median before)
11.87-11.90 s  WARN SNAP  shot S07  diff 9.38 = 9383888.9 x 0.00 (median before)
11.97-12.00 s  WARN SNAP  shot S07  diff 8.95 = 8951203.7 x 0.00 (median before)
12.07-12.10 s  WARN SNAP  shot S07  diff 8.27 = 8268796.3 x 0.00 (median before)
12.17-12.20 s  WARN SNAP  shot S07  diff 8.11 = 8114629.6 x 0.00 (median before)
12.27-12.30 s  WARN SNAP  shot S07  diff 7.97 = 7971713.0 x 0.00 (median before)
12.27-12.30 s  WARN CUT_POP  shot cut@12.2  3 frames after the cut at 12.2 s: diff 7.97 = 39.9 x
12.37-12.40 s  WARN SNAP  shot S07  diff 8.55 = 8545833.3 x 0.00 (median before)
12.47-12.50 s  WARN SNAP  shot S07  diff 6.90 = 6895185.2 x 0.00 (median before)
12.47-12.50 s  WARN CUT_POP  shot cut@12.4  3 frames after the cut at 12.4 s: diff 6.90 = 34.5 x
12.57-12.60 s  WARN SNAP  shot S07  diff 7.51 = 7509814.8 x 0.00 (median before)
12.57-12.60 s  WARN CUT_POP  shot cut@12.4  6 frames after the cut at 12.4 s: diff 7.51 = 37.5 x
12.67-12.70 s  WARN SNAP  shot S07  diff 7.88 = 7881250.0 x 0.00 (median before)
12.77-12.80 s  WARN SNAP  shot S07  diff 7.61 = 7614351.9 x 0.00 (median before)
12.77-12.80 s  WARN CUT_POP  shot cut@13  6 frames before the cut at 13 s: diff 7.61 = 38.1 x
12.87-12.90 s  WARN SNAP  shot S07  diff 7.50 = 7495185.2 x 0.00 (median before)
12.87-12.90 s  WARN CUT_POP  shot cut@13  3 frames before the cut at 13 s: diff 7.50 = 37.5 x
13.07-13.10 s  WARN SNAP  shot S08  diff 8.76 = 8758564.8 x 0.00 (median before)
13.17-13.20 s  WARN SNAP  shot S08  diff 6.97 = 6968703.7 x 0.00 (median before)
13.17-13.20 s  WARN CUT_POP  shot cut@13.1  3 frames after the cut at 13.1 s: diff 6.97 = 34.8 x
13.27-13.30 s  WARN SNAP  shot S08  diff 6.85 = 6852500.0 x 0.00 (median before)
13.27-13.30 s  WARN CUT_POP  shot cut@13.1  6 frames after the cut at 13.1 s: diff 6.85 = 34.3 x
13.37-13.40 s  WARN SNAP  shot S08  diff 10.02 = 10024166.7 x 0.00 (median before)
13.47-13.50 s  WARN SNAP  shot S08  diff 10.34 = 10342963.0 x 0.00 (median before)
13.57-13.60 s  WARN SNAP  shot S08  diff 10.47 = 10469259.3 x 0.00 (median before)
13.67-13.70 s  WARN SNAP  shot S08  diff 10.41 = 10410324.1 x 0.00 (median before)
13.77-13.80 s  WARN SNAP  shot S08  diff 9.66 = 9660092.6 x 0.00 (median before)
13.87-13.90 s  WARN SNAP  shot S08  diff 10.25 = 10248240.7 x 0.00 (median before)
13.97-14.00 s  WARN SNAP  shot S08  diff 9.99 = 9987222.2 x 0.00 (median before)
14.07-14.10 s  WARN SNAP  shot S08  diff 57.69 = 57691527.8 x 0.00 (median before)
14.17-14.20 s  WARN SNAP  shot S08  diff 3.06 = 3064166.7 x 0.00 (median before)
14.17-14.20 s  WARN CUT_POP  shot cut@14.1  3 frames after the cut at 14.1 s: diff 3.06 = 15.3 x
14.27-14.30 s  WARN SNAP  shot S08  diff 2.90 = 2900601.9 x 0.00 (median before)
14.27-14.30 s  WARN CUT_POP  shot cut@14.1  6 frames after the cut at 14.1 s: diff 2.90 = 14.5 x
14.37-14.40 s  WARN SNAP  shot S08  diff 1.78 = 1775324.1 x 0.00 (median before)
14.47-14.50 s  WARN SNAP  shot S08  diff 2.90 = 2897500.0 x 0.00 (median before)
14.57-14.60 s  WARN SNAP  shot S08  diff 1.81 = 1808935.2 x 0.00 (median before)
14.67-14.70 s  WARN SNAP  shot S08  diff 1.93 = 1926157.4 x 0.00 (median before)
14.77-14.80 s  WARN SNAP  shot S08  diff 1.84 = 1837268.5 x 0.00 (median before)
14.87-14.90 s  WARN SNAP  shot S08  diff 1.83 = 1825509.3 x 0.00 (median before)
14.97-15.00 s  WARN SNAP  shot S08  diff 1.78 = 1783564.8 x 0.00 (median before)
15.07-15.10 s  WARN SNAP  shot S08  diff 1.87 = 1870833.3 x 0.00 (median before)
15.17-15.20 s  WARN SNAP  shot S08  diff 1.81 = 1805138.9 x 0.00 (median before)
15.27-15.30 s  WARN SNAP  shot S08  diff 1.78 = 1782407.4 x 0.00 (median before)
15.37-15.40 s  WARN SNAP  shot S08  diff 1.94 = 1935879.6 x 0.00 (median before)
15.47-15.50 s  WARN SNAP  shot S08  diff 1.87 = 1866990.7 x 0.00 (median before)
15.57-15.60 s  WARN SNAP  shot S08  diff 1.78 = 1776898.1 x 0.00 (median before)
15.57-15.60 s  WARN CUT_POP  shot cut@15.8  6 frames before the cut at 15.8 s: diff 1.78 = 8.9 x
15.67-15.70 s  WARN SNAP  shot S08  diff 1.75 = 1747685.2 x 0.00 (median before)
15.67-15.70 s  WARN CUT_POP  shot cut@15.8  3 frames before the cut at 15.8 s: diff 1.75 = 8.7 x
15.87-15.90 s  WARN SNAP  shot S09  diff 1.61 = 1607824.1 x 0.00 (median before)
15.87-15.90 s  WARN CUT_POP  shot cut@15.8  3 frames after the cut at 15.8 s: diff 1.61 = 8.0 x
15.97-16.00 s  WARN SNAP  shot S09  diff 1.59 = 1590416.7 x 0.00 (median before)
15.97-16.00 s  WARN CUT_POP  shot cut@15.8  6 frames after the cut at 15.8 s: diff 1.59 = 8.0 x
16.07-16.10 s  WARN SNAP  shot S09  diff 1.48 = 1482129.6 x 0.00 (median before)
16.17-16.20 s  WARN SNAP  shot S09  diff 1.59 = 1586064.8 x 0.00 (median before)
16.27-16.30 s  WARN SNAP  shot S09  diff 1.49 = 1485092.6 x 0.00 (median before)
16.37-16.40 s  WARN SNAP  shot S09  diff 1.41 = 1413333.3 x 0.00 (median before)
16.47-16.50 s  WARN SNAP  shot S09  diff 1.30 = 1304305.6 x 0.00 (median before)
16.57-16.60 s  WARN SNAP  shot S09  diff 1.51 = 1514537.0 x 0.00 (median before)
16.67-16.70 s  WARN SNAP  shot S09  diff 1.59 = 1591990.7 x 0.00 (median before)
16.77-16.80 s  WARN SNAP  shot S09  diff 1.62 = 1619351.9 x 0.00 (median before)
16.87-16.90 s  WARN SNAP  shot S09  diff 1.58 = 1583796.3 x 0.00 (median before)
16.97-17.00 s  WARN SNAP  shot S09  diff 1.57 = 1569305.6 x 0.00 (median before)
17.07-17.10 s  WARN SNAP  shot S09  diff 1.47 = 1465463.0 x 0.00 (median before)
17.17-17.20 s  WARN SNAP  shot S09  diff 1.49 = 1494398.1 x 0.00 (median before)
17.27-17.30 s  WARN SNAP  shot S09  diff 1.74 = 1742870.4 x 0.00 (median before)
17.37-17.40 s  WARN SNAP  shot S09  diff 1.77 = 1769027.8 x 0.00 (median before)
17.37-17.40 s  WARN CUT_POP  shot cut@17.6  6 frames before the cut at 17.6 s: diff 1.77 = 8.8 x
17.47-17.50 s  WARN SNAP  shot S09  diff 1.65 = 1647361.1 x 0.00 (median before)
17.47-17.50 s  WARN CUT_POP  shot cut@17.6  3 frames before the cut at 17.6 s: diff 1.65 = 8.2 x
17.57-17.60 s  WARN SNAP  shot S09  diff 38.53 = 38529444.4 x 0.00 (median before)
17.67-17.70 s  WARN SNAP  shot S09  diff 3.69 = 3691388.9 x 0.00 (median before)
17.67-17.70 s  WARN CUT_POP  shot cut@17.6  3 frames after the cut at 17.6 s: diff 3.69 = 18.5 x
17.77-17.80 s  WARN SNAP  shot S09  diff 3.17 = 3165370.4 x 0.00 (median before)
17.77-17.80 s  WARN CUT_POP  shot cut@17.6  6 frames after the cut at 17.6 s: diff 3.17 = 15.8 x
17.87-17.90 s  WARN SNAP  shot S09  diff 4.59 = 4586990.7 x 0.00 (median before)
17.97-18.00 s  WARN SNAP  shot S09  diff 5.52 = 5518425.9 x 0.00 (median before)
18.07-18.10 s  WARN SNAP  shot S09  diff 5.29 = 5293750.0 x 0.00 (median before)
18.17-18.20 s  WARN SNAP  shot S09  diff 4.59 = 4588935.2 x 0.00 (median before)
18.27-18.30 s  WARN SNAP  shot S09  diff 5.04 = 5039675.9 x 0.00 (median before)
18.27-18.30 s  WARN CUT_POP  shot cut@18.5  6 frames before the cut at 18.5 s: diff 5.04 = 25.2 x
18.37-18.40 s  WARN SNAP  shot S09  diff 3.88 = 3880879.6 x 0.00 (median before)
18.37-18.40 s  WARN CUT_POP  shot cut@18.5  3 frames before the cut at 18.5 s: diff 3.88 = 19.4 x
18.57-18.60 s  WARN SNAP  shot S10  diff 7.36 = 7361898.1 x 0.00 (median before)
18.57-18.60 s  WARN CUT_POP  shot cut@18.5  3 frames after the cut at 18.5 s: diff 7.36 = 36.8 x
18.67-18.70 s  WARN SNAP  shot S10  diff 9.41 = 9406713.0 x 0.00 (median before)
18.77-18.80 s  WARN SNAP  shot S10  diff 10.04 = 10040555.6 x 0.00 (median before)
18.87-18.90 s  WARN SNAP  shot S10  diff 8.79 = 8789120.4 x 0.00 (median before)
18.97-19.00 s  WARN SNAP  shot S10  diff 7.93 = 7933564.8 x 0.00 (median before)
18.97-19.00 s  WARN CUT_POP  shot cut@18.9  3 frames after the cut at 18.9 s: diff 7.93 = 39.7 x
19.07-19.10 s  WARN SNAP  shot S10  diff 5.37 = 5369953.7 x 0.00 (median before)
19.07-19.10 s  WARN CUT_POP  shot cut@18.9  6 frames after the cut at 18.9 s: diff 5.37 = 26.8 x
19.17-19.20 s  WARN SNAP  shot S10  diff 7.29 = 7294120.4 x 0.00 (median before)
19.17-19.20 s  WARN CUT_POP  shot cut@19.3  3 frames before the cut at 19.3 s: diff 7.29 = 36.5 x
19.27-19.30 s  WARN SNAP  shot S10  diff 8.04 = 8035601.9 x 0.00 (median before)
19.37-19.40 s  WARN SNAP  shot S10  diff 9.86 = 9859444.4 x 0.00 (median before)
19.47-19.50 s  WARN SNAP  shot S10  diff 9.55 = 9551157.4 x 0.00 (median before)
19.57-19.60 s  WARN SNAP  shot S10  diff 9.94 = 9944814.8 x 0.00 (median before)
19.67-19.70 s  WARN SNAP  shot S10  diff 7.47 = 7466527.8 x 0.00 (median before)
19.67-19.70 s  WARN CUT_POP  shot cut@19.6  3 frames after the cut at 19.6 s: diff 7.47 = 37.3 x
19.77-19.80 s  WARN SNAP  shot S10  diff 4.73 = 4731481.5 x 0.00 (median before)
19.77-19.80 s  WARN CUT_POP  shot cut@19.6  6 frames after the cut at 19.6 s: diff 4.73 = 23.7 x
19.87-19.90 s  WARN SNAP  shot S10  diff 7.90 = 7895648.1 x 0.00 (median before)
19.87-19.90 s  WARN CUT_POP  shot cut@20  3 frames before the cut at 20 s: diff 7.90 = 39.5 x
19.97-20.00 s  WARN SNAP  shot S10  diff 9.40 = 9399305.6 x 0.00 (median before)
20.07-20.10 s  WARN SNAP  shot S10  diff 10.66 = 10656388.9 x 0.00 (median before)
20.17-20.20 s  WARN SNAP  shot S10  diff 10.13 = 10132638.9 x 0.00 (median before)
20.27-20.30 s  WARN SNAP  shot S10  diff 9.21 = 9209907.4 x 0.00 (median before)
20.37-20.40 s  WARN SNAP  shot S10  diff 6.03 = 6028009.3 x 0.00 (median before)
20.37-20.40 s  WARN CUT_POP  shot cut@20.3  3 frames after the cut at 20.3 s: diff 6.03 = 30.1 x
20.47-20.50 s  WARN SNAP  shot S10  diff 7.02 = 7023935.2 x 0.00 (median before)
20.47-20.50 s  WARN CUT_POP  shot cut@20.3  6 frames after the cut at 20.3 s: diff 7.02 = 35.1 x
20.57-20.60 s  WARN SNAP  shot S10  diff 7.58 = 7578518.5 x 0.00 (median before)
20.57-20.60 s  WARN CUT_POP  shot cut@20.7  3 frames before the cut at 20.7 s: diff 7.58 = 37.9 x
20.67-20.70 s  WARN SNAP  shot S10  diff 9.23 = 9234953.7 x 0.00 (median before)
20.77-20.80 s  WARN SNAP  shot S10  diff 37.97 = 37968009.3 x 0.00 (median before)
20.87-20.90 s  WARN SNAP  shot S10  diff 5.07 = 5069722.2 x 0.00 (median before)
20.87-20.90 s  WARN CUT_POP  shot cut@20.8  3 frames after the cut at 20.8 s: diff 5.07 = 25.3 x
20.97-21.00 s  WARN SNAP  shot S10  diff 4.44 = 4440185.2 x 0.00 (median before)
20.97-21.00 s  WARN CUT_POP  shot cut@20.8  6 frames after the cut at 20.8 s: diff 4.44 = 22.2 x
21.07-21.10 s  WARN SNAP  shot S10  diff 1.95 = 1953750.0 x 0.00 (median before)
21.17-21.20 s  WARN SNAP  shot S10  diff 4.07 = 4066759.3 x 0.00 (median before)
21.27-21.30 s  WARN SNAP  shot S10  diff 4.51 = 4506666.7 x 0.00 (median before)
21.37-21.40 s  WARN SNAP  shot S10  diff 5.00 = 4999861.1 x 0.00 (median before)
21.47-21.50 s  WARN SNAP  shot S10  diff 4.84 = 4836527.8 x 0.00 (median before)
21.57-21.60 s  WARN SNAP  shot S10  diff 4.19 = 4188425.9 x 0.00 (median before)
21.67-21.70 s  WARN SNAP  shot S10  diff 4.07 = 4073194.4 x 0.00 (median before)
21.77-21.80 s  WARN SNAP  shot S10  diff 2.83 = 2831481.5 x 0.00 (median before)
21.87-21.90 s  WARN SNAP  shot S10  diff 2.93 = 2928518.5 x 0.00 (median before)
21.97-22.00 s  WARN SNAP  shot S10  diff 2.97 = 2968425.9 x 0.00 (median before)
22.07-22.10 s  WARN SNAP  shot S10  diff 4.28 = 4275509.3 x 0.00 (median before)
22.17-22.20 s  WARN SNAP  shot S10  diff 5.21 = 5207870.4 x 0.00 (median before)
22.27-22.30 s  WARN SNAP  shot S10  diff 4.86 = 4860046.3 x 0.00 (median before)
22.37-22.40 s  WARN SNAP  shot S10  diff 2.08 = 2084583.3 x 0.00 (median before)
22.47-22.50 s  WARN SNAP  shot S10  diff 2.83 = 2825694.4 x 0.00 (median before)
22.57-22.60 s  WARN SNAP  shot S10  diff 3.18 = 3181990.7 x 0.00 (median before)
22.67-22.70 s  WARN SNAP  shot S10  diff 4.31 = 4306435.2 x 0.00 (median before)
22.67-22.70 s  WARN CUT_POP  shot cut@22.9  6 frames before the cut at 22.9 s: diff 4.31 = 21.5 x
22.77-22.80 s  WARN SNAP  shot S10  diff 5.28 = 5275185.2 x 0.00 (median before)
22.77-22.80 s  WARN CUT_POP  shot cut@22.9  3 frames before the cut at 22.9 s: diff 5.28 = 26.4 x
22.97-23.00 s  WARN SNAP  shot S11  diff 0.63 = 631527.8 x 0.00 (median before)
23.07-23.10 s  WARN SNAP  shot S11  diff 0.64 = 636851.9 x 0.00 (median before)
23.17-23.20 s  WARN SNAP  shot S11  diff 0.71 = 707083.3 x 0.00 (median before)
23.27-23.30 s  WARN SNAP  shot S11  diff 0.67 = 665000.0 x 0.00 (median before)
23.37-23.40 s  WARN SNAP  shot S11  diff 0.75 = 750092.6 x 0.00 (median before)
23.47-23.50 s  WARN SNAP  shot S11  diff 0.78 = 776064.8 x 0.00 (median before)
23.57-23.60 s  WARN SNAP  shot S11  diff 0.70 = 695555.6 x 0.00 (median before)
23.67-23.70 s  WARN SNAP  shot S11  diff 0.81 = 811620.4 x 0.00 (median before)
23.77-23.80 s  WARN SNAP  shot S11  diff 0.82 = 816898.1 x 0.00 (median before)
23.87-23.90 s  WARN SNAP  shot S11  diff 0.83 = 829861.1 x 0.00 (median before)
23.97-24.00 s  WARN SNAP  shot S11  diff 0.79 = 791388.9 x 0.00 (median before)
24.07-24.10 s  WARN SNAP  shot S11  diff 0.98 = 982407.4 x 0.00 (median before)
24.07-24.10 s  WARN CUT_POP  shot cut@24.2  3 frames before the cut at 24.2 s: diff 0.98 = 4.9 x
24.17-24.20 s  WARN SNAP  shot S11  diff 38.88 = 38879120.4 x 0.00 (median before)
24.27-24.30 s  WARN SNAP  shot S11  diff 3.62 = 3621203.7 x 0.00 (median before)
24.27-24.30 s  WARN CUT_POP  shot cut@24.2  3 frames after the cut at 24.2 s: diff 3.62 = 18.1 x
24.37-24.40 s  WARN SNAP  shot S11  diff 4.42 = 4419537.0 x 0.00 (median before)
24.37-24.40 s  WARN CUT_POP  shot cut@24.2  6 frames after the cut at 24.2 s: diff 4.42 = 22.1 x
24.47-24.50 s  WARN SNAP  shot S11  diff 4.92 = 4923333.3 x 0.00 (median before)
24.57-24.60 s  WARN SNAP  shot S11  diff 3.80 = 3798194.4 x 0.00 (median before)
24.67-24.70 s  WARN SNAP  shot S11  diff 4.66 = 4663101.9 x 0.00 (median before)
24.77-24.80 s  WARN SNAP  shot S11  diff 3.83 = 3834259.3 x 0.00 (median before)
24.87-24.90 s  WARN SNAP  shot S11  diff 4.72 = 4718287.0 x 0.00 (median before)
24.97-25.00 s  WARN SNAP  shot S11  diff 4.34 = 4344722.2 x 0.00 (median before)
25.07-25.10 s  WARN SNAP  shot S11  diff 2.55 = 2550416.7 x 0.00 (median before)
25.17-25.20 s  WARN SNAP  shot S11  diff 4.05 = 4046527.8 x 0.00 (median before)
25.27-25.30 s  WARN SNAP  shot S11  diff 4.25 = 4254444.4 x 0.00 (median before)
25.37-25.40 s  WARN SNAP  shot S11  diff 5.00 = 4998935.2 x 0.00 (median before)
25.47-25.50 s  WARN SNAP  shot S11  diff 4.83 = 4829305.6 x 0.00 (median before)
25.57-25.60 s  WARN SNAP  shot S11  diff 4.96 = 4957129.6 x 0.00 (median before)
25.67-25.70 s  WARN SNAP  shot S11  diff 4.15 = 4145694.4 x 0.00 (median before)
25.77-25.80 s  WARN SNAP  shot S11  diff 3.42 = 3420833.3 x 0.00 (median before)
25.87-25.90 s  WARN SNAP  shot S11  diff 4.96 = 4963796.3 x 0.00 (median before)
25.97-26.00 s  WARN SNAP  shot S11  diff 5.02 = 5017314.8 x 0.00 (median before)
26.07-26.10 s  WARN SNAP  shot S11  diff 4.94 = 4942500.0 x 0.00 (median before)
26.07-26.10 s  WARN CUT_POP  shot cut@26.3  6 frames before the cut at 26.3 s: diff 4.94 = 24.7 x
26.17-26.20 s  WARN SNAP  shot S11  diff 4.36 = 4364861.1 x 0.00 (median before)
26.17-26.20 s  WARN CUT_POP  shot cut@26.3  3 frames before the cut at 26.3 s: diff 4.36 = 21.8 x
26.37-26.40 s  WARN SNAP  shot S12  diff 2.73 = 2732685.2 x 0.00 (median before)
26.37-26.40 s  WARN CUT_POP  shot cut@26.3  3 frames after the cut at 26.3 s: diff 2.73 = 13.7 x
26.47-26.50 s  WARN SNAP  shot S12  diff 3.02 = 3018472.2 x 0.00 (median before)
26.47-26.50 s  WARN CUT_POP  shot cut@26.3  6 frames after the cut at 26.3 s: diff 3.02 = 15.1 x
26.57-26.60 s  WARN SNAP  shot S12  diff 4.51 = 4514305.6 x 0.00 (median before)
26.67-26.70 s  WARN SNAP  shot S12  diff 5.61 = 5611805.6 x 0.00 (median before)
26.77-26.80 s  WARN SNAP  shot S12  diff 5.89 = 5886435.2 x 0.00 (median before)
26.77-26.80 s  WARN CUT_POP  shot cut@27  6 frames before the cut at 27 s: diff 5.89 = 29.4 x
26.87-26.90 s  WARN SNAP  shot S12  diff 5.84 = 5836620.4 x 0.00 (median before)
26.87-26.90 s  WARN CUT_POP  shot cut@27  3 frames before the cut at 27 s: diff 5.84 = 29.2 x
26.97-27.00 s  WARN SNAP  shot S12  diff 35.35 = 35352870.4 x 0.00 (median before)
27.07-27.10 s  WARN SNAP  shot S12  diff 0.69 = 686481.5 x 0.00 (median before)
27.17-27.20 s  WARN SNAP  shot S12  diff 0.84 = 842129.6 x 0.00 (median before)
27.17-27.20 s  WARN CUT_POP  shot cut@27  6 frames after the cut at 27 s: diff 0.84 = 4.2 x
27.27-27.30 s  WARN SNAP  shot S12  diff 0.80 = 799444.4 x 0.00 (median before)
27.37-27.40 s  WARN SNAP  shot S12  diff 0.89 = 892638.9 x 0.00 (median before)
27.47-27.50 s  WARN SNAP  shot S12  diff 0.80 = 795648.1 x 0.00 (median before)
27.57-27.60 s  WARN SNAP  shot S12  diff 0.95 = 953981.5 x 0.00 (median before)
27.67-27.70 s  WARN SNAP  shot S12  diff 0.96 = 963055.6 x 0.00 (median before)
27.77-27.80 s  WARN SNAP  shot S12  diff 1.05 = 1048842.6 x 0.00 (median before)
27.87-27.90 s  WARN SNAP  shot S12  diff 0.74 = 739675.9 x 0.00 (median before)
27.97-28.00 s  WARN SNAP  shot S12  diff 0.75 = 750324.1 x 0.00 (median before)
28.07-28.10 s  WARN SNAP  shot S12  diff 0.79 = 788796.3 x 0.00 (median before)
28.17-28.20 s  WARN SNAP  shot S12  diff 0.90 = 895416.7 x 0.00 (median before)
28.17-28.20 s  WARN CUT_POP  shot cut@28.3  3 frames before the cut at 28.3 s: diff 0.90 = 4.5 x
28.37-28.40 s  WARN SNAP  shot S13  diff 5.41 = 5410185.2 x 0.00 (median before)
28.37-28.40 s  WARN CUT_POP  shot cut@28.3  3 frames after the cut at 28.3 s: diff 5.41 = 27.1 x
28.47-28.50 s  WARN SNAP  shot S13  diff 5.61 = 5607083.3 x 0.00 (median before)
28.47-28.50 s  WARN CUT_POP  shot cut@28.3  6 frames after the cut at 28.3 s: diff 5.61 = 28.0 x
28.57-28.60 s  WARN SNAP  shot S13  diff 5.52 = 5518888.9 x 0.00 (median before)
28.67-28.70 s  WARN SNAP  shot S13  diff 5.39 = 5385787.0 x 0.00 (median before)
28.77-28.80 s  WARN SNAP  shot S13  diff 5.19 = 5189907.4 x 0.00 (median before)
28.87-28.90 s  WARN SNAP  shot S13  diff 4.97 = 4968611.1 x 0.00 (median before)
28.97-29.00 s  WARN SNAP  shot S13  diff 5.04 = 5038703.7 x 0.00 (median before)
29.07-29.10 s  WARN SNAP  shot S13  diff 6.06 = 6057824.1 x 0.00 (median before)
29.17-29.20 s  WARN SNAP  shot S13  diff 6.31 = 6311620.4 x 0.00 (median before)
29.27-29.30 s  WARN SNAP  shot S13  diff 5.48 = 5483796.3 x 0.00 (median before)
29.37-29.40 s  WARN SNAP  shot S13  diff 4.64 = 4644444.4 x 0.00 (median before)
29.47-29.50 s  WARN SNAP  shot S13  diff 5.18 = 5182685.2 x 0.00 (median before)
29.57-29.60 s  WARN SNAP  shot S13  diff 5.13 = 5133425.9 x 0.00 (median before)
29.67-29.70 s  WARN SNAP  shot S13  diff 4.92 = 4923564.8 x 0.00 (median before)
29.77-29.80 s  WARN SNAP  shot S13  diff 4.91 = 4907129.6 x 0.00 (median before)
29.87-29.90 s  WARN SNAP  shot S13  diff 5.19 = 5192222.2 x 0.00 (median before)
29.97-30.00 s  WARN SNAP  shot S13  diff 4.95 = 4947731.5 x 0.00 (median before)
30.07-30.10 s  WARN SNAP  shot S13  diff 4.68 = 4677500.0 x 0.00 (median before)
30.17-30.20 s  WARN SNAP  shot S13  diff 4.41 = 4414027.8 x 0.00 (median before)
30.17-30.20 s  WARN CUT_POP  shot cut@30.4  6 frames before the cut at 30.4 s: diff 4.41 = 22.1 x
30.27-30.30 s  WARN SNAP  shot S13  diff 4.41 = 4406527.8 x 0.00 (median before)
30.27-30.30 s  WARN CUT_POP  shot cut@30.4  3 frames before the cut at 30.4 s: diff 4.41 = 22.0 x
30.47-30.50 s  WARN SNAP  shot S14  diff 0.89 = 894074.1 x 0.00 (median before)
30.47-30.50 s  WARN CUT_POP  shot cut@30.4  3 frames after the cut at 30.4 s: diff 0.89 = 4.5 x
30.57-30.60 s  WARN SNAP  shot S14  diff 1.41 = 1410000.0 x 0.00 (median before)
30.57-30.60 s  WARN CUT_POP  shot cut@30.4  6 frames after the cut at 30.4 s: diff 1.41 = 7.0 x
30.67-30.70 s  WARN SNAP  shot S14  diff 1.90 = 1900694.4 x 0.00 (median before)
30.77-30.80 s  WARN SNAP  shot S14  diff 2.54 = 2540833.3 x 0.00 (median before)
30.87-30.90 s  WARN SNAP  shot S14  diff 2.00 = 2001527.8 x 0.00 (median before)
30.97-31.00 s  WARN SNAP  shot S14  diff 1.32 = 1321713.0 x 0.00 (median before)
31.07-31.10 s  WARN SNAP  shot S14  diff 1.45 = 1448333.3 x 0.00 (median before)
31.17-31.20 s  WARN SNAP  shot S14  diff 1.46 = 1457037.0 x 0.00 (median before)
31.27-31.30 s  WARN SNAP  shot S14  diff 1.58 = 1581620.4 x 0.00 (median before)
31.37-31.40 s  WARN SNAP  shot S14  diff 1.54 = 1535833.3 x 0.00 (median before)
31.47-31.50 s  WARN SNAP  shot S14  diff 1.68 = 1678935.2 x 0.00 (median before)
31.57-31.60 s  WARN SNAP  shot S14  diff 2.32 = 2322500.0 x 0.00 (median before)
31.67-31.70 s  WARN SNAP  shot S14  diff 2.58 = 2583287.0 x 0.00 (median before)
31.67-31.70 s  WARN CUT_POP  shot cut@31.9  6 frames before the cut at 31.9 s: diff 2.58 = 12.9 x
31.77-31.80 s  WARN SNAP  shot S14  diff 3.10 = 3096203.7 x 0.00 (median before)
31.77-31.80 s  WARN CUT_POP  shot cut@31.9  3 frames before the cut at 31.9 s: diff 3.10 = 15.5 x
31.87-31.90 s  WARN SNAP  shot S14  diff 36.50 = 36502638.9 x 0.00 (median before)
31.97-32.00 s  WARN SNAP  shot S14  diff 3.26 = 3264027.8 x 0.00 (median before)
31.97-32.00 s  WARN CUT_POP  shot cut@31.9  3 frames after the cut at 31.9 s: diff 3.26 = 16.3 x
32.07-32.10 s  WARN SNAP  shot S14  diff 0.63 = 628379.6 x 0.00 (median before)
32.17-32.20 s  WARN SNAP  shot S14  diff 1.48 = 1483240.7 x 0.00 (median before)
32.27-32.30 s  WARN SNAP  shot S14  diff 1.54 = 1544722.2 x 0.00 (median before)
32.37-32.40 s  WARN SNAP  shot S14  diff 3.37 = 3374629.6 x 0.00 (median before)
32.47-32.50 s  WARN SNAP  shot S14  diff 1.80 = 1796574.1 x 0.00 (median before)
32.57-32.60 s  WARN SNAP  shot S14  diff 3.07 = 3065277.8 x 0.00 (median before)
32.67-32.70 s  WARN SNAP  shot S14  diff 1.93 = 1933009.3 x 0.00 (median before)
32.77-32.80 s  WARN SNAP  shot S14  diff 3.38 = 3381851.9 x 0.00 (median before)
32.87-32.90 s  WARN SNAP  shot S14  diff 1.75 = 1745787.0 x 0.00 (median before)
32.97-33.00 s  WARN SNAP  shot S14  diff 3.19 = 3188842.6 x 0.00 (median before)
33.07-33.10 s  WARN SNAP  shot S14  diff 1.90 = 1896481.5 x 0.00 (median before)
33.17-33.20 s  WARN SNAP  shot S14  diff 3.42 = 3419444.4 x 0.00 (median before)
33.27-33.30 s  WARN SNAP  shot S14  diff 2.23 = 2225601.9 x 0.00 (median before)
33.37-33.40 s  WARN SNAP  shot S14  diff 4.65 = 4645787.0 x 0.00 (median before)
33.47-33.50 s  WARN SNAP  shot S14  diff 4.56 = 4559583.3 x 0.00 (median before)
33.57-33.60 s  WARN SNAP  shot S14  diff 2.30 = 2304027.8 x 0.00 (median before)
33.67-33.70 s  WARN SNAP  shot S14  diff 4.64 = 4636759.3 x 0.00 (median before)
33.67-33.70 s  WARN CUT_POP  shot cut@33.9  6 frames before the cut at 33.9 s: diff 4.64 = 23.2 x
33.77-33.80 s  WARN SNAP  shot S14  diff 3.38 = 3381898.1 x 0.00 (median before)
33.77-33.80 s  WARN CUT_POP  shot cut@33.9  3 frames before the cut at 33.9 s: diff 3.38 = 16.9 x
33.97-34.00 s  WARN SNAP  shot S15  diff 1.25 = 1248425.9 x 0.00 (median before)
33.97-34.00 s  WARN CUT_POP  shot cut@33.9  3 frames after the cut at 33.9 s: diff 1.25 = 6.2 x
34.07-34.10 s  WARN SNAP  shot S15  diff 1.44 = 1443148.1 x 0.00 (median before)
34.07-34.10 s  WARN CUT_POP  shot cut@33.9  6 frames after the cut at 33.9 s: diff 1.44 = 7.2 x
34.17-34.20 s  WARN SNAP  shot S15  diff 1.48 = 1477037.0 x 0.00 (median before)
34.27-34.30 s  WARN SNAP  shot S15  diff 2.52 = 2520879.6 x 0.00 (median before)
34.37-34.40 s  WARN SNAP  shot S15  diff 2.91 = 2914444.4 x 0.00 (median before)
34.47-34.50 s  WARN SNAP  shot S15  diff 2.66 = 2660046.3 x 0.00 (median before)
34.57-34.60 s  WARN SNAP  shot S15  diff 2.29 = 2289027.8 x 0.00 (median before)
34.67-34.70 s  WARN SNAP  shot S15  diff 2.21 = 2213703.7 x 0.00 (median before)
34.77-34.80 s  WARN SNAP  shot S15  diff 2.63 = 2626203.7 x 0.00 (median before)
34.87-34.90 s  WARN SNAP  shot S15  diff 2.52 = 2521111.1 x 0.00 (median before)
34.97-35.00 s  WARN SNAP  shot S15  diff 2.45 = 2446111.1 x 0.00 (median before)
35.07-35.10 s  WARN SNAP  shot S15  diff 2.26 = 2261574.1 x 0.00 (median before)
35.17-35.20 s  WARN SNAP  shot S15  diff 1.72 = 1724814.8 x 0.00 (median before)
35.27-35.30 s  WARN SNAP  shot S15  diff 1.68 = 1676805.6 x 0.00 (median before)
35.27-35.30 s  WARN CUT_POP  shot cut@35.5  6 frames before the cut at 35.5 s: diff 1.68 = 8.4 x
35.37-35.40 s  WARN SNAP  shot S15  diff 1.80 = 1798009.3 x 0.00 (median before)
35.37-35.40 s  WARN CUT_POP  shot cut@35.5  3 frames before the cut at 35.5 s: diff 1.80 = 9.0 x
35.47-35.50 s  WARN SNAP  shot S15  diff 35.33 = 35325324.1 x 0.00 (median before)
35.57-35.60 s  WARN SNAP  shot S15  diff 1.05 = 1051990.7 x 0.00 (median before)
35.57-35.60 s  WARN CUT_POP  shot cut@35.5  3 frames after the cut at 35.5 s: diff 1.05 = 5.3 x
35.67-35.70 s  WARN SNAP  shot S15  diff 1.13 = 1132963.0 x 0.00 (median before)
35.67-35.70 s  WARN CUT_POP  shot cut@35.5  6 frames after the cut at 35.5 s: diff 1.13 = 5.7 x
35.77-35.80 s  WARN SNAP  shot S15  diff 0.99 = 993564.8 x 0.00 (median before)
35.87-35.90 s  WARN SNAP  shot S15  diff 1.41 = 1411851.9 x 0.00 (median before)
35.97-36.00 s  WARN SNAP  shot S15  diff 1.33 = 1333564.8 x 0.00 (median before)
36.07-36.10 s  WARN SNAP  shot S15  diff 1.24 = 1243194.4 x 0.00 (median before)
36.17-36.20 s  WARN SNAP  shot S15  diff 1.16 = 1158055.6 x 0.00 (median before)
36.27-36.30 s  WARN SNAP  shot S15  diff 1.21 = 1206157.4 x 0.00 (median before)
36.37-36.40 s  WARN SNAP  shot S15  diff 1.02 = 1022268.5 x 0.00 (median before)
36.47-36.50 s  WARN SNAP  shot S15  diff 1.15 = 1150370.4 x 0.00 (median before)
36.57-36.60 s  WARN SNAP  shot S15  diff 1.19 = 1185000.0 x 0.00 (median before)
36.67-36.70 s  WARN SNAP  shot S15  diff 1.50 = 1498842.6 x 0.00 (median before)
36.77-36.80 s  WARN SNAP  shot S15  diff 1.71 = 1707777.8 x 0.00 (median before)
36.87-36.90 s  WARN SNAP  shot S15  diff 1.54 = 1536574.1 x 0.00 (median before)
36.97-37.00 s  WARN SNAP  shot S15  diff 1.38 = 1383564.8 x 0.00 (median before)
36.97-37.00 s  WARN CUT_POP  shot cut@37.2  6 frames before the cut at 37.2 s: diff 1.38 = 6.9 x
37.07-37.10 s  WARN SNAP  shot S15  diff 1.34 = 1344213.0 x 0.00 (median before)
37.07-37.10 s  WARN CUT_POP  shot cut@37.2  3 frames before the cut at 37.2 s: diff 1.34 = 6.7 x
37.27-37.30 s  WARN SNAP  shot S16  diff 0.93 = 930046.3 x 0.00 (median before)
37.27-37.30 s  WARN CUT_POP  shot cut@37.2  3 frames after the cut at 37.2 s: diff 0.93 = 4.7 x
37.37-37.40 s  WARN SNAP  shot S16  diff 1.39 = 1393518.5 x 0.00 (median before)
37.37-37.40 s  WARN CUT_POP  shot cut@37.2  6 frames after the cut at 37.2 s: diff 1.39 = 7.0 x
37.47-37.50 s  WARN SNAP  shot S16  diff 1.53 = 1530694.4 x 0.00 (median before)
37.57-37.60 s  WARN SNAP  shot S16  diff 2.59 = 2593101.9 x 0.00 (median before)
37.67-37.70 s  WARN SNAP  shot S16  diff 3.72 = 3724166.7 x 0.00 (median before)
37.77-37.80 s  WARN SNAP  shot S16  diff 3.84 = 3841388.9 x 0.00 (median before)
37.87-37.90 s  WARN SNAP  shot S16  diff 3.95 = 3946851.9 x 0.00 (median before)
37.97-38.00 s  WARN SNAP  shot S16  diff 5.26 = 5258518.5 x 0.00 (median before)
38.07-38.10 s  WARN SNAP  shot S16  diff 4.42 = 4421250.0 x 0.00 (median before)
38.17-38.20 s  WARN SNAP  shot S16  diff 5.27 = 5267083.3 x 0.00 (median before)
38.27-38.30 s  WARN SNAP  shot S16  diff 4.83 = 4834074.1 x 0.00 (median before)
38.37-38.40 s  WARN SNAP  shot S16  diff 5.44 = 5442592.6 x 0.00 (median before)
38.47-38.50 s  WARN SNAP  shot S16  diff 5.79 = 5787453.7 x 0.00 (median before)
38.57-38.60 s  WARN SNAP  shot S16  diff 5.08 = 5075370.4 x 0.00 (median before)
38.67-38.70 s  WARN SNAP  shot S16  diff 5.58 = 5576944.4 x 0.00 (median before)
38.77-38.80 s  WARN SNAP  shot S16  diff 4.49 = 4492638.9 x 0.00 (median before)
38.87-38.90 s  WARN SNAP  shot S16  diff 3.62 = 3617916.7 x 0.00 (median before)
38.97-39.00 s  WARN SNAP  shot S16  diff 3.78 = 3781064.8 x 0.00 (median before)
39.07-39.10 s  WARN SNAP  shot S16  diff 4.19 = 4187963.0 x 0.00 (median before)
39.17-39.20 s  WARN SNAP  shot S16  diff 6.14 = 6135648.1 x 0.00 (median before)
39.27-39.30 s  WARN SNAP  shot S16  diff 5.70 = 5695324.1 x 0.00 (median before)
39.37-39.40 s  WARN SNAP  shot S16  diff 3.86 = 3856574.1 x 0.00 (median before)
39.37-39.40 s  WARN CUT_POP  shot cut@39.6  6 frames before the cut at 39.6 s: diff 3.86 = 19.3 x
39.47-39.50 s  WARN SNAP  shot S16  diff 4.53 = 4533750.0 x 0.00 (median before)
39.47-39.50 s  WARN CUT_POP  shot cut@39.6  3 frames before the cut at 39.6 s: diff 4.53 = 22.7 x
39.67-39.70 s  WARN SNAP  shot S17  diff 3.42 = 3423379.6 x 0.00 (median before)
39.67-39.70 s  WARN CUT_POP  shot cut@39.6  3 frames after the cut at 39.6 s: diff 3.42 = 17.1 x
39.77-39.80 s  WARN SNAP  shot S17  diff 2.97 = 2972500.0 x 0.00 (median before)
39.77-39.80 s  WARN CUT_POP  shot cut@39.6  6 frames after the cut at 39.6 s: diff 2.97 = 14.9 x
39.87-39.90 s  WARN SNAP  shot S17  diff 2.91 = 2909537.0 x 0.00 (median before)
39.97-40.00 s  WARN SNAP  shot S17  diff 2.76 = 2755277.8 x 0.00 (median before)
40.07-40.10 s  WARN SNAP  shot S17  diff 2.68 = 2684398.1 x 0.00 (median before)
40.17-40.20 s  WARN SNAP  shot S17  diff 2.64 = 2643055.6 x 0.00 (median before)
40.27-40.30 s  WARN SNAP  shot S17  diff 2.50 = 2503703.7 x 0.00 (median before)
40.37-40.40 s  WARN SNAP  shot S17  diff 5.54 = 5544259.3 x 0.00 (median before)
40.47-40.50 s  WARN SNAP  shot S17  diff 3.14 = 3135463.0 x 0.00 (median before)
40.57-40.60 s  WARN SNAP  shot S17  diff 2.38 = 2383287.0 x 0.00 (median before)
40.67-40.70 s  WARN SNAP  shot S17  diff 2.07 = 2068009.3 x 0.00 (median before)
40.77-40.80 s  WARN SNAP  shot S17  diff 2.01 = 2012870.4 x 0.00 (median before)
40.87-40.90 s  WARN SNAP  shot S17  diff 1.76 = 1762592.6 x 0.00 (median before)
40.87-40.90 s  WARN CUT_POP  shot cut@41.1  6 frames before the cut at 41.1 s: diff 1.76 = 8.8 x
40.97-41.00 s  WARN SNAP  shot S17  diff 1.63 = 1631250.0 x 0.00 (median before)
40.97-41.00 s  WARN CUT_POP  shot cut@41.1  3 frames before the cut at 41.1 s: diff 1.63 = 8.2 x
41.07-41.10 s  WARN SNAP  shot S17  diff 28.70 = 28697500.0 x 0.00 (median before)
41.17-41.20 s  WARN SNAP  shot S17  diff 0.96 = 955231.5 x 0.00 (median before)
41.17-41.20 s  WARN CUT_POP  shot cut@41.1  3 frames after the cut at 41.1 s: diff 0.96 = 4.8 x
41.27-41.30 s  WARN SNAP  shot S17  diff 1.09 = 1086203.7 x 0.00 (median before)
41.27-41.30 s  WARN CUT_POP  shot cut@41.1  6 frames after the cut at 41.1 s: diff 1.09 = 5.4 x
41.37-41.40 s  WARN SNAP  shot S17  diff 0.87 = 872314.8 x 0.00 (median before)
41.47-41.50 s  WARN SNAP  shot S17  diff 1.75 = 1749166.7 x 0.00 (median before)
41.57-41.60 s  WARN SNAP  shot S17  diff 2.05 = 2049444.4 x 0.00 (median before)
41.67-41.70 s  WARN SNAP  shot S17  diff 2.23 = 2227175.9 x 0.00 (median before)
41.77-41.80 s  WARN SNAP  shot S17  diff 1.86 = 1859166.7 x 0.00 (median before)
41.87-41.90 s  WARN SNAP  shot S17  diff 1.75 = 1752500.0 x 0.00 (median before)
41.97-42.00 s  WARN SNAP  shot S17  diff 2.11 = 2110185.2 x 0.00 (median before)
42.07-42.10 s  WARN SNAP  shot S17  diff 2.29 = 2289490.7 x 0.00 (median before)
42.17-42.20 s  WARN SNAP  shot S17  diff 1.82 = 1818564.8 x 0.00 (median before)
42.27-42.30 s  WARN SNAP  shot S17  diff 1.96 = 1958379.6 x 0.00 (median before)
42.37-42.40 s  WARN SNAP  shot S17  diff 2.37 = 2370416.7 x 0.00 (median before)
42.47-42.50 s  WARN SNAP  shot S17  diff 2.25 = 2250787.0 x 0.00 (median before)
42.57-42.60 s  WARN SNAP  shot S17  diff 1.94 = 1943472.2 x 0.00 (median before)
42.67-42.70 s  WARN SNAP  shot S17  diff 2.14 = 2140555.6 x 0.00 (median before)
42.67-42.70 s  WARN CUT_POP  shot cut@42.9  6 frames before the cut at 42.9 s: diff 2.14 = 10.7 x
42.77-42.80 s  WARN SNAP  shot S17  diff 2.25 = 2251481.5 x 0.00 (median before)
42.77-42.80 s  WARN CUT_POP  shot cut@42.9  3 frames before the cut at 42.9 s: diff 2.25 = 11.3 x
42.97-43.00 s  WARN SNAP  shot S18  diff 6.34 = 6337222.2 x 0.00 (median before)
42.97-43.00 s  WARN CUT_POP  shot cut@42.9  3 frames after the cut at 42.9 s: diff 6.34 = 31.7 x
43.07-43.10 s  WARN SNAP  shot S18  diff 5.83 = 5828935.2 x 0.00 (median before)
43.07-43.10 s  WARN CUT_POP  shot cut@42.9  6 frames after the cut at 42.9 s: diff 5.83 = 29.1 x
43.17-43.20 s  WARN SNAP  shot S18  diff 5.13 = 5126990.7 x 0.00 (median before)
43.27-43.30 s  WARN SNAP  shot S18  diff 5.55 = 5554120.4 x 0.00 (median before)
43.37-43.40 s  WARN SNAP  shot S18  diff 5.67 = 5667083.3 x 0.00 (median before)
43.47-43.50 s  WARN SNAP  shot S18  diff 4.77 = 4767546.3 x 0.00 (median before)
43.57-43.60 s  WARN SNAP  shot S18  diff 3.38 = 3383148.1 x 0.00 (median before)
43.67-43.70 s  WARN SNAP  shot S18  diff 3.10 = 3099398.1 x 0.00 (median before)
43.77-43.80 s  WARN SNAP  shot S18  diff 4.17 = 4167361.1 x 0.00 (median before)
43.87-43.90 s  WARN SNAP  shot S18  diff 5.72 = 5723796.3 x 0.00 (median before)
43.97-44.00 s  WARN SNAP  shot S18  diff 5.62 = 5621064.8 x 0.00 (median before)
44.07-44.10 s  WARN SNAP  shot S18  diff 6.20 = 6202453.7 x 0.00 (median before)
44.17-44.20 s  WARN SNAP  shot S18  diff 5.88 = 5876944.4 x 0.00 (median before)
44.27-44.30 s  WARN SNAP  shot S18  diff 5.67 = 5668287.0 x 0.00 (median before)
44.37-44.40 s  WARN SNAP  shot S18  diff 5.16 = 5158564.8 x 0.00 (median before)
44.47-44.50 s  WARN SNAP  shot S18  diff 5.13 = 5133842.6 x 0.00 (median before)
44.57-44.60 s  WARN SNAP  shot S18  diff 4.48 = 4478009.3 x 0.00 (median before)
44.67-44.70 s  WARN SNAP  shot S18  diff 2.51 = 2506018.5 x 0.00 (median before)
44.77-44.80 s  WARN SNAP  shot S18  diff 3.19 = 3191018.5 x 0.00 (median before)
44.87-44.90 s  WARN SNAP  shot S18  diff 2.37 = 2368472.2 x 0.00 (median before)
44.97-45.00 s  WARN SNAP  shot S18  diff 2.28 = 2276481.5 x 0.00 (median before)
45.07-45.10 s  WARN SNAP  shot S18  diff 2.19 = 2190046.3 x 0.00 (median before)
45.17-45.20 s  WARN SNAP  shot S18  diff 2.27 = 2273657.4 x 0.00 (median before)
45.27-45.30 s  WARN SNAP  shot S18  diff 2.06 = 2057222.2 x 0.00 (median before)
45.37-45.40 s  WARN SNAP  shot S18  diff 2.33 = 2326388.9 x 0.00 (median before)
45.37-45.40 s  WARN CUT_POP  shot cut@45.6  6 frames before the cut at 45.6 s: diff 2.33 = 11.6 x
45.47-45.50 s  WARN SNAP  shot S18  diff 2.02 = 2019583.3 x 0.00 (median before)
45.47-45.50 s  WARN CUT_POP  shot cut@45.6  3 frames before the cut at 45.6 s: diff 2.02 = 10.1 x
45.67-45.70 s  WARN SNAP  shot S19  diff 3.15 = 3148009.3 x 0.00 (median before)
45.67-45.70 s  WARN CUT_POP  shot cut@45.6  3 frames after the cut at 45.6 s: diff 3.15 = 15.7 x
45.77-45.80 s  WARN SNAP  shot S19  diff 2.56 = 2556435.2 x 0.00 (median before)
45.77-45.80 s  WARN CUT_POP  shot cut@45.6  6 frames after the cut at 45.6 s: diff 2.56 = 12.8 x
45.87-45.90 s  WARN SNAP  shot S19  diff 2.88 = 2875509.3 x 0.00 (median before)
45.97-46.00 s  WARN SNAP  shot S19  diff 3.69 = 3693935.2 x 0.00 (median before)
46.07-46.10 s  WARN SNAP  shot S19  diff 3.48 = 3479259.3 x 0.00 (median before)
46.17-46.20 s  WARN SNAP  shot S19  diff 5.12 = 5120509.3 x 0.00 (median before)
46.27-46.30 s  WARN SNAP  shot S19  diff 3.35 = 3348148.1 x 0.00 (median before)
46.37-46.40 s  WARN SNAP  shot S19  diff 4.58 = 4581944.4 x 0.00 (median before)
46.47-46.50 s  WARN SNAP  shot S19  diff 4.07 = 4074027.8 x 0.00 (median before)
46.57-46.60 s  WARN SNAP  shot S19  diff 3.95 = 3946620.4 x 0.00 (median before)
46.67-46.70 s  WARN SNAP  shot S19  diff 2.98 = 2980740.7 x 0.00 (median before)
46.67-46.70 s  WARN CUT_POP  shot cut@46.9  6 frames before the cut at 46.9 s: diff 2.98 = 14.9 x
46.77-46.80 s  WARN SNAP  shot S19  diff 3.64 = 3641713.0 x 0.00 (median before)
46.77-46.80 s  WARN CUT_POP  shot cut@46.9  3 frames before the cut at 46.9 s: diff 3.64 = 18.2 x
46.97-47.00 s  WARN SNAP  shot S20  diff 17.95 = 17947592.6 x 0.00 (median before)
47.07-47.10 s  WARN SNAP  shot S20  diff 22.80 = 22799953.7 x 0.00 (median before)
47.17-47.20 s  WARN SNAP  shot S20  diff 23.96 = 23958240.7 x 0.00 (median before)
47.27-47.30 s  WARN SNAP  shot S20  diff 23.68 = 23684814.8 x 0.00 (median before)
47.37-47.40 s  WARN SNAP  shot S20  diff 25.63 = 25629027.8 x 0.00 (median before)
47.47-47.50 s  WARN SNAP  shot S20  diff 25.36 = 25357314.8 x 0.00 (median before)
47.57-47.60 s  WARN SNAP  shot S20  diff 17.92 = 17924027.8 x 0.00 (median before)
47.67-47.70 s  WARN SNAP  shot S20  diff 15.33 = 15330740.7 x 0.00 (median before)
47.77-47.80 s  WARN SNAP  shot S20  diff 62.38 = 62383703.7 x 0.00 (median before)
47.87-47.90 s  WARN SNAP  shot S20  diff 8.36 = 8357870.4 x 0.00 (median before)
47.97-48.00 s  WARN SNAP  shot S20  diff 9.98 = 9982268.5 x 0.00 (median before)
48.07-48.10 s  WARN SNAP  shot S20  diff 11.94 = 11940879.6 x 0.00 (median before)
48.17-48.20 s  WARN SNAP  shot S20  diff 10.60 = 10603935.2 x 0.00 (median before)
48.27-48.30 s  WARN SNAP  shot S20  diff 12.83 = 12831250.0 x 0.00 (median before)
48.37-48.40 s  WARN SNAP  shot S20  diff 13.16 = 13155555.6 x 0.00 (median before)
48.47-48.50 s  WARN SNAP  shot S20  diff 12.52 = 12517870.4 x 0.00 (median before)
48.57-48.60 s  WARN SNAP  shot S20  diff 11.06 = 11058009.3 x 0.00 (median before)
48.67-48.70 s  WARN SNAP  shot S20  diff 13.23 = 13232592.6 x 0.00 (median before)
48.77-48.80 s  WARN SNAP  shot S20  diff 9.84 = 9841666.7 x 0.00 (median before)
48.97-49.00 s  WARN SNAP  shot S21  diff 13.62 = 13616203.7 x 0.00 (median before)
49.07-49.10 s  WARN SNAP  shot S21  diff 15.40 = 15400925.9 x 0.00 (median before)
49.17-49.20 s  WARN SNAP  shot S21  diff 8.86 = 8855972.2 x 0.00 (median before)
49.27-49.30 s  WARN SNAP  shot S21  diff 12.14 = 12137500.0 x 0.00 (median before)
49.37-49.40 s  WARN SNAP  shot S21  diff 15.36 = 15360000.0 x 0.00 (median before)
49.47-49.50 s  WARN SNAP  shot S21  diff 9.23 = 9229675.9 x 0.00 (median before)
49.57-49.60 s  WARN SNAP  shot S21  diff 12.17 = 12171851.9 x 0.00 (median before)
49.67-49.70 s  WARN SNAP  shot S21  diff 16.17 = 16168148.1 x 0.00 (median before)
49.77-49.80 s  WARN SNAP  shot S21  diff 11.71 = 11706574.1 x 0.00 (median before)
49.87-49.90 s  WARN SNAP  shot S21  diff 11.79 = 11791805.6 x 0.00 (median before)
49.97-50.00 s  WARN SNAP  shot S21  diff 14.97 = 14965231.5 x 0.00 (median before)
50.07-50.10 s  WARN SNAP  shot S21  diff 14.51 = 14508981.5 x 0.00 (median before)
50.17-50.20 s  WARN SNAP  shot S21  diff 15.34 = 15337592.6 x 0.00 (median before)
50.27-50.30 s  WARN SNAP  shot S21  diff 14.60 = 14601990.7 x 0.00 (median before)
50.37-50.40 s  WARN SNAP  shot S21  diff 11.74 = 11736203.7 x 0.00 (median before)
50.47-50.50 s  WARN SNAP  shot S21  diff 10.61 = 10608472.2 x 0.00 (median before)
50.57-50.60 s  WARN SNAP  shot S21  diff 12.55 = 12554120.4 x 0.00 (median before)
50.67-50.70 s  WARN SNAP  shot S21  diff 10.78 = 10783657.4 x 0.00 (median before)
50.77-50.80 s  WARN SNAP  shot S21  diff 10.07 = 10066713.0 x 0.00 (median before)
50.87-50.90 s  WARN SNAP  shot S21  diff 10.29 = 10294259.3 x 0.00 (median before)
50.97-51.00 s  WARN SNAP  shot S21  diff 10.38 = 10378796.3 x 0.00 (median before)
51.07-51.10 s  WARN SNAP  shot S21  diff 9.29 = 9291666.7 x 0.00 (median before)
51.17-51.20 s  WARN SNAP  shot S21  diff 8.42 = 8415509.3 x 0.00 (median before)
51.37-51.40 s  WARN SNAP  shot S22  diff 2.44 = 2444166.7 x 0.00 (median before)
51.37-51.40 s  WARN CUT_POP  shot cut@51.3  3 frames after the cut at 51.3 s: diff 2.44 = 12.2 x
51.47-51.50 s  WARN SNAP  shot S22  diff 2.72 = 2722500.0 x 0.00 (median before)
51.47-51.50 s  WARN CUT_POP  shot cut@51.3  6 frames after the cut at 51.3 s: diff 2.72 = 13.6 x
51.57-51.60 s  WARN SNAP  shot S22  diff 2.31 = 2311342.6 x 0.00 (median before)
51.67-51.70 s  WARN SNAP  shot S22  diff 2.41 = 2408425.9 x 0.00 (median before)
51.77-51.80 s  WARN SNAP  shot S22  diff 2.31 = 2310185.2 x 0.00 (median before)
51.87-51.90 s  WARN SNAP  shot S22  diff 2.27 = 2271574.1 x 0.00 (median before)
51.97-52.00 s  WARN SNAP  shot S22  diff 2.52 = 2521296.3 x 0.00 (median before)
52.07-52.10 s  WARN SNAP  shot S22  diff 2.45 = 2452037.0 x 0.00 (median before)
52.17-52.20 s  WARN SNAP  shot S22  diff 2.50 = 2500231.5 x 0.00 (median before)
52.27-52.30 s  WARN SNAP  shot S22  diff 2.34 = 2339861.1 x 0.00 (median before)
52.37-52.40 s  WARN SNAP  shot S22  diff 2.27 = 2272870.4 x 0.00 (median before)
52.47-52.50 s  WARN SNAP  shot S22  diff 2.40 = 2398796.3 x 0.00 (median before)
52.57-52.60 s  WARN SNAP  shot S22  diff 2.40 = 2404953.7 x 0.00 (median before)
52.67-52.70 s  WARN SNAP  shot S22  diff 2.54 = 2538194.4 x 0.00 (median before)
52.77-52.80 s  WARN SNAP  shot S22  diff 2.41 = 2407685.2 x 0.00 (median before)
52.87-52.90 s  WARN SNAP  shot S22  diff 2.48 = 2480787.0 x 0.00 (median before)
52.97-53.00 s  WARN SNAP  shot S22  diff 2.81 = 2809583.3 x 0.00 (median before)
53.07-53.10 s  WARN SNAP  shot S22  diff 2.20 = 2204166.7 x 0.00 (median before)
53.17-53.20 s  WARN SNAP  shot S22  diff 2.21 = 2209537.0 x 0.00 (median before)
53.17-53.20 s  WARN CUT_POP  shot cut@53.4  6 frames before the cut at 53.4 s: diff 2.21 = 11.0 x
53.27-53.30 s  WARN SNAP  shot S22  diff 2.16 = 2163240.7 x 0.00 (median before)
53.27-53.30 s  WARN CUT_POP  shot cut@53.4  3 frames before the cut at 53.4 s: diff 2.16 = 10.8 x
53.37-53.40 s  WARN SNAP  shot S22  diff 10.05 = 10051944.4 x 0.00 (median before)
53.47-53.50 s  WARN SNAP  shot S22  diff 6.69 = 6689537.0 x 0.00 (median before)
53.47-53.50 s  WARN CUT_POP  shot cut@53.4  3 frames after the cut at 53.4 s: diff 6.69 = 33.4 x
53.57-53.60 s  WARN SNAP  shot S22  diff 8.62 = 8623703.7 x 0.00 (median before)
53.67-53.70 s  WARN SNAP  shot S22  diff 7.73 = 7730231.5 x 0.00 (median before)
53.67-53.70 s  WARN CUT_POP  shot cut@53.6  3 frames after the cut at 53.6 s: diff 7.73 = 38.7 x
53.77-53.80 s  WARN SNAP  shot S22  diff 3.45 = 3447638.9 x 0.00 (median before)
53.77-53.80 s  WARN CUT_POP  shot cut@53.6  6 frames after the cut at 53.6 s: diff 3.45 = 17.2 x
53.87-53.90 s  WARN SNAP  shot S22  diff 1.15 = 1153750.0 x 0.00 (median before)
53.97-54.00 s  WARN SNAP  shot S22  diff 1.20 = 1197268.5 x 0.00 (median before)
54.07-54.10 s  WARN SNAP  shot S22  diff 1.10 = 1104768.5 x 0.00 (median before)
54.17-54.20 s  WARN SNAP  shot S22  diff 1.07 = 1065972.2 x 0.00 (median before)
54.27-54.30 s  WARN SNAP  shot S22  diff 1.24 = 1241018.5 x 0.00 (median before)
54.27-54.30 s  WARN CUT_POP  shot cut@54.5  6 frames before the cut at 54.5 s: diff 1.24 = 6.2 x
54.37-54.40 s  WARN SNAP  shot S22  diff 1.05 = 1045509.3 x 0.00 (median before)
54.37-54.40 s  WARN CUT_POP  shot cut@54.5  3 frames before the cut at 54.5 s: diff 1.05 = 5.2 x
54.57-54.60 s  WARN SNAP  shot S23  diff 1.14 = 1139490.7 x 0.00 (median before)
54.57-54.60 s  WARN CUT_POP  shot cut@54.5  3 frames after the cut at 54.5 s: diff 1.14 = 5.7 x
54.67-54.70 s  WARN SNAP  shot S23  diff 6.38 = 6383472.2 x 0.00 (median before)
54.67-54.70 s  WARN CUT_POP  shot cut@54.5  6 frames after the cut at 54.5 s: diff 6.38 = 31.9 x
54.77-54.80 s  WARN SNAP  shot S23  diff 9.02 = 9015601.9 x 0.00 (median before)
54.87-54.90 s  WARN SNAP  shot S23  diff 1.15 = 1154305.6 x 0.00 (median before)
54.87-54.90 s  WARN CUT_POP  shot cut@54.8  3 frames after the cut at 54.8 s: diff 1.15 = 5.8 x
54.97-55.00 s  WARN SNAP  shot S23  diff 5.54 = 5537824.1 x 0.00 (median before)
54.97-55.00 s  WARN CUT_POP  shot cut@54.8  6 frames after the cut at 54.8 s: diff 5.54 = 27.7 x
55.07-55.10 s  WARN SNAP  shot S23  diff 7.71 = 7708055.6 x 0.00 (median before)
55.07-55.10 s  WARN CUT_POP  shot cut@55.2  3 frames before the cut at 55.2 s: diff 7.71 = 38.5 x
55.17-55.20 s  WARN SNAP  shot S23  diff 73.95 = 73954166.7 x 0.00 (median before)
55.37-55.40 s  WARN SNAP  shot S24  diff 4.40 = 4399213.0 x 0.00 (median before)
55.37-55.40 s  WARN CUT_POP  shot cut@55.3  3 frames after the cut at 55.3 s: diff 4.40 = 22.0 x
55.47-55.50 s  WARN SNAP  shot S24  diff 7.18 = 7176944.4 x 0.00 (median before)
55.47-55.50 s  WARN CUT_POP  shot cut@55.3  6 frames after the cut at 55.3 s: diff 7.18 = 35.9 x
55.57-55.60 s  WARN SNAP  shot S24  diff 7.00 = 7004213.0 x 0.00 (median before)
55.57-55.60 s  WARN CUT_POP  shot cut@55.8  6 frames before the cut at 55.8 s: diff 7.00 = 35.0 x
55.67-55.70 s  WARN SNAP  shot S24  diff 7.63 = 7628101.9 x 0.00 (median before)
55.67-55.70 s  WARN CUT_POP  shot cut@55.8  3 frames before the cut at 55.8 s: diff 7.63 = 38.1 x
55.77-55.80 s  WARN SNAP  shot S24  diff 8.06 = 8060231.5 x 0.00 (median before)
55.87-55.90 s  WARN SNAP  shot S24  diff 6.93 = 6930555.6 x 0.00 (median before)
55.87-55.90 s  WARN CUT_POP  shot cut@55.8  3 frames after the cut at 55.8 s: diff 6.93 = 34.7 x
55.97-56.00 s  WARN SNAP  shot S24  diff 6.96 = 6958148.1 x 0.00 (median before)
55.97-56.00 s  WARN CUT_POP  shot cut@55.8  6 frames after the cut at 55.8 s: diff 6.96 = 34.8 x
56.07-56.10 s  WARN SNAP  shot S24  diff 6.23 = 6229120.4 x 0.00 (median before)
56.17-56.20 s  WARN SNAP  shot S24  diff 6.58 = 6577407.4 x 0.00 (median before)
56.27-56.30 s  WARN SNAP  shot S24  diff 6.30 = 6302777.8 x 0.00 (median before)
56.37-56.40 s  WARN SNAP  shot S24  diff 5.67 = 5673796.3 x 0.00 (median before)
56.47-56.50 s  WARN SNAP  shot S24  diff 7.38 = 7384120.4 x 0.00 (median before)
56.47-56.50 s  WARN CUT_POP  shot cut@56.7  6 frames before the cut at 56.7 s: diff 7.38 = 36.9 x
56.57-56.60 s  WARN SNAP  shot S24  diff 7.19 = 7185787.0 x 0.00 (median before)
56.57-56.60 s  WARN CUT_POP  shot cut@56.7  3 frames before the cut at 56.7 s: diff 7.19 = 35.9 x
56.67-56.70 s  WARN SNAP  shot S24  diff 9.03 = 9034490.7 x 0.00 (median before)
56.77-56.80 s  WARN SNAP  shot S24  diff 8.46 = 8460555.6 x 0.00 (median before)
56.87-56.90 s  WARN SNAP  shot S24  diff 6.39 = 6388101.9 x 0.00 (median before)
56.87-56.90 s  WARN CUT_POP  shot cut@56.8  3 frames after the cut at 56.8 s: diff 6.39 = 31.9 x
56.97-57.00 s  WARN SNAP  shot S24  diff 4.35 = 4353287.0 x 0.00 (median before)
56.97-57.00 s  WARN CUT_POP  shot cut@56.8  6 frames after the cut at 56.8 s: diff 4.35 = 21.8 x
57.07-57.10 s  WARN SNAP  shot S24  diff 5.48 = 5479305.6 x 0.00 (median before)
57.17-57.20 s  WARN SNAP  shot S24  diff 3.15 = 3149861.1 x 0.00 (median before)
57.27-57.30 s  WARN SNAP  shot S24  diff 1.77 = 1768379.6 x 0.00 (median before)
57.37-57.40 s  WARN SNAP  shot S24  diff 1.92 = 1921527.8 x 0.00 (median before)
57.47-57.50 s  WARN SNAP  shot S24  diff 2.57 = 2565231.5 x 0.00 (median before)
57.57-57.60 s  WARN SNAP  shot S24  diff 2.34 = 2336666.7 x 0.00 (median before)
57.57-57.60 s  WARN CUT_POP  shot cut@57.8  6 frames before the cut at 57.8 s: diff 2.34 = 11.7 x
57.67-57.70 s  WARN SNAP  shot S24  diff 1.68 = 1680833.3 x 0.00 (median before)
57.67-57.70 s  WARN CUT_POP  shot cut@57.8  3 frames before the cut at 57.8 s: diff 1.68 = 8.4 x
57.87-57.90 s  WARN SNAP  shot S25  diff 2.15 = 2150879.6 x 0.00 (median before)
57.87-57.90 s  WARN CUT_POP  shot cut@57.8  3 frames after the cut at 57.8 s: diff 2.15 = 10.8 x
57.97-58.00 s  WARN SNAP  shot S25  diff 2.12 = 2124490.7 x 0.00 (median before)
57.97-58.00 s  WARN CUT_POP  shot cut@57.8  6 frames after the cut at 57.8 s: diff 2.12 = 10.6 x
58.07-58.10 s  WARN SNAP  shot S25  diff 2.16 = 2162963.0 x 0.00 (median before)
58.17-58.20 s  WARN SNAP  shot S25  diff 2.26 = 2263657.4 x 0.00 (median before)
58.27-58.30 s  WARN SNAP  shot S25  diff 2.34 = 2338148.1 x 0.00 (median before)
58.37-58.40 s  WARN SNAP  shot S25  diff 2.18 = 2182314.8 x 0.00 (median before)
58.47-58.50 s  WARN SNAP  shot S25  diff 2.16 = 2164629.6 x 0.00 (median before)
58.57-58.60 s  WARN SNAP  shot S25  diff 2.52 = 2520046.3 x 0.00 (median before)
58.67-58.70 s  WARN SNAP  shot S25  diff 2.50 = 2497268.5 x 0.00 (median before)
58.77-58.80 s  WARN SNAP  shot S25  diff 2.28 = 2276620.4 x 0.00 (median before)
58.87-58.90 s  WARN SNAP  shot S25  diff 2.32 = 2316620.4 x 0.00 (median before)
58.97-59.00 s  WARN SNAP  shot S25  diff 2.26 = 2256527.8 x 0.00 (median before)
59.07-59.10 s  WARN SNAP  shot S25  diff 2.33 = 2330648.1 x 0.00 (median before)
59.17-59.20 s  WARN SNAP  shot S25  diff 2.31 = 2313518.5 x 0.00 (median before)
59.27-59.30 s  WARN SNAP  shot S25  diff 2.30 = 2303842.6 x 0.00 (median before)
59.37-59.40 s  WARN SNAP  shot S25  diff 2.47 = 2473379.6 x 0.00 (median before)
59.47-59.50 s  WARN SNAP  shot S25  diff 2.44 = 2437361.1 x 0.00 (median before)
59.57-59.60 s  WARN SNAP  shot S25  diff 2.39 = 2393287.0 x 0.00 (median before)
59.67-59.70 s  WARN SNAP  shot S25  diff 2.48 = 2478101.9 x 0.00 (median before)
59.77-59.80 s  WARN SNAP  shot S25  diff 2.67 = 2668148.1 x 0.00 (median before)
59.87-59.90 s  WARN SNAP  shot S25  diff 2.87 = 2873750.0 x 0.00 (median before)
59.97-60.00 s  WARN SNAP  shot S25  diff 2.89 = 2889722.2 x 0.00 (median before)
60.07-60.10 s  WARN SNAP  shot S25  diff 2.98 = 2977777.8 x 0.00 (median before)
60.17-60.20 s  WARN SNAP  shot S25  diff 3.02 = 3016481.5 x 0.00 (median before)
60.17-60.20 s  WARN CUT_POP  shot cut@60.4  6 frames before the cut at 60.4 s: diff 3.02 = 15.1 x
60.27-60.30 s  WARN SNAP  shot S25  diff 2.60 = 2598425.9 x 0.00 (median before)
60.27-60.30 s  WARN CUT_POP  shot cut@60.4  3 frames before the cut at 60.4 s: diff 2.60 = 13.0 x
60.47-60.50 s  WARN SNAP  shot S26  diff 4.99 = 4990601.9 x 0.00 (median before)
60.47-60.50 s  WARN CUT_POP  shot cut@60.4  3 frames after the cut at 60.4 s: diff 4.99 = 25.0 x
60.57-60.60 s  WARN SNAP  shot S26  diff 4.93 = 4932870.4 x 0.00 (median before)
60.57-60.60 s  WARN CUT_POP  shot cut@60.4  6 frames after the cut at 60.4 s: diff 4.93 = 24.7 x
60.67-60.70 s  WARN SNAP  shot S26  diff 5.27 = 5271527.8 x 0.00 (median before)
60.77-60.80 s  WARN SNAP  shot S26  diff 5.31 = 5313981.5 x 0.00 (median before)
60.87-60.90 s  WARN SNAP  shot S26  diff 7.45 = 7450740.7 x 0.00 (median before)
60.97-61.00 s  WARN SNAP  shot S26  diff 4.87 = 4869305.6 x 0.00 (median before)
61.07-61.10 s  WARN SNAP  shot S26  diff 3.79 = 3794444.4 x 0.00 (median before)
61.17-61.20 s  WARN SNAP  shot S26  diff 3.93 = 3926250.0 x 0.00 (median before)
61.27-61.30 s  WARN SNAP  shot S26  diff 2.69 = 2690925.9 x 0.00 (median before)
61.37-61.40 s  WARN SNAP  shot S26  diff 2.22 = 2215416.7 x 0.00 (median before)
61.47-61.50 s  WARN SNAP  shot S26  diff 2.04 = 2037361.1 x 0.00 (median before)
61.57-61.60 s  WARN SNAP  shot S26  diff 2.71 = 2705046.3 x 0.00 (median before)
61.67-61.70 s  WARN SNAP  shot S26  diff 2.36 = 2364537.0 x 0.00 (median before)
61.67-61.70 s  WARN CUT_POP  shot cut@61.9  6 frames before the cut at 61.9 s: diff 2.36 = 11.8 x
61.77-61.80 s  WARN SNAP  shot S26  diff 2.29 = 2292175.9 x 0.00 (median before)
61.77-61.80 s  WARN CUT_POP  shot cut@61.9  3 frames before the cut at 61.9 s: diff 2.29 = 11.5 x
61.97-62.00 s  WARN SNAP  shot S27  diff 3.47 = 3466990.7 x 0.00 (median before)
61.97-62.00 s  WARN CUT_POP  shot cut@61.9  3 frames after the cut at 61.9 s: diff 3.47 = 17.3 x
62.07-62.10 s  WARN SNAP  shot S27  diff 3.41 = 3413425.9 x 0.00 (median before)
62.07-62.10 s  WARN CUT_POP  shot cut@61.9  6 frames after the cut at 61.9 s: diff 3.41 = 17.1 x
62.17-62.20 s  WARN SNAP  shot S27  diff 3.33 = 3332963.0 x 0.00 (median before)
62.27-62.30 s  WARN SNAP  shot S27  diff 3.59 = 3588518.5 x 0.00 (median before)
62.37-62.40 s  WARN SNAP  shot S27  diff 3.52 = 3520324.1 x 0.00 (median before)
62.47-62.50 s  WARN SNAP  shot S27  diff 3.32 = 3322407.4 x 0.00 (median before)
62.57-62.60 s  WARN SNAP  shot S27  diff 3.31 = 3305509.3 x 0.00 (median before)
62.67-62.70 s  WARN SNAP  shot S27  diff 3.35 = 3351851.9 x 0.00 (median before)
62.77-62.80 s  WARN SNAP  shot S27  diff 3.49 = 3485046.3 x 0.00 (median before)
62.87-62.90 s  WARN SNAP  shot S27  diff 3.31 = 3310648.1 x 0.00 (median before)
62.87-62.90 s  WARN CUT_POP  shot cut@63.1  6 frames before the cut at 63.1 s: diff 3.31 = 16.6 x
62.97-63.00 s  WARN SNAP  shot S27  diff 3.41 = 3410555.6 x 0.00 (median before)
62.97-63.00 s  WARN CUT_POP  shot cut@63.1  3 frames before the cut at 63.1 s: diff 3.41 = 17.1 x
63.07-63.10 s  WARN SNAP  shot S27  diff 34.82 = 34819074.1 x 0.00 (median before)
63.17-63.20 s  WARN SNAP  shot S27  diff 1.67 = 1667963.0 x 0.00 (median before)
63.17-63.20 s  WARN CUT_POP  shot cut@63.1  3 frames after the cut at 63.1 s: diff 1.67 = 8.3 x
63.27-63.30 s  WARN SNAP  shot S27  diff 1.64 = 1641250.0 x 0.00 (median before)
63.27-63.30 s  WARN CUT_POP  shot cut@63.1  6 frames after the cut at 63.1 s: diff 1.64 = 8.2 x
63.37-63.40 s  WARN SNAP  shot S27  diff 1.76 = 1763101.9 x 0.00 (median before)
63.47-63.50 s  WARN SNAP  shot S27  diff 2.56 = 2562175.9 x 0.00 (median before)
63.57-63.60 s  WARN SNAP  shot S27  diff 2.32 = 2318935.2 x 0.00 (median before)
63.67-63.70 s  WARN SNAP  shot S27  diff 3.23 = 3225972.2 x 0.00 (median before)
63.77-63.80 s  WARN SNAP  shot S27  diff 4.11 = 4108888.9 x 0.00 (median before)
63.87-63.90 s  WARN SNAP  shot S27  diff 3.05 = 3052083.3 x 0.00 (median before)
63.97-64.00 s  WARN SNAP  shot S27  diff 2.35 = 2352731.5 x 0.00 (median before)
64.07-64.10 s  WARN SNAP  shot S27  diff 3.85 = 3845740.7 x 0.00 (median before)
64.17-64.20 s  WARN SNAP  shot S27  diff 4.23 = 4234722.2 x 0.00 (median before)
64.27-64.30 s  WARN SNAP  shot S27  diff 3.98 = 3977083.3 x 0.00 (median before)
64.37-64.40 s  WARN SNAP  shot S27  diff 2.50 = 2497268.5 x 0.00 (median before)
64.47-64.50 s  WARN SNAP  shot S27  diff 3.04 = 3040555.6 x 0.00 (median before)
64.57-64.60 s  WARN SNAP  shot S27  diff 3.79 = 3793888.9 x 0.00 (median before)
64.67-64.70 s  WARN SNAP  shot S27  diff 3.78 = 3778703.7 x 0.00 (median before)
64.77-64.80 s  WARN SNAP  shot S27  diff 2.89 = 2889722.2 x 0.00 (median before)
64.87-64.90 s  WARN SNAP  shot S27  diff 2.85 = 2852407.4 x 0.00 (median before)
64.87-64.90 s  WARN CUT_POP  shot cut@65.1  6 frames before the cut at 65.1 s: diff 2.85 = 14.3 x
64.97-65.00 s  WARN SNAP  shot S27  diff 4.44 = 4442500.0 x 0.00 (median before)
64.97-65.00 s  WARN CUT_POP  shot cut@65.1  3 frames before the cut at 65.1 s: diff 4.44 = 22.2 x
65.17-65.20 s  WARN SNAP  shot S28  diff 4.53 = 4528425.9 x 0.00 (median before)
65.17-65.20 s  WARN CUT_POP  shot cut@65.1  3 frames after the cut at 65.1 s: diff 4.53 = 22.6 x
65.27-65.30 s  WARN SNAP  shot S28  diff 5.63 = 5630463.0 x 0.00 (median before)
65.27-65.30 s  WARN CUT_POP  shot cut@65.1  6 frames after the cut at 65.1 s: diff 5.63 = 28.2 x
65.37-65.40 s  WARN SNAP  shot S28  diff 5.40 = 5398564.8 x 0.00 (median before)
65.47-65.50 s  WARN SNAP  shot S28  diff 5.78 = 5783611.1 x 0.00 (median before)
65.57-65.60 s  WARN SNAP  shot S28  diff 5.60 = 5596713.0 x 0.00 (median before)
65.67-65.70 s  WARN SNAP  shot S28  diff 4.70 = 4704305.6 x 0.00 (median before)
65.77-65.80 s  WARN SNAP  shot S28  diff 3.85 = 3846666.7 x 0.00 (median before)
65.87-65.90 s  WARN SNAP  shot S28  diff 3.62 = 3617824.1 x 0.00 (median before)
65.97-66.00 s  WARN SNAP  shot S28  diff 3.24 = 3241157.4 x 0.00 (median before)
66.07-66.10 s  WARN SNAP  shot S28  diff 4.27 = 4270925.9 x 0.00 (median before)
66.17-66.20 s  WARN SNAP  shot S28  diff 5.31 = 5307731.5 x 0.00 (median before)
66.27-66.30 s  WARN SNAP  shot S28  diff 5.05 = 5045601.9 x 0.00 (median before)
66.37-66.40 s  WARN SNAP  shot S28  diff 3.52 = 3518379.6 x 0.00 (median before)
66.47-66.50 s  WARN SNAP  shot S28  diff 3.07 = 3068842.6 x 0.00 (median before)
66.57-66.60 s  WARN SNAP  shot S28  diff 2.69 = 2685648.1 x 0.00 (median before)
66.67-66.70 s  WARN SNAP  shot S28  diff 3.20 = 3199351.9 x 0.00 (median before)
66.77-66.80 s  WARN SNAP  shot S28  diff 3.23 = 3226620.4 x 0.00 (median before)
66.87-66.90 s  WARN SNAP  shot S28  diff 3.19 = 3190416.7 x 0.00 (median before)
66.87-66.90 s  WARN CUT_POP  shot cut@67.1  6 frames before the cut at 67.1 s: diff 3.19 = 16.0 x
66.97-67.00 s  WARN SNAP  shot S28  diff 3.81 = 3811481.5 x 0.00 (median before)
66.97-67.00 s  WARN CUT_POP  shot cut@67.1  3 frames before the cut at 67.1 s: diff 3.81 = 19.1 x
67.17-67.20 s  WARN SNAP  shot S29  diff 4.46 = 4456435.2 x 0.00 (median before)
67.17-67.20 s  WARN CUT_POP  shot cut@67.1  3 frames after the cut at 67.1 s: diff 4.46 = 22.3 x
67.27-67.30 s  WARN SNAP  shot S29  diff 5.63 = 5632037.0 x 0.00 (median before)
67.27-67.30 s  WARN CUT_POP  shot cut@67.1  6 frames after the cut at 67.1 s: diff 5.63 = 28.2 x
67.37-67.40 s  WARN SNAP  shot S29  diff 8.80 = 8798935.2 x 0.00 (median before)
67.47-67.50 s  WARN SNAP  shot S29  diff 8.77 = 8765694.4 x 0.00 (median before)
67.57-67.60 s  WARN SNAP  shot S29  diff 8.61 = 8606342.6 x 0.00 (median before)
67.67-67.70 s  WARN SNAP  shot S29  diff 8.28 = 8277453.7 x 0.00 (median before)
67.77-67.80 s  WARN SNAP  shot S29  diff 7.70 = 7700601.9 x 0.00 (median before)
67.77-67.80 s  WARN CUT_POP  shot cut@67.7  3 frames after the cut at 67.7 s: diff 7.70 = 38.5 x
67.87-67.90 s  WARN SNAP  shot S29  diff 7.49 = 7493518.5 x 0.00 (median before)
67.87-67.90 s  WARN CUT_POP  shot cut@67.7  6 frames after the cut at 67.7 s: diff 7.49 = 37.5 x
67.97-68.00 s  WARN SNAP  shot S29  diff 7.31 = 7310185.2 x 0.00 (median before)
68.07-68.10 s  WARN SNAP  shot S29  diff 6.81 = 6813009.3 x 0.00 (median before)
68.17-68.20 s  WARN SNAP  shot S29  diff 6.31 = 6311064.8 x 0.00 (median before)
68.27-68.30 s  WARN SNAP  shot S29  diff 5.65 = 5650555.6 x 0.00 (median before)
68.27-68.30 s  WARN CUT_POP  shot cut@68.5  6 frames before the cut at 68.5 s: diff 5.65 = 28.3 x
68.37-68.40 s  WARN SNAP  shot S29  diff 5.71 = 5712175.9 x 0.00 (median before)
68.37-68.40 s  WARN CUT_POP  shot cut@68.5  3 frames before the cut at 68.5 s: diff 5.71 = 28.6 x
68.47-68.50 s  WARN SNAP  shot S29  diff 29.95 = 29953981.5 x 0.00 (median before)
68.57-68.60 s  WARN SNAP  shot S29  diff 3.73 = 3725925.9 x 0.00 (median before)
68.57-68.60 s  WARN CUT_POP  shot cut@68.5  3 frames after the cut at 68.5 s: diff 3.73 = 18.6 x
68.67-68.70 s  WARN SNAP  shot S29  diff 3.89 = 3887314.8 x 0.00 (median before)
68.67-68.70 s  WARN CUT_POP  shot cut@68.5  6 frames after the cut at 68.5 s: diff 3.89 = 19.4 x
68.77-68.80 s  WARN SNAP  shot S29  diff 26.17 = 26165787.0 x 0.00 (median before)
68.87-68.90 s  WARN SNAP  shot S29  diff 4.21 = 4205601.9 x 0.00 (median before)
68.87-68.90 s  WARN CUT_POP  shot cut@68.8  3 frames after the cut at 68.8 s: diff 4.21 = 21.0 x
68.97-69.00 s  WARN SNAP  shot S29  diff 3.76 = 3764537.0 x 0.00 (median before)
68.97-69.00 s  WARN CUT_POP  shot cut@68.8  6 frames after the cut at 68.8 s: diff 3.76 = 18.8 x
69.07-69.10 s  WARN SNAP  shot S29  diff 4.01 = 4011805.6 x 0.00 (median before)
69.17-69.20 s  WARN SNAP  shot S29  diff 4.36 = 4361759.3 x 0.00 (median before)
69.27-69.30 s  WARN SNAP  shot S29  diff 4.12 = 4124444.4 x 0.00 (median before)
69.37-69.40 s  WARN SNAP  shot S29  diff 3.61 = 3608796.3 x 0.00 (median before)
69.47-69.50 s  WARN SNAP  shot S29  diff 3.84 = 3838425.9 x 0.00 (median before)
69.57-69.60 s  WARN SNAP  shot S29  diff 4.57 = 4570694.4 x 0.00 (median before)
69.67-69.70 s  WARN SNAP  shot S29  diff 4.50 = 4499444.4 x 0.00 (median before)
69.77-69.80 s  WARN SNAP  shot S29  diff 6.88 = 6879120.4 x 0.00 (median before)
69.87-69.90 s  WARN SNAP  shot S29  diff 4.04 = 4040648.1 x 0.00 (median before)
69.97-70.00 s  WARN SNAP  shot S29  diff 4.84 = 4843888.9 x 0.00 (median before)
70.07-70.10 s  WARN SNAP  shot S29  diff 3.64 = 3637777.8 x 0.00 (median before)
70.17-70.20 s  WARN SNAP  shot S29  diff 4.34 = 4343101.9 x 0.00 (median before)
70.27-70.30 s  WARN SNAP  shot S29  diff 5.21 = 5208564.8 x 0.00 (median before)
70.37-70.40 s  WARN SNAP  shot S29  diff 6.97 = 6974583.3 x 0.00 (median before)
70.47-70.50 s  WARN SNAP  shot S29  diff 5.70 = 5698518.5 x 0.00 (median before)
70.57-70.60 s  WARN SNAP  shot S29  diff 6.54 = 6538472.2 x 0.00 (median before)
70.57-70.60 s  WARN CUT_POP  shot cut@70.8  6 frames before the cut at 70.8 s: diff 6.54 = 32.7 x
70.67-70.70 s  WARN SNAP  shot S29  diff 4.39 = 4387592.6 x 0.00 (median before)
70.67-70.70 s  WARN CUT_POP  shot cut@70.8  3 frames before the cut at 70.8 s: diff 4.39 = 21.9 x
70.87-70.90 s  WARN SNAP  shot S30  diff 4.36 = 4359861.1 x 0.00 (median before)
70.87-70.90 s  WARN CUT_POP  shot cut@70.8  3 frames after the cut at 70.8 s: diff 4.36 = 21.8 x
70.97-71.00 s  WARN SNAP  shot S30  diff 8.47 = 8472083.3 x 0.00 (median before)
71.07-71.10 s  WARN SNAP  shot S30  diff 12.48 = 12481342.6 x 0.00 (median before)
71.17-71.20 s  WARN SNAP  shot S30  diff 8.92 = 8923287.0 x 0.00 (median before)
71.27-71.30 s  WARN SNAP  shot S30  diff 9.79 = 9787500.0 x 0.00 (median before)
71.37-71.40 s  WARN SNAP  shot S30  diff 9.98 = 9976898.1 x 0.00 (median before)
71.47-71.50 s  WARN SNAP  shot S30  diff 6.71 = 6714351.9 x 0.00 (median before)
71.47-71.50 s  WARN CUT_POP  shot cut@71.4  3 frames after the cut at 71.4 s: diff 6.71 = 33.6 x
71.57-71.60 s  WARN SNAP  shot S30  diff 8.39 = 8391435.2 x 0.00 (median before)
71.67-71.70 s  WARN SNAP  shot S30  diff 12.24 = 12236666.7 x 0.00 (median before)
71.77-71.80 s  WARN SNAP  shot S30  diff 7.67 = 7672592.6 x 0.00 (median before)
71.77-71.80 s  WARN CUT_POP  shot cut@71.7  3 frames after the cut at 71.7 s: diff 7.67 = 38.4 x
71.87-71.90 s  WARN SNAP  shot S30  diff 9.20 = 9197314.8 x 0.00 (median before)
71.97-72.00 s  WARN SNAP  shot S30  diff 13.16 = 13156388.9 x 0.00 (median before)
72.07-72.10 s  WARN SNAP  shot S30  diff 10.84 = 10836157.4 x 0.00 (median before)
72.17-72.20 s  WARN SNAP  shot S30  diff 6.63 = 6626759.3 x 0.00 (median before)
72.17-72.20 s  WARN CUT_POP  shot cut@72.1  3 frames after the cut at 72.1 s: diff 6.63 = 33.1 x
72.27-72.30 s  WARN SNAP  shot S30  diff 13.05 = 13054537.0 x 0.00 (median before)
72.37-72.40 s  WARN SNAP  shot S30  diff 12.51 = 12514120.4 x 0.00 (median before)
72.47-72.50 s  WARN SNAP  shot S30  diff 6.49 = 6488842.6 x 0.00 (median before)
72.47-72.50 s  WARN CUT_POP  shot cut@72.4  3 frames after the cut at 72.4 s: diff 6.49 = 32.4 x
72.57-72.60 s  WARN SNAP  shot S30  diff 12.46 = 12456157.4 x 0.00 (median before)
72.67-72.70 s  WARN SNAP  shot S30  diff 14.41 = 14408796.3 x 0.00 (median before)
72.77-72.80 s  WARN SNAP  shot S30  diff 7.80 = 7800925.9 x 0.00 (median before)
72.77-72.80 s  WARN CUT_POP  shot cut@72.7  3 frames after the cut at 72.7 s: diff 7.80 = 39.0 x
72.87-72.90 s  WARN SNAP  shot S30  diff 11.47 = 11474444.4 x 0.00 (median before)
72.97-73.00 s  WARN SNAP  shot S30  diff 13.71 = 13711250.0 x 0.00 (median before)
73.17-73.20 s  WARN SNAP  shot S31  diff 3.39 = 3385277.8 x 0.00 (median before)
73.17-73.20 s  WARN CUT_POP  shot cut@73.1  3 frames after the cut at 73.1 s: diff 3.39 = 16.9 x
73.27-73.30 s  WARN SNAP  shot S31  diff 5.92 = 5924537.0 x 0.00 (median before)
73.27-73.30 s  WARN CUT_POP  shot cut@73.1  6 frames after the cut at 73.1 s: diff 5.92 = 29.6 x
73.37-73.40 s  WARN SNAP  shot S31  diff 5.01 = 5007638.9 x 0.00 (median before)
73.47-73.50 s  WARN SNAP  shot S31  diff 3.13 = 3133703.7 x 0.00 (median before)
73.57-73.60 s  WARN SNAP  shot S31  diff 5.10 = 5100925.9 x 0.00 (median before)
73.67-73.70 s  WARN SNAP  shot S31  diff 4.01 = 4013657.4 x 0.00 (median before)
73.77-73.80 s  WARN SNAP  shot S31  diff 3.37 = 3365046.3 x 0.00 (median before)
73.87-73.90 s  WARN SNAP  shot S31  diff 5.26 = 5261944.4 x 0.00 (median before)
73.97-74.00 s  WARN SNAP  shot S31  diff 4.69 = 4685555.6 x 0.00 (median before)
74.07-74.10 s  WARN SNAP  shot S31  diff 3.08 = 3084398.1 x 0.00 (median before)
74.17-74.20 s  WARN SNAP  shot S31  diff 4.13 = 4125972.2 x 0.00 (median before)
74.27-74.30 s  WARN SNAP  shot S31  diff 5.39 = 5392638.9 x 0.00 (median before)
74.37-74.40 s  WARN SNAP  shot S31  diff 4.29 = 4289398.1 x 0.00 (median before)
74.47-74.50 s  WARN SNAP  shot S31  diff 3.20 = 3201990.7 x 0.00 (median before)
74.57-74.60 s  WARN SNAP  shot S31  diff 4.25 = 4254861.1 x 0.00 (median before)
74.67-74.70 s  WARN SNAP  shot S31  diff 4.43 = 4430555.6 x 0.00 (median before)
74.77-74.80 s  WARN SNAP  shot S31  diff 4.07 = 4070370.4 x 0.00 (median before)
74.87-74.90 s  WARN SNAP  shot S31  diff 3.99 = 3993148.1 x 0.00 (median before)
74.97-75.00 s  WARN SNAP  shot S31  diff 3.08 = 3082870.4 x 0.00 (median before)
75.07-75.10 s  WARN SNAP  shot S31  diff 5.58 = 5584259.3 x 0.00 (median before)
75.17-75.20 s  WARN SNAP  shot S31  diff 4.43 = 4427314.8 x 0.00 (median before)
75.27-75.30 s  WARN SNAP  shot S31  diff 3.75 = 3747638.9 x 0.00 (median before)
75.37-75.40 s  WARN SNAP  shot S31  diff 3.98 = 3976296.3 x 0.00 (median before)
75.47-75.50 s  WARN SNAP  shot S31  diff 2.88 = 2883148.1 x 0.00 (median before)
75.47-75.50 s  WARN CUT_POP  shot cut@75.7  6 frames before the cut at 75.7 s: diff 2.88 = 14.4 x
75.57-75.60 s  WARN SNAP  shot S31  diff 3.71 = 3705185.2 x 0.00 (median before)
75.57-75.60 s  WARN CUT_POP  shot cut@75.7  3 frames before the cut at 75.7 s: diff 3.71 = 18.5 x
75.77-75.80 s  WARN SNAP  shot S32  diff 4.42 = 4416666.7 x 0.00 (median before)
75.77-75.80 s  WARN CUT_POP  shot cut@75.7  3 frames after the cut at 75.7 s: diff 4.42 = 22.1 x
75.87-75.90 s  WARN SNAP  shot S32  diff 4.42 = 4420046.3 x 0.00 (median before)
75.87-75.90 s  WARN CUT_POP  shot cut@75.7  6 frames after the cut at 75.7 s: diff 4.42 = 22.1 x
75.97-76.00 s  WARN SNAP  shot S32  diff 4.19 = 4191111.1 x 0.00 (median before)
76.07-76.10 s  WARN SNAP  shot S32  diff 3.99 = 3992638.9 x 0.00 (median before)
76.17-76.20 s  WARN SNAP  shot S32  diff 3.91 = 3908611.1 x 0.00 (median before)
76.27-76.30 s  WARN SNAP  shot S32  diff 4.10 = 4104259.3 x 0.00 (median before)
76.37-76.40 s  WARN SNAP  shot S32  diff 4.25 = 4251620.4 x 0.00 (median before)
76.47-76.50 s  WARN SNAP  shot S32  diff 4.61 = 4608287.0 x 0.00 (median before)
76.57-76.60 s  WARN SNAP  shot S32  diff 4.59 = 4587129.6 x 0.00 (median before)
76.67-76.70 s  WARN SNAP  shot S32  diff 4.27 = 4265370.4 x 0.00 (median before)
76.77-76.80 s  WARN SNAP  shot S32  diff 4.00 = 4000648.1 x 0.00 (median before)
76.87-76.90 s  WARN SNAP  shot S32  diff 3.92 = 3915138.9 x 0.00 (median before)
76.97-77.00 s  WARN SNAP  shot S32  diff 3.98 = 3975509.3 x 0.00 (median before)
77.07-77.10 s  WARN SNAP  shot S32  diff 3.81 = 3810277.8 x 0.00 (median before)
77.17-77.20 s  WARN SNAP  shot S32  diff 3.77 = 3767638.9 x 0.00 (median before)
77.27-77.30 s  WARN SNAP  shot S32  diff 3.59 = 3589583.3 x 0.00 (median before)
77.37-77.40 s  WARN SNAP  shot S32  diff 3.75 = 3750972.2 x 0.00 (median before)
77.47-77.50 s  WARN SNAP  shot S32  diff 3.24 = 3238935.2 x 0.00 (median before)
77.57-77.60 s  WARN SNAP  shot S32  diff 3.05 = 3047870.4 x 0.00 (median before)
77.57-77.60 s  WARN CUT_POP  shot cut@77.8  6 frames before the cut at 77.8 s: diff 3.05 = 15.2 x
77.67-77.70 s  WARN SNAP  shot S32  diff 2.82 = 2822963.0 x 0.00 (median before)
77.67-77.70 s  WARN CUT_POP  shot cut@77.8  3 frames before the cut at 77.8 s: diff 2.82 = 14.1 x
77.87-77.90 s  WARN SNAP  shot S33  diff 4.25 = 4251527.8 x 0.00 (median before)
77.87-77.90 s  WARN CUT_POP  shot cut@77.8  3 frames after the cut at 77.8 s: diff 4.25 = 21.3 x
77.97-78.00 s  WARN SNAP  shot S33  diff 4.06 = 4063564.8 x 0.00 (median before)
77.97-78.00 s  WARN CUT_POP  shot cut@77.8  6 frames after the cut at 77.8 s: diff 4.06 = 20.3 x
78.07-78.10 s  WARN SNAP  shot S33  diff 3.63 = 3634305.6 x 0.00 (median before)
78.17-78.20 s  WARN SNAP  shot S33  diff 5.35 = 5345138.9 x 0.00 (median before)
78.27-78.30 s  WARN SNAP  shot S33  diff 6.10 = 6099120.4 x 0.00 (median before)
78.37-78.40 s  WARN SNAP  shot S33  diff 6.65 = 6648101.9 x 0.00 (median before)
78.47-78.50 s  WARN SNAP  shot S33  diff 4.96 = 4965000.0 x 0.00 (median before)
78.57-78.60 s  WARN SNAP  shot S33  diff 3.25 = 3248564.8 x 0.00 (median before)
78.67-78.70 s  WARN SNAP  shot S33  diff 3.59 = 3593194.4 x 0.00 (median before)
78.77-78.80 s  WARN SNAP  shot S33  diff 3.52 = 3523518.5 x 0.00 (median before)
78.87-78.90 s  WARN SNAP  shot S33  diff 3.71 = 3708703.7 x 0.00 (median before)
78.87-78.90 s  WARN CUT_POP  shot cut@79.1  6 frames before the cut at 79.1 s: diff 3.71 = 18.5 x
78.97-79.00 s  WARN SNAP  shot S33  diff 3.38 = 3383842.6 x 0.00 (median before)
78.97-79.00 s  WARN CUT_POP  shot cut@79.1  3 frames before the cut at 79.1 s: diff 3.38 = 16.9 x
79.07-79.10 s  WARN SNAP  shot S33  diff 22.87 = 22869074.1 x 0.00 (median before)
79.17-79.20 s  WARN SNAP  shot S33  diff 5.23 = 5234537.0 x 0.00 (median before)
79.17-79.20 s  WARN CUT_POP  shot cut@79.1  3 frames after the cut at 79.1 s: diff 5.23 = 26.2 x
79.27-79.30 s  WARN SNAP  shot S33  diff 5.14 = 5137592.6 x 0.00 (median before)
79.27-79.30 s  WARN CUT_POP  shot cut@79.1  6 frames after the cut at 79.1 s: diff 5.14 = 25.7 x
79.37-79.40 s  WARN SNAP  shot S33  diff 5.15 = 5153472.2 x 0.00 (median before)
79.47-79.50 s  WARN SNAP  shot S33  diff 1.47 = 1467500.0 x 0.00 (median before)
79.57-79.60 s  WARN SNAP  shot S33  diff 1.52 = 1517314.8 x 0.00 (median before)
79.67-79.70 s  WARN SNAP  shot S33  diff 1.37 = 1368425.9 x 0.00 (median before)
79.77-79.80 s  WARN SNAP  shot S33  diff 2.10 = 2100416.7 x 0.00 (median before)
79.87-79.90 s  WARN SNAP  shot S33  diff 1.87 = 1873055.6 x 0.00 (median before)
79.97-80.00 s  WARN SNAP  shot S33  diff 3.80 = 3797037.0 x 0.00 (median before)
79.97-80.00 s  WARN CUT_POP  shot cut@80.2  6 frames before the cut at 80.2 s: diff 3.80 = 19.0 x
80.07-80.10 s  WARN SNAP  shot S33  diff 3.70 = 3696527.8 x 0.00 (median before)
80.07-80.10 s  WARN CUT_POP  shot cut@80.2  3 frames before the cut at 80.2 s: diff 3.70 = 18.5 x
80.27-80.30 s  WARN SNAP  shot S34  diff 3.01 = 3008379.6 x 0.00 (median before)
80.27-80.30 s  WARN CUT_POP  shot cut@80.2  3 frames after the cut at 80.2 s: diff 3.01 = 15.0 x
80.37-80.40 s  WARN SNAP  shot S34  diff 2.58 = 2584722.2 x 0.00 (median before)
80.37-80.40 s  WARN CUT_POP  shot cut@80.2  6 frames after the cut at 80.2 s: diff 2.58 = 12.9 x
80.47-80.50 s  WARN SNAP  shot S34  diff 2.70 = 2701064.8 x 0.00 (median before)
80.57-80.60 s  WARN SNAP  shot S34  diff 3.12 = 3115185.2 x 0.00 (median before)
80.67-80.70 s  WARN SNAP  shot S34  diff 2.62 = 2623935.2 x 0.00 (median before)
80.77-80.80 s  WARN SNAP  shot S34  diff 2.33 = 2331666.7 x 0.00 (median before)
80.87-80.90 s  WARN SNAP  shot S34  diff 2.25 = 2250463.0 x 0.00 (median before)
80.97-81.00 s  WARN SNAP  shot S34  diff 2.31 = 2313425.9 x 0.00 (median before)
81.07-81.10 s  WARN SNAP  shot S34  diff 2.06 = 2056203.7 x 0.00 (median before)
81.17-81.20 s  WARN SNAP  shot S34  diff 1.28 = 1279351.9 x 0.00 (median before)
81.27-81.30 s  WARN SNAP  shot S34  diff 2.65 = 2653194.4 x 0.00 (median before)
81.37-81.40 s  WARN SNAP  shot S34  diff 1.58 = 1581620.4 x 0.00 (median before)
81.47-81.50 s  WARN SNAP  shot S34  diff 2.64 = 2643009.3 x 0.00 (median before)
81.57-81.60 s  WARN SNAP  shot S34  diff 1.58 = 1582037.0 x 0.00 (median before)
81.67-81.70 s  WARN SNAP  shot S34  diff 1.51 = 1508611.1 x 0.00 (median before)
81.77-81.80 s  WARN SNAP  shot S34  diff 1.64 = 1643981.5 x 0.00 (median before)
81.87-81.90 s  WARN SNAP  shot S34  diff 1.55 = 1547963.0 x 0.00 (median before)
81.87-81.90 s  WARN CUT_POP  shot cut@82.1  6 frames before the cut at 82.1 s: diff 1.55 = 7.7 x
81.97-82.00 s  WARN SNAP  shot S34  diff 1.41 = 1414490.7 x 0.00 (median before)
81.97-82.00 s  WARN CUT_POP  shot cut@82.1  3 frames before the cut at 82.1 s: diff 1.41 = 7.1 x
82.17-82.20 s  WARN SNAP  shot S35  diff 1.28 = 1276342.6 x 0.00 (median before)
82.17-82.20 s  WARN CUT_POP  shot cut@82.1  3 frames after the cut at 82.1 s: diff 1.28 = 6.4 x
82.27-82.30 s  WARN SNAP  shot S35  diff 1.27 = 1274675.9 x 0.00 (median before)
82.27-82.30 s  WARN CUT_POP  shot cut@82.1  6 frames after the cut at 82.1 s: diff 1.27 = 6.4 x
82.37-82.40 s  WARN SNAP  shot S35  diff 1.21 = 1210879.6 x 0.00 (median before)
82.47-82.50 s  WARN SNAP  shot S35  diff 1.23 = 1228287.0 x 0.00 (median before)
82.57-82.60 s  WARN SNAP  shot S35  diff 1.29 = 1288888.9 x 0.00 (median before)
82.67-82.70 s  WARN SNAP  shot S35  diff 1.26 = 1261574.1 x 0.00 (median before)
82.77-82.80 s  WARN SNAP  shot S35  diff 2.99 = 2985092.6 x 0.00 (median before)
82.87-82.90 s  WARN SNAP  shot S35  diff 1.37 = 1369213.0 x 0.00 (median before)
82.97-83.00 s  WARN SNAP  shot S35  diff 2.76 = 2758240.7 x 0.00 (median before)
83.07-83.10 s  WARN SNAP  shot S35  diff 2.20 = 2203472.2 x 0.00 (median before)
83.17-83.20 s  WARN SNAP  shot S35  diff 1.06 = 1060000.0 x 0.00 (median before)
83.27-83.30 s  WARN SNAP  shot S35  diff 1.00 = 997268.5 x 0.00 (median before)
83.37-83.40 s  WARN SNAP  shot S35  diff 0.87 = 868009.3 x 0.00 (median before)
83.47-83.50 s  WARN SNAP  shot S35  diff 0.89 = 889166.7 x 0.00 (median before)
83.57-83.60 s  WARN SNAP  shot S35  diff 3.13 = 3128101.9 x 0.00 (median before)
83.67-83.70 s  WARN SNAP  shot S35  diff 1.08 = 1077314.8 x 0.00 (median before)
83.77-83.80 s  WARN SNAP  shot S35  diff 2.27 = 2268194.4 x 0.00 (median before)
83.87-83.90 s  WARN SNAP  shot S35  diff 1.76 = 1755092.6 x 0.00 (median before)
83.97-84.00 s  WARN SNAP  shot S35  diff 1.04 = 1043842.6 x 0.00 (median before)
84.07-84.10 s  WARN SNAP  shot S35  diff 1.05 = 1050787.0 x 0.00 (median before)
84.17-84.20 s  WARN SNAP  shot S35  diff 1.17 = 1170046.3 x 0.00 (median before)
84.27-84.30 s  WARN SNAP  shot S35  diff 1.13 = 1132546.3 x 0.00 (median before)
84.37-84.40 s  WARN SNAP  shot S35  diff 3.37 = 3372268.5 x 0.00 (median before)
84.47-84.50 s  WARN SNAP  shot S35  diff 1.34 = 1340925.9 x 0.00 (median before)
84.57-84.60 s  WARN SNAP  shot S35  diff 2.40 = 2401111.1 x 0.00 (median before)
84.67-84.70 s  WARN SNAP  shot S35  diff 1.54 = 1543981.5 x 0.00 (median before)
84.67-84.70 s  WARN CUT_POP  shot cut@84.9  6 frames before the cut at 84.9 s: diff 1.54 = 7.7 x
84.77-84.80 s  WARN SNAP  shot S35  diff 1.17 = 1173657.4 x 0.00 (median before)
84.77-84.80 s  WARN CUT_POP  shot cut@84.9  3 frames before the cut at 84.9 s: diff 1.17 = 5.9 x
84.97-85.00 s  WARN SNAP  shot S36  diff 1.19 = 1190694.4 x 0.00 (median before)
84.97-85.00 s  WARN CUT_POP  shot cut@84.9  3 frames after the cut at 84.9 s: diff 1.19 = 6.0 x
85.07-85.10 s  WARN SNAP  shot S36  diff 1.19 = 1191435.2 x 0.00 (median before)
85.07-85.10 s  WARN CUT_POP  shot cut@84.9  6 frames after the cut at 84.9 s: diff 1.19 = 6.0 x
85.17-85.20 s  WARN SNAP  shot S36  diff 1.26 = 1262175.9 x 0.00 (median before)
85.27-85.30 s  WARN SNAP  shot S36  diff 1.43 = 1431157.4 x 0.00 (median before)
85.37-85.40 s  WARN SNAP  shot S36  diff 1.53 = 1526064.8 x 0.00 (median before)
85.47-85.50 s  WARN SNAP  shot S36  diff 1.56 = 1559074.1 x 0.00 (median before)
85.57-85.60 s  WARN SNAP  shot S36  diff 1.68 = 1678148.1 x 0.00 (median before)
85.67-85.70 s  WARN SNAP  shot S36  diff 1.50 = 1504398.1 x 0.00 (median before)
85.77-85.80 s  WARN SNAP  shot S36  diff 1.65 = 1653750.0 x 0.00 (median before)
85.87-85.90 s  WARN SNAP  shot S36  diff 1.48 = 1481435.2 x 0.00 (median before)
85.97-86.00 s  WARN SNAP  shot S36  diff 1.22 = 1218842.6 x 0.00 (median before)
86.07-86.10 s  WARN SNAP  shot S36  diff 1.29 = 1286481.5 x 0.00 (median before)
86.17-86.20 s  WARN SNAP  shot S36  diff 1.35 = 1354444.4 x 0.00 (median before)
86.27-86.30 s  WARN SNAP  shot S36  diff 1.09 = 1086620.4 x 0.00 (median before)
86.37-86.40 s  WARN SNAP  shot S36  diff 1.20 = 1196620.4 x 0.00 (median before)
86.47-86.50 s  WARN SNAP  shot S36  diff 1.34 = 1337638.9 x 0.00 (median before)
86.57-86.60 s  WARN SNAP  shot S36  diff 1.55 = 1553379.6 x 0.00 (median before)
86.67-86.70 s  WARN SNAP  shot S36  diff 1.52 = 1520463.0 x 0.00 (median before)
86.77-86.80 s  WARN SNAP  shot S36  diff 1.75 = 1745324.1 x 0.00 (median before)
86.87-86.90 s  WARN SNAP  shot S36  diff 1.76 = 1756759.3 x 0.00 (median before)
86.97-87.00 s  WARN SNAP  shot S36  diff 2.88 = 2882361.1 x 0.00 (median before)
87.07-87.10 s  WARN SNAP  shot S36  diff 3.36 = 3358425.9 x 0.00 (median before)
87.17-87.20 s  WARN SNAP  shot S36  diff 3.02 = 3021481.5 x 0.00 (median before)
87.27-87.30 s  WARN SNAP  shot S36  diff 1.95 = 1953472.2 x 0.00 (median before)
87.37-87.40 s  WARN SNAP  shot S36  diff 1.33 = 1329444.4 x 0.00 (median before)
87.47-87.50 s  WARN SNAP  shot S36  diff 1.04 = 1039120.4 x 0.00 (median before)
87.57-87.60 s  WARN SNAP  shot S36  diff 1.08 = 1075972.2 x 0.00 (median before)
87.57-87.60 s  WARN CUT_POP  shot cut@87.8  6 frames before the cut at 87.8 s: diff 1.08 = 5.4 x
87.67-87.70 s  WARN SNAP  shot S36  diff 1.25 = 1251990.7 x 0.00 (median before)
87.67-87.70 s  WARN CUT_POP  shot cut@87.8  3 frames before the cut at 87.8 s: diff 1.25 = 6.3 x
87.87-87.90 s  WARN SNAP  shot S37  diff 1.26 = 1259120.4 x 0.00 (median before)
87.87-87.90 s  WARN CUT_POP  shot cut@87.8  3 frames after the cut at 87.8 s: diff 1.26 = 6.3 x
87.97-88.00 s  WARN SNAP  shot S37  diff 1.16 = 1155694.4 x 0.00 (median before)
87.97-88.00 s  WARN CUT_POP  shot cut@87.8  6 frames after the cut at 87.8 s: diff 1.16 = 5.8 x
88.07-88.10 s  WARN SNAP  shot S37  diff 1.23 = 1229629.6 x 0.00 (median before)
88.17-88.20 s  WARN SNAP  shot S37  diff 1.19 = 1193935.2 x 0.00 (median before)
88.27-88.30 s  WARN SNAP  shot S37  diff 1.41 = 1405555.6 x 0.00 (median before)
88.37-88.40 s  WARN SNAP  shot S37  diff 1.68 = 1677453.7 x 0.00 (median before)
88.47-88.50 s  WARN SNAP  shot S37  diff 1.52 = 1521805.6 x 0.00 (median before)
88.57-88.60 s  WARN SNAP  shot S37  diff 1.35 = 1350740.7 x 0.00 (median before)
88.67-88.70 s  WARN SNAP  shot S37  diff 1.36 = 1360972.2 x 0.00 (median before)
88.77-88.80 s  WARN SNAP  shot S37  diff 1.25 = 1252916.7 x 0.00 (median before)
88.87-88.90 s  WARN SNAP  shot S37  diff 1.36 = 1364768.5 x 0.00 (median before)
88.97-89.00 s  WARN SNAP  shot S37  diff 1.37 = 1371898.1 x 0.00 (median before)
89.07-89.10 s  WARN SNAP  shot S37  diff 1.52 = 1520509.3 x 0.00 (median before)
89.17-89.20 s  WARN SNAP  shot S37  diff 5.36 = 5362685.2 x 0.00 (median before)
89.27-89.30 s  WARN SNAP  shot S37  diff 7.68 = 7676111.1 x 0.00 (median before)
89.37-89.40 s  WARN SNAP  shot S37  diff 7.43 = 7427916.7 x 0.00 (median before)
89.47-89.50 s  WARN SNAP  shot S37  diff 4.50 = 4500185.2 x 0.00 (median before)
89.57-89.60 s  WARN SNAP  shot S37  diff 4.74 = 4738564.8 x 0.00 (median before)
89.67-89.70 s  WARN SNAP  shot S37  diff 5.40 = 5397222.2 x 0.00 (median before)
89.77-89.80 s  WARN SNAP  shot S37  diff 5.16 = 5155092.6 x 0.00 (median before)
89.87-89.90 s  WARN SNAP  shot S37  diff 5.25 = 5249861.1 x 0.00 (median before)
89.97-90.00 s  WARN SNAP  shot S37  diff 5.16 = 5162314.8 x 0.00 (median before)
89.97-90.00 s  WARN CUT_POP  shot cut@90.2  6 frames before the cut at 90.2 s: diff 5.16 = 25.8 x
90.07-90.10 s  WARN SNAP  shot S37  diff 5.26 = 5256388.9 x 0.00 (median before)
90.07-90.10 s  WARN CUT_POP  shot cut@90.2  3 frames before the cut at 90.2 s: diff 5.26 = 26.3 x
90.17-90.20 s  WARN SNAP  shot S37  diff 78.58 = 78579629.6 x 0.00 (median before)
motioncheck: 1081 findings (866 SNAP, 0 DEAD_HOLD, 215 CUT_POP) over 90.6 s, 37 shots, 1.8 s
```

## soundcheck (exit 0)

```
sound ok, peak -0.1 dBFS
```

## openingcheck (exit 0)

```
shot  1   0.00- 1.76 s (posted)  ok
shot  2   1.76- 3.43 s (posted)  ok
shot  3   3.43- 4.72 s (posted)  ok
shot  4   4.72- 6.11 s (posted)  ok
shot  5   6.11- 7.04 s (posted)  ok
shot  6   7.04- 8.80 s (posted)  ok
shot  7   8.80-10.19 s (posted)  ok
openingcheck: PASS (0 flagged shot(s) in the first 10 s at 1.08x)
```
