# Pre-Sol check: out/legend-jorogumo/draft/draft-1x.mp4

213 findings (scalecheck 0, framecheck 2, armcheck 28, headcheck 20, handcheck 24, legcheck 6, contactcheck 57, cutcheck 34, motioncheck 42, soundcheck 0, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## LOOK FIRST: the 10 biggest pose jumps inside shots

Burst sheets: /home/user/viral-engine/out/legend-jorogumo/draft/look-first/item-FIX<n>.jpg. Each is a real in-between to add, a planned cut (mark the motioncheck line "intended"), or fine.

1. 12.97-13.00 s  shot S08  diff 34.88 + HEAD NECK_POP
2. 52.43-52.47 s  shot S23  diff 31.94
3. 70.53-70.57 s  shot S31  diff 25.98 + HEAD NECK_POP
4. 48.87-48.90 s  shot S22  diff 23.77
5. 29.57-29.60 s  shot S15  diff 23.69 + HEAD NECK_POP
6. 66.37-66.43 s  shot S29  diff 20.12
7. 15.83-16.07 s  shot S09  diff 12.69
8. 42.73-43.07 s  shot S20  diff 8.27 + HEAD NECK_POP
9. 10.47-10.57 s  shot S06  diff 7.94
10. 17.03-17.20 s  shot S09  diff 7.75

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 1 file(s)
```

## framecheck (exit 1)

```
14.50-14.90  FAIL CAPTION_FACE  caption L03 over f1's face (up to 41 px in)  [shot S08]
 79.10-81.80  FAIL FACE_EDGE     f0 face up to 76% outside the frame  [shot S35]
framecheck storyboards/series/legend/jorogumo/board.mjs: 935 samples, 2 FAIL, 0 WARN -> FAIL
```

## armcheck (exit 0)

```
0.02-2.50 s  WARN CROSS  shot S01  girl.R#0  1.26 head widths over the midline (1.12 the joint, sleeve edge included; limit 0.35)  (3 samples)
2.57-4.90 s  WARN CROSS  shot S02  girl.R#0  1.26 head widths over the midline (1.12 the joint, sleeve edge included; limit 0.35)  (3 samples)
4.97-6.30 s  WARN CROSS  shot S03  girl.R#0  1.26 head widths over the midline (1.12 the joint, sleeve edge included; limit 0.35)  (3 samples)
5.63-5.63 s  WARN ARM_POP  shot S03  girl.L#0  elbow moves 114.02 px in 1/12 s (limit 60)  (1 sample)
7.67-9.40 s  WARN CROSS  shot S05  girl.R#0  1.26 head widths over the midline (1.12 the joint, sleeve edge included; limit 0.35)  (3 samples)
9.47-9.47 s  WARN ARM_POP  shot S06  girl.L#0  elbow moves 187.06 px in 1/12 s (limit 60)  (1 sample)
9.47-10.80 s  WARN CROSS  shot S06  girl.R#0  0.76 head widths over the midline (0.62 the joint, sleeve edge included; limit 0.35)  (3 samples)
12.37-12.37 s  WARN ARM_POP  shot S08  girl.L#0  elbow moves 162.59 px in 1/12 s (limit 60)  (1 sample)
12.37-15.30 s  WARN CROSS  shot S08  girl.R#0  0.76 head widths over the midline (0.62 the joint, sleeve edge included; limit 0.35)  (2 samples)
13.83-13.83 s  WARN ARM_POP  shot S08  dad.R#0  wrist moves 206.26 px in 1/12 s (limit 60)  (2 samples)
22.63-23.80 s  WARN CROSS  shot S12  girl.R#0  0.72 head widths over the midline (0.72 the joint, sleeve edge included; limit 0.35)  (2 samples)
25.37-28.30 s  WARN ARM_RATIO  shot S14  joro.L#0  upper/forearm 2.52 (limit 0.75-1.33)  (3 samples)
25.37-28.30 s  WARN ARM_RATIO  shot S14  joro.R#0  upper/forearm 2.52 (limit 0.75-1.33)  (3 samples)
28.37-30.50 s  WARN ARM_RATIO  shot S15  joro.L#0  upper/forearm 2.52 (limit 0.75-1.33)  (3 samples)
28.37-30.50 s  WARN ARM_RATIO  shot S15  joro.R#0  upper/forearm 2.52 (limit 0.75-1.33)  (3 samples)
36.62-39.35 s  WARN CROSS  shot S18  girl.R#0  0.67 head widths over the midline (0.52 the joint, sleeve edge included; limit 0.35)  (3 samples)
42.89-42.89 s  WARN ARM_POP  shot S20  dad.L#0  elbow moves 201.99 px in 1/12 s (limit 60)  (2 samples)
42.89-42.89 s  WARN ARM_POP  shot S20  dad.R#0  elbow moves 204.37 px in 1/12 s (limit 60)  (2 samples)
71.62-71.62 s  WARN ARM_POP  shot S31  girl.L#0  wrist moves 86.31 px in 1/12 s (limit 60)  (2 samples)
71.62-71.62 s  WARN ARM_POP  shot S31  girl.R#0  wrist moves 86.31 px in 1/12 s (limit 60)  (1 sample)
71.62-71.62 s  WARN ARM_POP  shot S31  dad.L#0  elbow moves 174.88 px in 1/12 s (limit 60)  (2 samples)
72.63-72.63 s  WARN ARM_POP  shot S32  girl.L#0  wrist moves 83.09 px in 1/12 s (limit 60)  (1 sample)
72.63-72.63 s  WARN ARM_POP  shot S32  girl.R#0  wrist moves 87.2 px in 1/12 s (limit 60)  (1 sample)
76.67-79.00 s  WARN CROSS  shot S34  girl.L#0  1.15 head widths over the midline (1.15 the joint, sleeve edge included; limit 0.35)  (3 samples)
79.07-81.80 s  WARN CROSS  shot S35  girl.L#0  1.2 head widths over the midline (1.2 the joint, sleeve edge included; limit 0.35)  (3 samples)
85.57-87.10 s  WARN CROSS  shot S37  girl.L#0  1.2 head widths over the midline (1.2 the joint, sleeve edge included; limit 0.35)  (3 samples)
87.17-89.40 s  WARN CROSS  shot S38  girl.L#0  1.2 head widths over the midline (1.2 the joint, sleeve edge included; limit 0.35)  (3 samples)
89.47-91.44 s  WARN CROSS  shot S39  girl.L#0  1.03 head widths over the midline (1.03 the joint, sleeve edge included; limit 0.35)  (2 samples)
armcheck: 28 findings in 18 shots (428 arms judged in 117 samples, start/middle/end of each shot)
```

## headcheck (exit 0)

```
8.17-8.42 s  WARN NECK_POP  shot S05  dad#0  neck base moves 102.01 px in 1/12 s (limit 60)  (4 samples)
12.95-14.45 s  WARN NECK_POP  shot S08  dad#0  neck base moves 427.84 px in 1/12 s (limit 60)  (4 samples)
19.60-20.52 s  WARN HEAD_TILT  shot S11  dad#0  head 0 deg, neck 45.75 deg: 45.75 deg apart (limit 40)  (12 samples)
21.64-23.80 s  WARN HEAD_TILT  shot S12  girl#0  head 8 deg, neck -40.32 deg: 48.32 deg apart (limit 40)  (27 samples)
25.70-25.87 s  WARN NECK_POP  shot S14  joro#0  neck base moves 89.45 px in 1/12 s (limit 60)  (4 samples)
29.54-29.62 s  WARN NECK_POP  shot S15  joro#0  neck base moves 240.64 px in 1/12 s (limit 60)  (2 samples)
35.09-35.42 s  WARN NECK_POP  shot S17  joro#0  neck base moves 95.5 px in 1/12 s (limit 60)  (8 samples)
42.82-43.15 s  WARN NECK_POP  shot S20  dad#0  neck base moves 190.88 px in 1/12 s (limit 60)  (8 samples)
54.90-55.07 s  WARN NECK_POP  shot S24  gran#0  neck base moves 76.59 px in 1/12 s (limit 60)  (4 samples)
64.12-66.04 s  WARN NECK_SHORT  shot S28  girl#0  neck 11.82 px = 0.05 head heights (limit 0.05)  (24 samples)
66.12-66.70 s  WARN NECK_SHORT  shot S29  girl#0  neck 11.82 px = 0.05 head heights (limit 0.05)  (8 samples)
70.25-70.42 s  WARN HEAD_TILT  shot S31  dad#0  head 0 deg, neck -46.22 deg: 46.22 deg apart (limit 40)  (3 samples)
70.50-70.59 s  WARN NECK_POP  shot S31  girl#0  neck base moves 458.97 px in 1/12 s (limit 60)  (2 samples)
76.67-79.00 s  WARN HEAD_TILT  shot S34  dad#0  head 0 deg, neck 42.02 deg: 42.02 deg apart (limit 40)  (29 samples)
79.32-81.82 s  WARN HEAD_TILT  shot S35  dad#0  head -9 deg, neck 46.16 deg: 55.16 deg apart (limit 40)  (31 samples)
81.87-84.45 s  WARN HEAD_TILT  shot S36  girl#0  head 22 deg, neck -71.14 deg: 93.14 deg apart (limit 40)  (32 samples)
84.45-84.54 s  WARN NECK_POP  shot S36  gran#0  neck base moves 448.16 px in 1/12 s (limit 60)  (2 samples)
85.57-87.07 s  WARN HEAD_TILT  shot S37  dad#0  head -9 deg, neck 46.16 deg: 55.16 deg apart (limit 40)  (19 samples)
87.17-89.42 s  WARN HEAD_TILT  shot S38  dad#0  head -9 deg, neck 46.16 deg: 55.16 deg apart (limit 40)  (28 samples)
89.47-92.72 s  WARN HEAD_TILT  shot S39  dad#0  head -9 deg, neck 39.43 deg: 48.43 deg apart (limit 40)  (40 samples)
52.44-52.52 s  NOTE POSE_SWAP  shot S23  dad  moves up to 579.01 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
70.50-70.59 s  NOTE POSE_SWAP  shot S31  gran, dad  moves up to 1041.33 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
78.09-78.17 s  NOTE POSE_SWAP  shot S34  girl, dad  moves up to 1745.93 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
headcheck: 20 findings in 18 shots (2139 heads judged in 1124 samples at 12 fps)
```

## handcheck (exit 0)

```
9.47-9.47 s  WARN HAND_POP  shot S06  girl.L#0  fingertip moves 100.2 px in 1/12 s (limit 70)  (1 sample)
12.37-12.37 s  WARN HAND_POP  shot S08  girl.L#0  fingertip moves 87.08 px in 1/12 s (limit 70)  (1 sample)
13.83-13.83 s  WARN HAND_POP  shot S08  dad.R#0  fingertip moves 318.62 px in 1/12 s (limit 70)  (1 sample)
15.37-17.45 s  WARN HAND_IN_FACE  shot S09  girl.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (3 samples)
17.52-19.20 s  WARN HAND_IN_FACE  shot S10  girl.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (3 samples)
19.27-20.34 s  WARN HAND_EDGE  shot S11  dad.R#0  0.46 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (2 samples)
19.27-20.34 s  WARN HAND_IN_FACE  shot S11  girl.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (2 samples)
26.84-28.30 s  WARN HAND_SIZE  shot S14  joro.L#0  hand 0.39 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
26.84-28.30 s  WARN HAND_SIZE  shot S14  joro.R#0  hand 0.39 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
28.37-30.50 s  WARN HAND_SIZE  shot S15  joro.L#0  hand 0.39 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
28.37-30.50 s  WARN HAND_SIZE  shot S15  joro.R#0  hand 0.39 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
35.61-36.55 s  WARN HAND_EDGE  shot S17  joro.R#0  0 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (2 samples)
36.62-36.62 s  WARN HAND_EDGE  shot S18  dad.R#0  0 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (1 sample)
41.32-41.32 s  WARN HAND_EDGE  shot S20  dad.L#0  0.34 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (1 sample)
42.89-42.89 s  WARN HAND_POP  shot S20  dad.L#0  fingertip moves 201.21 px in 1/12 s (limit 70)  (1 sample)
42.89-42.89 s  WARN HAND_POP  shot S20  dad.R#0  fingertip moves 200.04 px in 1/12 s (limit 70)  (1 sample)
66.77-69.10 s  WARN HAND_SIZE  shot S30  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
70.44-70.44 s  WARN HAND_SIZE  shot S31  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
71.62-71.62 s  WARN HAND_POP  shot S31  girl.L#0  fingertip moves 89.79 px in 1/12 s (limit 70)  (1 sample)
71.62-71.62 s  WARN HAND_POP  shot S31  girl.R#0  fingertip moves 116.86 px in 1/12 s (limit 70)  (1 sample)
71.62-71.62 s  WARN HAND_POP  shot S31  dad.L#0  fingertip moves 201.45 px in 1/12 s (limit 70)  (1 sample)
72.63-72.63 s  WARN HAND_POP  shot S32  girl.L#0  fingertip moves 126.31 px in 1/12 s (limit 70)  (1 sample)
72.63-72.63 s  WARN HAND_POP  shot S32  girl.R#0  fingertip moves 131.33 px in 1/12 s (limit 70)  (1 sample)
73.50-73.50 s  WARN HAND_IN_FACE  shot S32  girl.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (1 sample)
handcheck: 24 findings in 13 shots (429 hands judged in 117 samples, start/middle/end of each shot)
```

## legcheck (exit 0)

```
36.62-39.35 s  WARN FOOT_UP  shot S18  dad.R#0  ankle angle 29.15 deg: the toes point up the shin (limit 55)  (3 samples)
36.62-39.35 s  WARN FOOT_UP  shot S18  gran.L#0  ankle angle 13.42 deg: the toes point up the shin (limit 55)  (3 samples)
36.62-39.35 s  WARN FOOT_UP  shot S18  gran.R#0  ankle angle 12.35 deg: the toes point up the shin (limit 55)  (3 samples)
42.89-42.89 s  WARN LEG_POP  shot S20  dad.L#0  ankle moves 429.31 px in 1/12 s (limit 60)  (2 samples)
42.89-42.89 s  WARN LEG_POP  shot S20  dad.R#0  knee moves 115.86 px in 1/12 s (limit 60)  (1 sample)
44.52-47.45 s  WARN FOOT_UP  shot S21  dad.R#0  ankle angle 30.17 deg: the toes point up the shin (limit 55)  (3 samples)
legcheck: 6 findings in 3 shots (476 legs judged in 117 samples)
```

## contactcheck (exit 0)

```
6.37-6.87 s  WARN SURFACE_MISSING  shot S04  dad.R#0  on "floor", which this draw did not log (logSurface)  (2 samples)
7.37-7.37 s  WARN SURFACE_MISSING  shot S04  dad.L#0  on "floor", which this draw did not log (logSurface)  (1 sample)
9.97-9.97 s  WARN FOOT_SLIDE  shot S06  dad.L#0  planted foot slides 5.54 px along floor in 1/12 s (limit 3)  (1 sample)
9.97-9.97 s  WARN FOOT_SLIDE  shot S06  dad.R#0  planted foot slides 5.54 px along floor in 1/12 s (limit 3)  (1 sample)
14.37-14.37 s  WARN FOOT_SLIDE  shot S08  dad.L#0  planted foot slides 375.98 px along floor in 1/12 s (limit 3)  (1 sample)
14.37-14.37 s  WARN FOOT_SLIDE  shot S08  dad.R#0  planted foot slides 380.81 px along floor in 1/12 s (limit 3)  (1 sample)
15.37-17.37 s  WARN SURFACE_MISSING  shot S09  dad.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
15.37-17.37 s  WARN SURFACE_MISSING  shot S09  dad.R#0  on "floor", which this draw did not log (logSurface)  (9 samples)
15.37-17.37 s  WARN SURFACE_MISSING  shot S09  girl.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
15.37-17.37 s  WARN SURFACE_MISSING  shot S09  girl.R#0  on "floor", which this draw did not log (logSurface)  (9 samples)
17.52-19.02 s  WARN SURFACE_MISSING  shot S10  dad.L#0  on "floor", which this draw did not log (logSurface)  (7 samples)
17.52-19.02 s  WARN SURFACE_MISSING  shot S10  dad.R#0  on "floor", which this draw did not log (logSurface)  (7 samples)
17.52-19.02 s  WARN SURFACE_MISSING  shot S10  girl.L#0  on "floor", which this draw did not log (logSurface)  (7 samples)
17.52-19.02 s  WARN SURFACE_MISSING  shot S10  girl.R#0  on "floor", which this draw did not log (logSurface)  (7 samples)
19.27-20.52 s  WARN SURFACE_MISSING  shot S11  dad.L#0  on "floor", which this draw did not log (logSurface)  (6 samples)
19.27-20.52 s  WARN SURFACE_MISSING  shot S11  girl.L#0  on "floor", which this draw did not log (logSurface)  (6 samples)
19.27-20.52 s  WARN SURFACE_MISSING  shot S11  girl.R#0  on "floor", which this draw did not log (logSurface)  (6 samples)
21.47-23.22 s  WARN SURFACE_MISSING  shot S12  dad.L#0  on "floor", which this draw did not log (logSurface)  (6 samples)
21.47-23.72 s  WARN SURFACE_MISSING  shot S12  dad.R#0  on "floor", which this draw did not log (logSurface)  (7 samples)
66.77-68.77 s  WARN SURFACE_MISSING  shot S30  dad.R#0  on "floor", which this draw did not log (logSurface)  (5 samples)
68.77-69.02 s  WARN SURFACE_MISSING  shot S30  dad.L#0  on "floor", which this draw did not log (logSurface)  (2 samples)
69.17-70.42 s  WARN GRIP_GAP  shot S31  joro-axe  grip 360.99 px from dad.R's hand (limit 8)  (6 samples)
69.17-70.17 s  WARN PROP_POP  shot S31  joro-axe  moves 335.16 px in 1/12 s (limit 80; free: "<why>" when it flies)  (6 samples)
69.17-71.67 s  WARN SURFACE_MISSING  shot S31  dad.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
69.17-71.67 s  WARN SURFACE_MISSING  shot S31  dad.R#0  on "floor", which this draw did not log (logSurface)  (11 samples)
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
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  girl.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  girl.R#0  on "floor", which this draw did not log (logSurface)  (9 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  dad.L#0  on "floor", which this draw did not log (logSurface)  (9 samples)
87.17-89.17 s  WARN SURFACE_MISSING  shot S38  dad.R#0  on "floor", which this draw did not log (logSurface)  (9 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  gran.L#0  on "floor-gran", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  gran.R#0  on "floor-gran", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  girl.L#0  on "floor", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  girl.R#0  on "floor", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  dad.L#0  on "floor", which this draw did not log (logSurface)  (14 samples)
89.47-92.72 s  WARN SURFACE_MISSING  shot S39  dad.R#0  on "floor", which this draw did not log (logSurface)  (14 samples)
contactcheck: 57 findings in 16 shots (76 props and 889 feet judged in 380 samples, every 0.25 s)
```

## cutcheck (exit 0)

```
7.65 s  WARN CUT_REACH  cut S04 -> S05  dad.L  wrist -1.01 -> -2.42 head heights against the shoulder (limit 1.2): the hand jumps across the cut
7.65 s  WARN CUT_POSE  cut S04 -> S05  dad.R  hand hold -> open across the cut
15.35 s  WARN CUT_POSE  cut S08 -> S09  dad.L  hand hold -> open across the cut
15.35 s  WARN CUT_REACH  cut S08 -> S09  dad.L  wrist -2.29 -> -0.91 head heights against the shoulder (limit 1.2): the hand jumps across the cut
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
54.55 s  WARN CUT_REACH  cut S23 -> S24  gran.L  wrist -1.95 -> -0.27 head heights against the shoulder (limit 1.2): the hand jumps across the cut
54.55 s  WARN CUT_REACH  cut S23 -> S24  gran.R  wrist -1.95 -> -0.27 head heights against the shoulder (limit 1.2): the hand jumps across the cut
54.55 s  WARN CUT_TILT  cut S23 -> S24  girl  head tilt 0 -> 73.79 deg across the cut (limit 30)
54.55 s  WARN CUT_TILT  cut S23 -> S24  gran  head tilt 0 -> 82.1 deg across the cut (limit 30)
59.70 s  WARN CUT_GONE  cut S25 -> S26  joro-axe  held by dad.R before the cut, gone after it while that hand is still in frame
59.70 s  WARN CUT_NEW  cut S25 -> S26  axe  appears in dad.R's hand after the cut; that hand was empty in frame before it
66.75 s  WARN CUT_TILT  cut S29 -> S30  girl  head tilt 0 -> -110.26 deg across the cut (limit 30)
71.75 s  WARN CUT_REACH  cut S31 -> S32  girl.L  wrist -0.45 -> -1.88 head heights against the shoulder (limit 1.2): the hand jumps across the cut
71.75 s  WARN CUT_POSE  cut S31 -> S32  dad.L  hand hold -> open across the cut
71.75 s  WARN CUT_POSE  cut S31 -> S32  dad.R  hand hold -> open across the cut
71.75 s  WARN CUT_TILT  cut S31 -> S32  girl  head tilt -121.14 -> 0 deg across the cut (limit 30)
73.55 s  WARN CUT_POSE  cut S32 -> S33  gran.R  hand open -> hold across the cut
79.05 s  WARN CUT_POSE  cut S34 -> S35  dad.R  hand hold -> open across the cut
81.85 s  WARN CUT_REACH  cut S35 -> S36  dad.L  wrist -2.39 -> -0.85 head heights against the shoulder (limit 1.2): the hand jumps across the cut
81.85 s  WARN CUT_REACH  cut S35 -> S36  dad.R  wrist -2.39 -> -0.92 head heights against the shoulder (limit 1.2): the hand jumps across the cut
cutcheck: 34 findings at 14 of 38 cuts (0 time jumps skipped)
```

## motioncheck (exit 0)

```
5.67-5.70 s  WARN SNAP  shot S03  diff 2.17 = 6.1 x 0.36 (median before)
8.00-8.20 s  WARN SNAP  shot S05  diff 6.79 = 6.4 x 1.07 (median before)
9.57-9.63 s  WARN SNAP  shot S06  diff 5.41 = 5.7 x 0.94 (median before)
10.03-10.10 s  WARN SNAP  shot S06  diff 5.17 = 5.8 x 0.89 (median before)
10.47-10.57 s  WARN SNAP  shot S06  diff 7.94 = 8.4 x 0.94 (median before)
12.97-13.00 s  WARN SNAP  shot S08  diff 34.88 = 107.3 x 0.33 (median before)
13.10-13.13 s  WARN SNAP  shot S08  diff 2.41 = 5.1 x 0.47 (median before)
14.43-14.47 s  WARN SNAP  shot S08  diff 35.12 = 46.7 x 0.75 (median before)
15.83-16.07 s  WARN SNAP  shot S09  diff 12.69 = 38.7 x 0.33 (median before)
15.83-15.87 s  WARN CUT_POP  shot cut@15.9  1 frame before the cut at 15.9 s: diff 4.00 = 6.1 x
16.03-16.07 s  WARN CUT_POP  shot cut@16.03  1 frame after the cut at 16.03 s: diff 2.75 = 2.8 x
17.03-17.20 s  WARN SNAP  shot S09  diff 7.75 = 14.4 x 0.54 (median before)
20.53-20.80 s  WARN SNAP  shot S11  diff 38.38 = 18023.0 x 0.00 (median before)
29.57-29.60 s  WARN SNAP  shot S15  diff 23.69 = 26.9 x 0.88 (median before)
30.40-30.43 s  WARN CUT_POP  shot cut@30.57  4 frames before the cut at 30.57 s: diff 1.10 = 2.4 x
40.53-40.57 s  WARN SNAP  shot S19  diff 42.90 = 179.4 x 0.24 (median before)
42.73-43.07 s  WARN SNAP  shot S20  diff 8.27 = 165.5 x 0.05 (median before)
42.80-42.87 s  WARN CUT_POP  shot cut@42.9  1 frame before the cut at 42.9 s: diff 5.55 = 27.8 x
48.87-48.90 s  WARN SNAP  shot S22  diff 23.77 = 2760.1 x 0.01 (median before)
49.10-49.47 s  WARN SNAP  shot S22  diff 5.10 = 5.0 x 1.01 (median before)
52.43-52.47 s  WARN SNAP  shot S23  diff 31.94 = 177.7 x 0.18 (median before)
52.47-54.47 s  WARN DEAD_HOLD  shot S23  2.0 s with every diff < 0.4 (max 0.14)
54.73-54.87 s  WARN SNAP  shot S24  diff 1.49 = 51.5 x 0.03 (median before)
55.20-58.00 s  WARN DEAD_HOLD  shot S24  2.8 s with every diff < 0.4 (max 0.25)
61.40-64.00 s  WARN DEAD_HOLD  shot S27  2.6 s with every diff < 0.4 (max 0.24)
64.13-64.30 s  WARN SNAP  shot S28  diff 4.31 = 28.8 x 0.15 (median before)
66.23-66.33 s  WARN SNAP  shot S29  diff 2.74 = 15.7 x 0.17 (median before)
66.37-66.43 s  WARN SNAP  shot S29  diff 20.12 = 20.6 x 0.98 (median before)
67.53-69.07 s  WARN DEAD_HOLD  shot S30  1.5 s with every diff < 0.4 (max 0.39)
70.23-70.40 s  WARN SNAP  shot S31  diff 5.11 = 30.8 x 0.17 (median before)
70.53-70.57 s  WARN SNAP  shot S31  diff 25.98 = 52.6 x 0.49 (median before)
71.87-71.97 s  WARN SNAP  shot S32  diff 35.06 = 366.3 x 0.10 (median before)
72.87-72.90 s  WARN SNAP  shot S32  diff 0.86 = 7.7 x 0.11 (median before)
73.60-76.10 s  WARN DEAD_HOLD  shot S33  2.5 s with every diff < 0.4 (max 0.07)
78.13-78.17 s  WARN SNAP  shot S34  diff 36.62 = 3547.0 x 0.01 (median before)
79.13-79.27 s  WARN SNAP  shot S35  diff 1.11 = 12.4 x 0.09 (median before)
79.57-81.77 s  WARN DEAD_HOLD  shot S35  2.2 s with every diff < 0.4 (max 0.18)
81.90-84.47 s  WARN DEAD_HOLD  shot S36  2.6 s with every diff < 0.4 (max 0.29)
84.47-84.50 s  WARN SNAP  shot S36  diff 73.91 = 690.5 x 0.11 (median before)
87.20-89.37 s  WARN DEAD_HOLD  shot S38  2.2 s with every diff < 0.4 (max 0.06)
92.57-92.77 s  WARN SNAP  shot S39  diff 99.57 = 469.5 x 0.21 (median before)
92.57-92.60 s  WARN CUT_POP  shot cut@92.63  1 frame before the cut at 92.63 s: diff 1.88 = 5.6 x
motioncheck: 42 findings (29 SNAP, 8 DEAD_HOLD, 5 CUT_POP) over 93.4 s, 39 shots, 6.7 s
```

## soundcheck (exit 0)

```
sound ok, peak -1.9 dBFS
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
