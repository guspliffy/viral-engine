# Pre-Sol check: out/legend-jorogumo/final/jorogumo-final-1x.mp4

180 findings (scalecheck 0, framecheck 0, armcheck 18, headcheck 10, handcheck 13, legcheck 4, contactcheck 57, cutcheck 30, motioncheck 48, soundcheck 0, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## LOOK FIRST: the 10 biggest pose jumps inside shots

Burst sheets: /home/user/viral-engine/out/legend-jorogumo/final/look-first/item-FIX<n>.jpg. Each is a real in-between to add, a planned cut (mark the motioncheck line "intended"), or fine.

1. 12.97-13.00 s  shot S08  diff 33.8 + HEAD NECK_POP
2. 52.43-52.47 s  shot S23  diff 31.79
3. 70.53-70.57 s  shot S31  diff 24.74 + HEAD NECK_POP
4. 29.57-29.60 s  shot S15  diff 23.73 + HEAD NECK_POP
5. 48.87-48.90 s  shot S22  diff 20.2
6. 66.37-66.43 s  shot S29  diff 20.07
7. 15.83-16.07 s  shot S09  diff 12.99
8. 17.03-17.20 s  shot S09  diff 7.96
9. 8.10-8.17 s  shot S05  diff 6.53 + HEAD NECK_POP
10. 8.00-8.07 s  shot S05  diff 6.04

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 1 file(s)
```

## framecheck (exit 0)

```
framecheck storyboards/series/legend/jorogumo/board.mjs: 935 samples, 0 FAIL, 0 WARN -> PASS
```

## armcheck (exit 0)

```
0.02-2.50 s  WARN CROSS  shot S01  girl.R#0  1.26 head widths over the midline (1.12 the joint, sleeve edge included; limit 0.35)  (3 samples)
2.57-4.90 s  WARN CROSS  shot S02  girl.R#0  1.26 head widths over the midline (1.12 the joint, sleeve edge included; limit 0.35)  (3 samples)
4.97-6.30 s  WARN CROSS  shot S03  girl.R#0  1.26 head widths over the midline (1.12 the joint, sleeve edge included; limit 0.35)  (3 samples)
7.67-9.40 s  WARN CROSS  shot S05  girl.R#0  1.26 head widths over the midline (1.12 the joint, sleeve edge included; limit 0.35)  (3 samples)
9.47-10.80 s  WARN CROSS  shot S06  girl.R#0  0.76 head widths over the midline (0.62 the joint, sleeve edge included; limit 0.35)  (3 samples)
11.58-11.58 s  WARN ARM_POP  shot S07  joro.L#0  elbow moves 73.12 px in 1/12 s (limit 60)  (1 sample)
12.22-12.22 s  WARN ARM_POP  shot S07  joro.R#0  elbow moves 60.81 px in 1/12 s (limit 60)  (1 sample)
12.37-15.30 s  WARN CROSS  shot S08  girl.R#0  0.76 head widths over the midline (0.62 the joint, sleeve edge included; limit 0.35)  (2 samples)
25.37-28.30 s  WARN ARM_RATIO  shot S14  joro.L#0  upper/forearm 2.52 (limit 0.75-1.33)  (3 samples)
25.37-28.30 s  WARN ARM_RATIO  shot S14  joro.R#0  upper/forearm 2.52 (limit 0.75-1.33)  (3 samples)
28.37-30.50 s  WARN ARM_RATIO  shot S15  joro.L#0  upper/forearm 2.52 (limit 0.75-1.33)  (3 samples)
28.37-30.50 s  WARN ARM_RATIO  shot S15  joro.R#0  upper/forearm 2.52 (limit 0.75-1.33)  (3 samples)
36.62-39.35 s  WARN CROSS  shot S18  girl.R#0  0.67 head widths over the midline (0.52 the joint, sleeve edge included; limit 0.35)  (3 samples)
76.67-79.00 s  WARN CROSS  shot S34  girl.L#0  1.39 head widths over the midline (1.39 the joint, sleeve edge included; limit 0.35)  (3 samples)
79.07-81.80 s  WARN CROSS  shot S35  girl.L#0  1.46 head widths over the midline (1.46 the joint, sleeve edge included; limit 0.35)  (3 samples)
85.57-87.10 s  WARN CROSS  shot S37  girl.L#0  1.46 head widths over the midline (1.46 the joint, sleeve edge included; limit 0.35)  (3 samples)
87.17-89.40 s  WARN CROSS  shot S38  girl.L#0  1.46 head widths over the midline (1.46 the joint, sleeve edge included; limit 0.35)  (3 samples)
89.47-91.44 s  WARN CROSS  shot S39  girl.L#0  1.31 head widths over the midline (1.31 the joint, sleeve edge included; limit 0.35)  (2 samples)
armcheck: 18 findings in 15 shots (418 arms judged in 117 samples, start/middle/end of each shot)
```

## headcheck (exit 0)

```
8.09-8.42 s  WARN NECK_POP  shot S05  dad#0  neck base moves 133.12 px in 1/12 s (limit 60)  (6 samples)
12.95-14.45 s  WARN NECK_POP  shot S08  dad#0  neck base moves 506.78 px in 1/12 s (limit 60)  (4 samples)
25.70-25.87 s  WARN NECK_POP  shot S14  joro#0  neck base moves 89.45 px in 1/12 s (limit 60)  (4 samples)
29.54-29.62 s  WARN NECK_POP  shot S15  joro#0  neck base moves 240.64 px in 1/12 s (limit 60)  (2 samples)
30.12-30.37 s  WARN HEAD_TILT  shot S15  dad#0  head 0 deg, neck 62.07 deg: 62.07 deg apart (limit 40)  (4 samples)
35.09-35.42 s  WARN NECK_POP  shot S17  joro#0  neck base moves 95.5 px in 1/12 s (limit 60)  (8 samples)
54.99-55.07 s  WARN NECK_POP  shot S24  gran#0  neck base moves 61.99 px in 1/12 s (limit 60)  (2 samples)
70.25-70.42 s  WARN HEAD_TILT  shot S31  dad#0  head 0 deg, neck -46.22 deg: 46.22 deg apart (limit 40)  (3 samples)
70.50-70.59 s  WARN NECK_POP  shot S31  girl#0  neck base moves 458.97 px in 1/12 s (limit 60)  (2 samples)
84.45-84.54 s  WARN NECK_POP  shot S36  gran#0  neck base moves 448.16 px in 1/12 s (limit 60)  (2 samples)
52.44-52.52 s  NOTE POSE_SWAP  shot S23  dad  moves up to 846.38 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
70.50-70.59 s  NOTE POSE_SWAP  shot S31  gran, dad  moves up to 1041.33 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
78.09-78.17 s  NOTE POSE_SWAP  shot S34  girl, dad  moves up to 1759.96 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
headcheck: 10 findings in 8 shots (2091 heads judged in 1124 samples at 12 fps)
```

## handcheck (exit 0)

```
3.74-4.90 s  WARN HAND_EDGE  shot S02  girl.R#0  0.05 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (2 samples)
11.58-11.58 s  WARN HAND_POP  shot S07  joro.L#0  fingertip moves 96.06 px in 1/12 s (limit 70)  (1 sample)
11.58-12.22 s  WARN HAND_POP  shot S07  joro.R#0  fingertip moves 92.09 px in 1/12 s (limit 70)  (2 samples)
26.84-28.30 s  WARN HAND_SIZE  shot S14  joro.L#0  hand 0.39 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
26.84-28.30 s  WARN HAND_SIZE  shot S14  joro.R#0  hand 0.39 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
28.37-30.50 s  WARN HAND_SIZE  shot S15  joro.L#0  hand 0.39 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
28.37-30.50 s  WARN HAND_SIZE  shot S15  joro.R#0  hand 0.39 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
35.61-36.55 s  WARN HAND_EDGE  shot S17  joro.R#0  0 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (2 samples)
66.77-66.77 s  WARN HAND_SIZE  shot S30  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
67.94-69.10 s  WARN HAND_SIZE  shot S30  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
70.44-70.44 s  WARN HAND_SIZE  shot S31  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
72.63-72.63 s  WARN HAND_POP  shot S32  girl.L#0  fingertip moves 80.53 px in 1/12 s (limit 70)  (1 sample)
72.63-72.63 s  WARN HAND_POP  shot S32  girl.R#0  fingertip moves 80.09 px in 1/12 s (limit 70)  (1 sample)
handcheck: 13 findings in 8 shots (419 hands judged in 117 samples, start/middle/end of each shot)
```

## legcheck (exit 0)

```
36.62-39.35 s  WARN FOOT_UP  shot S18  dad.R#0  ankle angle 28.9 deg: the toes point up the shin (limit 55)  (3 samples)
36.62-39.35 s  WARN FOOT_UP  shot S18  gran.L#0  ankle angle 13.54 deg: the toes point up the shin (limit 55)  (3 samples)
36.62-39.35 s  WARN FOOT_UP  shot S18  gran.R#0  ankle angle 12.29 deg: the toes point up the shin (limit 55)  (3 samples)
44.52-47.45 s  WARN FOOT_UP  shot S21  dad.R#0  ankle angle 31.08 deg: the toes point up the shin (limit 55)  (3 samples)
legcheck: 4 findings in 2 shots (466 legs judged in 117 samples)
```

## contactcheck (exit 0)

```
6.37-7.37 s  WARN SURFACE_MISSING  shot S04  dad.R#0  on "floor", which this draw did not log (logSurface)  (2 samples)
6.87-6.87 s  WARN SURFACE_MISSING  shot S04  dad.L#0  on "floor", which this draw did not log (logSurface)  (1 sample)
9.97-9.97 s  WARN FOOT_SLIDE  shot S06  dad.L#0  planted foot slides 5.54 px along floor in 1/12 s (limit 3)  (1 sample)
9.97-9.97 s  WARN FOOT_SLIDE  shot S06  dad.R#0  planted foot slides 5.54 px along floor in 1/12 s (limit 3)  (1 sample)
14.37-14.37 s  WARN FOOT_SLIDE  shot S08  dad.L#0  planted foot slides 515.33 px along floor in 1/12 s (limit 3)  (1 sample)
14.37-14.37 s  WARN FOOT_SLIDE  shot S08  dad.R#0  planted foot slides 481.26 px along floor in 1/12 s (limit 3)  (1 sample)
15.37-17.37 s  WARN SURFACE_MISSING  shot S09  dad.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
15.37-17.37 s  WARN SURFACE_MISSING  shot S09  dad.R#0  on "floor", which this draw did not log (logSurface)  (9 samples)
15.37-17.37 s  WARN SURFACE_MISSING  shot S09  girl.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
15.37-17.37 s  WARN SURFACE_MISSING  shot S09  girl.R#0  on "floor", which this draw did not log (logSurface)  (9 samples)
17.52-19.02 s  WARN SURFACE_MISSING  shot S10  dad.L#0  on "floor", which this draw did not log (logSurface)  (7 samples)
17.52-19.02 s  WARN SURFACE_MISSING  shot S10  dad.R#0  on "floor", which this draw did not log (logSurface)  (7 samples)
17.52-19.02 s  WARN SURFACE_MISSING  shot S10  girl.L#0  on "floor", which this draw did not log (logSurface)  (7 samples)
17.52-19.02 s  WARN SURFACE_MISSING  shot S10  girl.R#0  on "floor", which this draw did not log (logSurface)  (7 samples)
19.27-20.52 s  WARN SURFACE_MISSING  shot S11  dad.L#0  on "floor", which this draw did not log (logSurface)  (6 samples)
19.27-20.52 s  WARN SURFACE_MISSING  shot S11  dad.R#0  on "floor", which this draw did not log (logSurface)  (6 samples)
19.27-20.52 s  WARN SURFACE_MISSING  shot S11  girl.L#0  on "floor", which this draw did not log (logSurface)  (6 samples)
19.27-20.52 s  WARN SURFACE_MISSING  shot S11  girl.R#0  on "floor", which this draw did not log (logSurface)  (6 samples)
21.47-23.22 s  WARN SURFACE_MISSING  shot S12  dad.L#0  on "floor", which this draw did not log (logSurface)  (5 samples)
21.47-23.72 s  WARN SURFACE_MISSING  shot S12  dad.R#0  on "floor", which this draw did not log (logSurface)  (5 samples)
66.77-69.02 s  WARN SURFACE_MISSING  shot S30  dad.R#0  on "floor", which this draw did not log (logSurface)  (8 samples)
67.02-68.77 s  WARN SURFACE_MISSING  shot S30  dad.L#0  on "floor", which this draw did not log (logSurface)  (6 samples)
69.17-71.67 s  WARN SURFACE_MISSING  shot S31  dad.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
69.17-71.67 s  WARN SURFACE_MISSING  shot S31  dad.R#0  on "floor", which this draw did not log (logSurface)  (11 samples)
69.67-70.17 s  WARN PROP_POP  shot S31  joro-axe  moves 181.32 px in 1/12 s (limit 80; free: "<why>" when it flies)  (2 samples)
71.77-73.27 s  WARN SURFACE_MISSING  shot S32  dad.L#0  on "floor", which this draw did not log (logSurface)  (7 samples)
71.77-73.27 s  WARN SURFACE_MISSING  shot S32  dad.R#0  on "floor", which this draw did not log (logSurface)  (7 samples)
71.77-73.27 s  WARN SURFACE_MISSING  shot S32  girl.R#0  on "floor", which this draw did not log (logSurface)  (5 samples)
71.77-73.27 s  WARN SURFACE_MISSING  shot S32  gran.L#0  on "floor", which this draw did not log (logSurface)  (7 samples)
71.77-73.27 s  WARN SURFACE_MISSING  shot S32  gran.R#0  on "floor", which this draw did not log (logSurface)  (7 samples)
72.77-73.27 s  WARN SURFACE_MISSING  shot S32  girl.L#0  on "floor", which this draw did not log (logSurface)  (3 samples)
73.57-76.57 s  WARN SURFACE_MISSING  shot S33  gran.L#0  on "floor", which this draw did not log (logSurface)  (13 samples)
73.57-76.57 s  WARN SURFACE_MISSING  shot S33  gran.R#0  on "floor", which this draw did not log (logSurface)  (13 samples)
76.67-78.92 s  WARN SURFACE_MISSING  shot S34  girl.L#0  on "floor", which this draw did not log (logSurface)  (10 samples)
76.67-78.92 s  WARN SURFACE_MISSING  shot S34  girl.R#0  on "floor", which this draw did not log (logSurface)  (10 samples)
76.67-78.92 s  WARN SURFACE_MISSING  shot S34  dad.L#0  on "floor", which this draw did not log (logSurface)  (10 samples)
78.17-78.92 s  WARN SURFACE_MISSING  shot S34  dad.R#0  on "floor", which this draw did not log (logSurface)  (4 samples)
79.07-81.57 s  WARN SURFACE_MISSING  shot S35  girl.L#0  on "floor", which this draw did not log (logSurface)  (11 samples)
79.07-81.57 s  WARN SURFACE_MISSING  shot S35  girl.R#0  on "floor", which this draw did not log (logSurface)  (11 samples)
79.07-81.57 s  WARN SURFACE_MISSING  shot S35  dad.L#0  on "floor", which this draw did not log (logSurface)  (11 samples)
79.07-81.57 s  WARN SURFACE_MISSING  shot S35  dad.R#0  on "floor", which this draw did not log (logSurface)  (11 samples)
81.87-84.37 s  WARN SURFACE_MISSING  shot S36  dad.L#0  on "floor", which this draw did not log (logSurface)  (11 samples)
81.87-84.37 s  WARN SURFACE_MISSING  shot S36  dad.R#0  on "floor", which this draw did not log (logSurface)  (11 samples)
81.87-84.37 s  WARN SURFACE_MISSING  shot S36  girl.L#0  on "floor", which this draw did not log (logSurface)  (11 samples)
81.87-84.37 s  WARN SURFACE_MISSING  shot S36  girl.R#0  on "floor", which this draw did not log (logSurface)  (11 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  gran.L#0  on "floor-gran", which this draw did not log (logSurface)  (9 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  gran.R#0  on "floor-gran", which this draw did not log (logSurface)  (9 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  dad.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  dad.R#0  on "floor", which this draw did not log (logSurface)  (9 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  girl.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  girl.R#0  on "floor", which this draw did not log (logSurface)  (9 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  gran.L#0  on "floor-gran", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  gran.R#0  on "floor-gran", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  girl.L#0  on "floor", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  girl.R#0  on "floor", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  dad.L#0  on "floor", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  dad.R#0  on "floor", which this draw did not log (logSurface)  (14 samples)
contactcheck: 57 findings in 16 shots (70 props and 873 feet judged in 380 samples, every 0.25 s)
```

## cutcheck (exit 0)

```
7.65 s  WARN CUT_POSE  cut S04 -> S05  dad.R  hand hold -> open across the cut
15.35 s  WARN CUT_POSE  cut S08 -> S09  dad.L  hand hold -> open across the cut
15.35 s  WARN CUT_REACH  cut S08 -> S09  dad.L  wrist -2.17 -> -0.87 head heights against the shoulder (limit 1.2): the hand jumps across the cut
15.35 s  WARN CUT_TILT  cut S08 -> S09  girl  head tilt -59.06 -> 0 deg across the cut (limit 30)
23.85 s  WARN CUT_NEW  cut S12 -> S13  pole  appears in dad.R's hand after the cut; that hand was empty in frame before it
23.85 s  WARN CUT_POSE  cut S12 -> S13  dad.L  hand open -> hold across the cut
23.85 s  WARN CUT_POSE  cut S12 -> S13  dad.R  hand open -> hold across the cut
23.85 s  WARN CUT_REACH  cut S12 -> S13  dad.R  wrist -2.37 -> -0.99 head heights against the shoulder (limit 1.2): the hand jumps across the cut
30.55 s  WARN CUT_REACH  cut S15 -> S16  joro.L  wrist -0.57 -> -2.8 head heights against the shoulder (limit 1.2): the hand jumps across the cut
30.55 s  WARN CUT_POSE  cut S15 -> S16  joro.R  hand open -> pinch across the cut
30.55 s  WARN CUT_REACH  cut S15 -> S16  joro.R  wrist -0.57 -> -2.64 head heights against the shoulder (limit 1.2): the hand jumps across the cut
36.60 s  WARN CUT_GONE  cut S17 -> S18  joro-axe  held by dad.R before the cut, gone after it while that hand is still in frame
36.60 s  WARN CUT_GONE  cut S17 -> S18  joro-axe  held by dad.R before the cut, gone after it while that hand is still in frame
36.60 s  WARN CUT_POSE  cut S17 -> S18  dad.L  hand hold -> open across the cut
36.60 s  WARN CUT_POSE  cut S17 -> S18  dad.R  hand hold -> open across the cut
36.60 s  WARN CUT_REACH  cut S17 -> S18  dad.R  wrist -0.99 -> -2.37 head heights against the shoulder (limit 1.2): the hand jumps across the cut
39.40 s  WARN CUT_POSE  cut S18 -> S19  gran.R  hand hold -> open across the cut
44.50 s  WARN CUT_POSE  cut S20 -> S21  dad.L  hand hold -> open across the cut
59.70 s  WARN CUT_GONE  cut S25 -> S26  joro-axe  held by dad.R before the cut, gone after it while that hand is still in frame
59.70 s  WARN CUT_NEW  cut S25 -> S26  axe  appears in dad.R's hand after the cut; that hand was empty in frame before it
64.10 s  WARN CUT_TILT  cut S27 -> S28  girl  head tilt -76.42 -> 0 deg across the cut (limit 30)
66.75 s  WARN CUT_TILT  cut S29 -> S30  girl  head tilt 0 -> -110.26 deg across the cut (limit 30)
71.75 s  WARN CUT_REACH  cut S31 -> S32  girl.L  wrist -0.53 -> -1.88 head heights against the shoulder (limit 1.2): the hand jumps across the cut
71.75 s  WARN CUT_POSE  cut S31 -> S32  dad.L  hand hold -> open across the cut
71.75 s  WARN CUT_POSE  cut S31 -> S32  dad.R  hand hold -> open across the cut
71.75 s  WARN CUT_TILT  cut S31 -> S32  girl  head tilt -121.14 -> 0 deg across the cut (limit 30)
73.55 s  WARN CUT_POSE  cut S32 -> S33  gran.R  hand open -> hold across the cut
79.05 s  WARN CUT_POSE  cut S34 -> S35  dad.R  hand hold -> open across the cut
81.85 s  WARN CUT_REACH  cut S35 -> S36  dad.L  wrist -2.39 -> -0.72 head heights against the shoulder (limit 1.2): the hand jumps across the cut
81.85 s  WARN CUT_REACH  cut S35 -> S36  dad.R  wrist -2.39 -> -0.96 head heights against the shoulder (limit 1.2): the hand jumps across the cut
cutcheck: 30 findings at 14 of 38 cuts (0 time jumps skipped)
```

## motioncheck (exit 0)

```
8.00-8.07 s  WARN SNAP  shot S05  diff 6.04 = 5.5 x 1.10 (median before)
8.10-8.17 s  WARN SNAP  shot S05  diff 6.53 = 5.7 x 1.15 (median before)
9.57-9.67 s  WARN SNAP  shot S06  diff 3.95 = 15.7 x 0.25 (median before)
10.03-10.13 s  WARN SNAP  shot S06  diff 3.38 = 13.6 x 0.25 (median before)
10.47-10.60 s  WARN SNAP  shot S06  diff 5.82 = 24.0 x 0.24 (median before)
12.97-13.00 s  WARN SNAP  shot S08  diff 33.80 = 136.8 x 0.25 (median before)
13.07-13.23 s  WARN SNAP  shot S08  diff 2.41 = 9.8 x 0.25 (median before)
14.43-14.47 s  WARN SNAP  shot S08  diff 38.08 = 50.5 x 0.75 (median before)
14.90-14.93 s  WARN SNAP  shot S08  diff 3.36 = 5.1 x 0.66 (median before)
15.83-16.07 s  WARN SNAP  shot S09  diff 12.99 = 26.0 x 0.50 (median before)
15.83-15.87 s  WARN CUT_POP  shot cut@15.9  1 frame before the cut at 15.9 s: diff 4.86 = 8.2 x
16.03-16.07 s  WARN CUT_POP  shot cut@16.03  1 frame after the cut at 16.03 s: diff 3.04 = 3.4 x
17.03-17.20 s  WARN SNAP  shot S09  diff 7.96 = 21.7 x 0.37 (median before)
20.53-20.80 s  WARN SNAP  shot S11  diff 56.12 = 194.5 x 0.29 (median before)
22.37-22.63 s  WARN SNAP  shot S12  diff 39.94 = 95.0 x 0.42 (median before)
22.97-23.00 s  WARN SNAP  shot S12  diff 36.70 = 12.7 x 2.89 (median before)
29.57-29.60 s  WARN SNAP  shot S15  diff 23.73 = 26.9 x 0.88 (median before)
30.40-30.43 s  WARN CUT_POP  shot cut@30.57  4 frames before the cut at 30.57 s: diff 2.01 = 3.9 x
36.97-37.00 s  WARN SNAP  shot S18  diff 1.32 = 5.4 x 0.24 (median before)
40.53-40.57 s  WARN SNAP  shot S19  diff 42.06 = 286.0 x 0.15 (median before)
42.47-42.70 s  WARN SNAP  shot S20  diff 1.41 = 10.8 x 0.13 (median before)
48.87-48.90 s  WARN SNAP  shot S22  diff 20.20 = 2260.6 x 0.01 (median before)
49.10-49.47 s  WARN SNAP  shot S22  diff 5.10 = 5.1 x 1.00 (median before)
52.43-52.47 s  WARN SNAP  shot S23  diff 31.79 = 175.1 x 0.18 (median before)
52.47-54.47 s  WARN DEAD_HOLD  shot S23  2.0 s with every diff < 0.4 (max 0.13)
54.73-54.87 s  WARN SNAP  shot S24  diff 1.07 = 34.2 x 0.03 (median before)
55.33-58.00 s  WARN DEAD_HOLD  shot S24  2.7 s with every diff < 0.4 (max 0.27)
61.33-64.00 s  WARN DEAD_HOLD  shot S27  2.7 s with every diff < 0.4 (max 0.32)
64.13-64.30 s  WARN SNAP  shot S28  diff 4.16 = 27.8 x 0.15 (median before)
65.10-65.13 s  WARN SNAP  shot S28  diff 1.60 = 17.1 x 0.09 (median before)
66.23-66.33 s  WARN SNAP  shot S29  diff 2.75 = 15.9 x 0.17 (median before)
66.37-66.43 s  WARN SNAP  shot S29  diff 20.07 = 20.2 x 0.99 (median before)
67.03-69.07 s  WARN DEAD_HOLD  shot S30  2.0 s with every diff < 0.4 (max 0.36)
70.23-70.40 s  WARN SNAP  shot S31  diff 5.06 = 44.2 x 0.11 (median before)
70.53-70.57 s  WARN SNAP  shot S31  diff 24.74 = 63.8 x 0.39 (median before)
72.10-72.23 s  WARN SNAP  shot S32  diff 36.59 = 698.8 x 0.05 (median before)
72.30-72.33 s  WARN SNAP  shot S32  diff 40.57 = 774.8 x 0.05 (median before)
72.37-72.40 s  WARN SNAP  shot S32  diff 40.57 = 774.8 x 0.05 (median before)
72.87-72.90 s  WARN SNAP  shot S32  diff 0.89 = 12.3 x 0.07 (median before)
73.60-76.57 s  WARN DEAD_HOLD  shot S33  3.0 s with every diff < 0.4 (max 0.11)
78.13-78.17 s  WARN SNAP  shot S34  diff 37.50 = 4378.5 x 0.01 (median before)
79.17-79.27 s  WARN SNAP  shot S35  diff 2.75 = 32.3 x 0.09 (median before)
79.50-81.77 s  WARN DEAD_HOLD  shot S35  2.3 s with every diff < 0.4 (max 0.40)
81.90-84.47 s  WARN DEAD_HOLD  shot S36  2.6 s with every diff < 0.4 (max 0.25)
84.47-84.50 s  WARN SNAP  shot S36  diff 73.55 = 691.6 x 0.11 (median before)
87.20-89.37 s  WARN DEAD_HOLD  shot S38  2.2 s with every diff < 0.4 (max 0.16)
92.57-92.77 s  WARN SNAP  shot S39  diff 95.64 = 209.9 x 0.46 (median before)
92.57-92.60 s  WARN CUT_POP  shot cut@92.63  1 frame before the cut at 92.63 s: diff 2.78 = 4.4 x
motioncheck: 48 findings (36 SNAP, 8 DEAD_HOLD, 4 CUT_POP) over 93.4 s, 39 shots, 5.8 s
```

## soundcheck (exit 0)

```
sound ok, peak -2 dBFS
```

## openingcheck (exit 0)

```
shot  1   0.00- 2.41 s (posted)  ok
shot  2   2.41- 4.63 s (posted)  ok
shot  3   4.63- 5.93 s (posted)  ok
shot  4   5.93- 7.13 s (posted)  ok
shot  5   7.13- 8.80 s (posted)  ok
shot  6   8.80-10.09 s (posted)  ok
openingcheck: PASS (0 flagged shot(s) in the first 10 s at 1.08x)
```
