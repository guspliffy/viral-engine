# Pre-Sol check: out/legend-jersey-devil/final/final-1x.mp4

190 findings (scalecheck 0, framecheck 1, armcheck 12, headcheck 33, handcheck 41, legcheck 16, contactcheck 14, cutcheck 13, motioncheck 59, soundcheck 0, openingcheck 1). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## LOOK FIRST: the 10 biggest pose jumps inside shots

Burst sheets: /home/user/viral-engine/storyboards/series/legend/jersey-devil/look-first/item-FIX<n>.jpg. Each is a real in-between to add, a planned cut (mark the motioncheck line "intended"), or fine.

1. 4.23-4.27 s  shot S02  diff 33.94 + HEAD NECK_POP
2. 17.27-17.30 s  shot S07  diff 32.67 + HEAD NECK_POP
3. 22.43-22.47 s  shot S08  diff 32.17
4. 23.23-23.50 s  shot S08  diff 32.08
5. 24.57-24.60 s  shot S08  diff 30.8 + HEAD NECK_POP
6. 61.63-61.90 s  shot S22  diff 27.21
7. 57.37-57.40 s  shot S21  diff 26.56
8. 35.70-35.77 s  shot S11  diff 25.42
9. 60.43-60.47 s  shot S22  diff 24.12
10. 75.93-75.97 s  shot S28  diff 23.88 + HEAD NECK_POP

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 2 file(s)
```

## framecheck (exit 1)

```
30.60-33.90  FAIL FACE_EDGE     f1 face up to 96% outside the frame  [shot S10]
framecheck storyboards/series/legend/jersey-devil/board.mjs: 823 samples, 1 FAIL, 0 WARN -> FAIL
```

## armcheck (exit 0)

```
9.87-11.52 s  WARN ARM_POP  shot S05  devil.R#0  wrist moves 209.74 px in 1/12 s (limit 60)  (6 samples)
10.73-11.52 s  WARN ARM_POP  shot S05  devil.L#0  wrist moves 209.74 px in 1/12 s (limit 60)  (4 samples)
28.13-28.13 s  WARN ARM_POP  shot S09  mother.L#0  wrist moves 524.19 px in 1/12 s (limit 60)  (2 samples)
28.13-28.13 s  WARN ARM_POP  shot S09  mother.R#0  wrist moves 420.35 px in 1/12 s (limit 60)  (2 samples)
39.79-41.15 s  WARN CUFF_GAP  shot S13  mother.L#0  glove 5.23 px from the cuff (limit 4)  (2 samples)
41.22-41.22 s  WARN ARM_POP  shot S14  girl.L#0  wrist moves 469.55 px in 1/12 s (limit 60)  (2 samples)
41.22-42.23 s  WARN CUFF_GAP  shot S14  mother.L#0  glove 5.22 px from the cuff (limit 4)  (2 samples)
50.02-50.02 s  WARN ARM_POP  shot S18  girl.L#0  elbow moves 101.37 px in 1/12 s (limit 60)  (1 sample)
54.92-54.92 s  WARN ARM_POP  shot S20  girl.L#0  elbow moves 129.94 px in 1/12 s (limit 60)  (2 samples)
54.92-54.92 s  WARN ARM_POP  shot S20  girl.R#0  wrist moves 83.84 px in 1/12 s (limit 60)  (1 sample)
65.62-67.13 s  WARN ARM_POP  shot S24  devil.L#0  wrist moves 650.58 px in 1/12 s (limit 60)  (4 samples)
65.62-67.13 s  WARN ARM_POP  shot S24  devil.R#0  wrist moves 650.58 px in 1/12 s (limit 60)  (4 samples)
armcheck: 12 findings in 7 shots (244 arms judged in 87 samples, start/middle/end of each shot)
```

## headcheck (exit 0)

```
4.19-4.27 s  WARN NECK_POP  shot S02  mother#0  neck base moves 378.51 px in 1/12 s (limit 60)  (2 samples)
7.52-9.77 s  WARN HEAD_TILT  shot S04  devil#0  head 82 deg, neck -125.04 deg: 152.96 deg apart (limit 40)  (27 samples)
7.69-8.44 s  WARN NECK_POP  shot S04  devil#0  neck base moves 268.03 px in 1/12 s (limit 60)  (8 samples)
8.35-8.69 s  WARN NECK_POP  shot S04  girl#0  neck base moves 124.73 px in 1/12 s (limit 60)  (8 samples)
8.60-9.77 s  WARN HEAD_TILT  shot S04  girl#0  head 0 deg, neck -57.85 deg: 57.85 deg apart (limit 40)  (15 samples)
9.87-11.62 s  WARN HEAD_TILT  shot S05  devil#0  head -167.1 deg, neck -18.89 deg: 148.21 deg apart (limit 40)  (22 samples)
10.04-11.62 s  WARN NECK_POP  shot S05  devil#0  neck base moves 212.98 px in 1/12 s (limit 60)  (38 samples)
17.25-17.34 s  WARN NECK_POP  shot S07  mother#0  neck base moves 141.73 px in 1/12 s (limit 60)  (2 samples)
22.39-24.55 s  WARN HEAD_TILT  shot S08  mother#0  head 0 deg, neck 48.79 deg: 48.79 deg apart (limit 40)  (4 samples)
24.55-24.64 s  WARN NECK_POP  shot S08  mother#0  neck base moves 275.99 px in 1/12 s (limit 60)  (2 samples)
28.19-28.27 s  WARN NECK_POP  shot S09  mother#0  neck base moves 158.83 px in 1/12 s (limit 60)  (2 samples)
28.69-30.52 s  WARN HEAD_TILT  shot S09  mother#0  head 0 deg, neck 61.33 deg: 61.33 deg apart (limit 40)  (23 samples)
36.72-38.30 s  WARN HEAD_TILT  shot S12  devil#0  head 161.4 deg, neck 14.71 deg: 146.69 deg apart (limit 40)  (20 samples)
38.42-40.25 s  WARN HEAD_TILT  shot S13  devil#0  head 161.4 deg, neck 14.71 deg: 146.69 deg apart (limit 40)  (23 samples)
40.25-40.34 s  WARN NECK_POP  shot S13  mother#0  neck base moves 290.43 px in 1/12 s (limit 60)  (2 samples)
41.22-41.55 s  WARN HEAD_TILT  shot S14  devil#0  head 161.4 deg, neck 14.71 deg: 146.69 deg apart (limit 40)  (5 samples)
65.62-68.62 s  WARN HEAD_TILT  shot S24  devil#0  head 146 deg, neck 51.89 deg: 94.11 deg apart (limit 40)  (35 samples)
65.70-67.29 s  WARN NECK_POP  shot S24  devil#0  neck base moves 471.03 px in 1/12 s (limit 60)  (6 samples)
68.72-71.05 s  WARN HEAD_TILT  shot S25  devil#0  head -126.5 deg, neck 89.02 deg: 144.48 deg apart (limit 40)  (29 samples)
69.39-69.47 s  WARN HEAD_POP  shot S25  devil#0  head jumps 99.64 px in 1/12 s while the neck base moves 24.67 px (limit 45)  (2 samples)
69.47-69.55 s  WARN NECK_POP  shot S25  girl#0  neck base moves 245.31 px in 1/12 s (limit 60)  (2 samples)
69.47-69.55 s  WARN NECK_POP  shot S25  mother#0  neck base moves 396.8 px in 1/12 s (limit 60)  (2 samples)
69.47-69.64 s  WARN NECK_POP  shot S25  devil#0  neck base moves 245.3 px in 1/12 s (limit 60)  (4 samples)
71.12-73.12 s  WARN HEAD_TILT  shot S26  devil#0  head -129.8 deg, neck 92.32 deg: 137.88 deg apart (limit 40)  (25 samples)
73.22-74.97 s  WARN HEAD_TILT  shot S27  devil#0  head -124.8 deg, neck 98.58 deg: 136.62 deg apart (limit 40)  (22 samples)
73.89-73.97 s  WARN NECK_POP  shot S27  girl#0  neck base moves 288.16 px in 1/12 s (limit 60)  (2 samples)
73.89-73.97 s  WARN NECK_POP  shot S27  mother#0  neck base moves 266.65 px in 1/12 s (limit 60)  (2 samples)
73.89-73.97 s  WARN NECK_POP  shot S27  devil#0  neck base moves 526.98 px in 1/12 s (limit 60)  (2 samples)
75.02-76.35 s  WARN HEAD_TILT  shot S28  devil#0  head -124.8 deg, neck 98.58 deg: 136.62 deg apart (limit 40)  (17 samples)
75.94-76.02 s  WARN NECK_POP  shot S28  girl#0  neck base moves 107.72 px in 1/12 s (limit 60)  (2 samples)
75.94-76.02 s  WARN NECK_POP  shot S28  mother#0  neck base moves 67.51 px in 1/12 s (limit 60)  (2 samples)
75.94-76.10 s  WARN NECK_POP  shot S28  devil#0  neck base moves 481.86 px in 1/12 s (limit 60)  (4 samples)
76.35-76.60 s  WARN HEAD_POP  shot S28  devil#0  head jumps 73.23 px in 1/12 s while the neck base moves 1.59 px (limit 45)  (6 samples)
7.94-8.19 s  NOTE POSE_SWAP  shot S04  devil, girl  moves up to 956.56 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
65.62-67.37 s  NOTE POSE_SWAP  shot S24  devil  moves up to 650.58 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
headcheck: 33 findings in 14 shots (1658 heads judged in 989 samples at 12 fps)
```

## handcheck (exit 0)

```
0.02-2.45 s  WARN HAND_SIZE  shot S01  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
0.02-2.45 s  WARN HAND_SIZE  shot S01  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
4.46-6.40 s  WARN HAND_SIZE  shot S02  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
4.46-6.40 s  WARN HAND_SIZE  shot S02  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
6.47-7.45 s  WARN HAND_SIZE  shot S03  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
6.47-7.45 s  WARN HAND_SIZE  shot S03  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
7.52-7.52 s  WARN HAND_SIZE  shot S04  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
7.52-7.52 s  WARN HAND_SIZE  shot S04  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
10.73-10.73 s  WARN HAND_POP  shot S05  devil.R#0  fingertip moves 140.37 px in 1/12 s (limit 70)  (1 sample)
10.73-10.73 s  WARN HAND_POP  shot S05  devil.L#0  fingertip moves 139.1 px in 1/12 s (limit 70)  (1 sample)
13.13-14.60 s  WARN HAND_SIZE  shot S06  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
17.91-21.15 s  WARN HAND_SIZE  shot S07  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
28.13-28.13 s  WARN HAND_POP  shot S09  mother.L#0  fingertip moves 613.42 px in 1/12 s (limit 70)  (1 sample)
28.13-28.13 s  WARN HAND_POP  shot S09  mother.R#0  fingertip moves 489.23 px in 1/12 s (limit 70)  (1 sample)
41.22-41.22 s  WARN HAND_POP  shot S14  girl.L#0  fingertip moves 502.77 px in 1/12 s (limit 70)  (1 sample)
50.02-50.02 s  WARN HAND_SNAP  shot S18  girl.L#0  pose open -> hold while the fingertip moves 57.81 px in 1/12 s (a swap, not a grab)  (1 sample)
51.64-53.25 s  WARN HAND_SIZE  shot S18  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
54.92-54.92 s  WARN HAND_POP  shot S20  girl.L#0  fingertip moves 184.26 px in 1/12 s (limit 70)  (1 sample)
54.92-54.92 s  WARN HAND_POP  shot S20  girl.R#0  fingertip moves 131.59 px in 1/12 s (limit 70)  (1 sample)
55.64-55.64 s  WARN HAND_SIZE  shot S20  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
55.64-55.64 s  WARN HAND_SIZE  shot S20  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
65.55-65.55 s  WARN HAND_SIZE  shot S23  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
65.55-65.55 s  WARN HAND_SIZE  shot S23  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
65.62-65.62 s  WARN HAND_EDGE  shot S24  devil.R#0  0.42 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (1 sample)
65.62-67.13 s  WARN HAND_POP  shot S24  devil.L#0  fingertip moves 650.58 px in 1/12 s (limit 70)  (2 samples)
65.62-67.13 s  WARN HAND_POP  shot S24  devil.R#0  fingertip moves 650.58 px in 1/12 s (limit 70)  (2 samples)
68.72-71.05 s  WARN HAND_SIZE  shot S25  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
68.72-71.05 s  WARN HAND_SIZE  shot S25  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
71.12-73.15 s  WARN HAND_IN_FACE  shot S26  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples)
71.12-73.15 s  WARN HAND_IN_FACE  shot S26  girl.R#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples)
71.12-73.15 s  WARN HAND_SIZE  shot S26  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
71.12-73.15 s  WARN HAND_SIZE  shot S26  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
73.22-74.95 s  WARN HAND_IN_FACE  shot S27  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples)
73.22-74.95 s  WARN HAND_IN_FACE  shot S27  girl.R#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples)
73.22-74.95 s  WARN HAND_SIZE  shot S27  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
73.22-74.95 s  WARN HAND_SIZE  shot S27  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
75.02-75.02 s  WARN HAND_IN_FACE  shot S28  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (1 sample)
75.02-75.02 s  WARN HAND_IN_FACE  shot S28  girl.R#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (1 sample)
75.02-75.02 s  WARN HAND_SIZE  shot S28  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
75.02-77.35 s  WARN HAND_SIZE  shot S28  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
77.42-79.84 s  WARN HAND_SIZE  shot S29  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
handcheck: 41 findings in 18 shots (244 hands judged in 87 samples, start/middle/end of each shot)
```

## legcheck (exit 0)

```
0.02-2.45 s  WARN FOOT_UP  shot S01  girl.R#0  ankle angle 30.2 deg: the toes point up the shin (limit 55)  (3 samples)
4.46-6.40 s  WARN FOOT_UP  shot S02  girl.R#0  ankle angle 30.2 deg: the toes point up the shin (limit 55)  (2 samples)
6.47-7.45 s  WARN FOOT_UP  shot S03  girl.R#0  ankle angle 30.2 deg: the toes point up the shin (limit 55)  (3 samples)
7.52-9.80 s  WARN FOOT_UP  shot S04  girl.R#0  ankle angle 18.13 deg: the toes point up the shin (limit 55)  (3 samples)
8.66-9.80 s  WARN FOOT_BACK  shot S04  girl.R#0  the foot points backwards (-0.41 along the facing)  (2 samples)
8.66-9.80 s  WARN KNEE_BACK  shot S04  girl.R#0  knee 0.36 head heights behind the hip-ankle line (limit 0.1)  (2 samples)
10.73-11.52 s  WARN LEG_POP  shot S05  devil.R#0  ankle moves 209.74 px in 1/12 s (limit 60)  (3 samples)
10.73-11.52 s  WARN LEG_POP  shot S05  devil.L#0  ankle moves 209.74 px in 1/12 s (limit 60)  (3 samples)
28.13-28.13 s  WARN LEG_POP  shot S09  mother.L#0  ankle moves 872.92 px in 1/12 s (limit 60)  (2 samples)
28.13-28.13 s  WARN LEG_POP  shot S09  mother.R#0  ankle moves 838.82 px in 1/12 s (limit 60)  (2 samples)
65.62-67.13 s  WARN LEG_POP  shot S24  devil.L#0  ankle moves 650.58 px in 1/12 s (limit 60)  (3 samples)
65.62-65.62 s  WARN LEG_POP  shot S24  devil.R#0  knee moves 650.58 px in 1/12 s (limit 60)  (2 samples)
68.65-68.65 s  WARN FOOT_UP  shot S24  mother.L#0  ankle angle 14.85 deg: the toes point up the shin (limit 55)  (1 sample)
68.65-68.65 s  WARN FOOT_UP  shot S24  mother.R#0  ankle angle 13.01 deg: the toes point up the shin (limit 55)  (1 sample)
68.72-71.05 s  WARN FOOT_UP  shot S25  mother.L#0  ankle angle 14.84 deg: the toes point up the shin (limit 55)  (3 samples)
68.72-71.05 s  WARN FOOT_UP  shot S25  mother.R#0  ankle angle 13.01 deg: the toes point up the shin (limit 55)  (3 samples)
legcheck: 16 findings in 8 shots (240 legs judged in 87 samples)
```

## contactcheck (exit 0)

```
6.97-6.97 s  WARN FOOT_SLIDE  shot S03  girl.R#0  planted foot slides 3.98 px along bed in 1/12 s (limit 3)  (1 sample)
7.77-7.77 s  WARN FOOT_SLIDE  shot S04  girl.R#0  planted foot slides 3.94 px along bed in 1/12 s (limit 3)  (1 sample)
22.47-22.47 s  WARN PROP_POP  shot S08  jd-hammer  moves 184.07 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
22.47-22.47 s  WARN PROP_POP  shot S08  jd-horseshoe  moves 184.19 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
56.42-56.42 s  WARN GRIP_GAP  shot S21  jd-bucket~  grip 16.95 px from mother.R's hand (limit 8.08)  (1 sample)
59.52-60.27 s  WARN GRIP_GAP  shot S22  jd-bucket~  grip 205.84 px from mother.R's hand (limit 9.33)  (4 samples)
65.17-65.17 s  WARN PROP_POP  shot S23  jd-horseshoe  moves 83.59 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
65.17-65.17 s  WARN PROP_POP  shot S23  jd-horseshoe~  moves 83.59 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
65.42-65.42 s  WARN GRIP_GAP  shot S23  jd-horseshoe~  grip 51.61 px from girl.L's hand (limit 8)  (1 sample)
68.72-68.72 s  WARN GRIP_GAP  shot S25  jd-horseshoe~  grip 31.89 px from girl.R's hand (limit 8)  (1 sample)
69.47-69.47 s  WARN FOOT_SLIDE  shot S25  girl.L#0  planted foot slides 14.58 px along floorG in 1/12 s (limit 3)  (1 sample)
69.47-69.47 s  WARN FOOT_SLIDE  shot S25  girl.R#0  planted foot slides 51.94 px along floorG in 1/12 s (limit 3)  (1 sample)
69.47-69.47 s  WARN FOOT_SLIDE  shot S25  mother.L#0  planted foot slides 33.26 px along floorM in 1/12 s (limit 3)  (1 sample)
69.47-69.47 s  WARN FOOT_SLIDE  shot S25  mother.R#0  planted foot slides 53.91 px along floorM in 1/12 s (limit 3)  (1 sample)
contactcheck: 14 findings in 7 shots (179 props and 745 feet judged in 334 samples, every 0.25 s)
contactcheck: NOTE tools/svg2d/lib/folklore/cast/jersey-devil.mjs logs no prop, foot or surface: its contacts are NOT judged
```

## cutcheck (exit 0)

```
6.45 s  WARN CUT_GONE  cut S02 -> S03  bundle1  held by girl.R before the cut, gone after it while that hand is still in frame
6.45 s  WARN CUT_GONE  cut S02 -> S03  bundle1~  held by girl.L before the cut, gone after it while that hand is still in frame
6.45 s  WARN CUT_NEW  cut S02 -> S03  bundle3  appears in girl.R's hand after the cut; that hand was empty in frame before it
6.45 s  WARN CUT_NEW  cut S02 -> S03  bundle3~  appears in girl.L's hand after the cut; that hand was empty in frame before it
7.50 s  WARN CUT_GONE  cut S03 -> S04  bundle3  held by girl.R before the cut, gone after it while that hand is still in frame
7.50 s  WARN CUT_GONE  cut S03 -> S04  bundle3~  held by girl.L before the cut, gone after it while that hand is still in frame
30.55 s  WARN CUT_TILT  cut S09 -> S10  mother  head tilt 0 -> 61.39 deg across the cut (limit 30)
41.20 s  WARN CUT_TILT  cut S13 -> S14  girl  head tilt 85.38 -> 0 deg across the cut (limit 30)
43.30 s  WARN CUT_TILT  cut S14 -> S15  mother  head tilt 75 -> 0 deg across the cut (limit 30)
71.10 s  WARN CUT_GONE  cut S25 -> S26  jd-horseshoe~  held by girl.R before the cut, gone after it while that hand is still in frame
71.10 s  WARN CUT_NEW  cut S25 -> S26  shoe~  appears in girl.R's hand after the cut; that hand was empty in frame before it
71.10 s  WARN CUT_POSE  cut S25 -> S26  devil.L  hand tuck -> spread across the cut
71.10 s  WARN CUT_POSE  cut S25 -> S26  devil.R  hand tuck -> spread across the cut
cutcheck: 13 findings at 6 of 28 cuts (0 time jumps skipped)
```

## motioncheck (exit 0)

```
0.03-0.17 s  WARN SNAP  shot S01  diff 6.73 = 12.5 x 0.54 (median before)
2.53-2.67 s  WARN SNAP  shot S02  diff 7.98 = 21.0 x 0.38 (median before)
4.23-4.27 s  WARN SNAP  shot S02  diff 33.94 = 167.2 x 0.20 (median before)
5.63-5.83 s  WARN SNAP  shot S02  diff 5.48 = 11.7 x 0.47 (median before)
6.73-6.77 s  WARN SNAP  shot S03  diff 0.94 = 4.3 x 0.22 (median before)
7.67-7.70 s  WARN SNAP  shot S04  diff 5.09 = 4.2 x 1.22 (median before)
8.17-8.20 s  WARN SNAP  shot S04  diff 48.73 = 4.2 x 11.63 (median before)
11.03-11.17 s  WARN SNAP  shot S05  diff 12.38 = 7.2 x 1.72 (median before)
14.97-15.10 s  WARN SNAP  shot S07  diff 2.30 = 5.7 x 0.41 (median before)
17.27-17.30 s  WARN SNAP  shot S07  diff 32.67 = 131.5 x 0.25 (median before)
22.43-22.47 s  WARN SNAP  shot S08  diff 32.17 = 20.2 x 1.59 (median before)
23.23-23.50 s  WARN SNAP  shot S08  diff 32.08 = 254.8 x 0.13 (median before)
24.57-24.60 s  WARN SNAP  shot S08  diff 30.80 = 19.1 x 1.61 (median before)
24.90-24.93 s  WARN CUT_POP  shot cut@25.13  6 frames before the cut at 25.13 s: diff 3.04 = 2.5 x
25.03-25.07 s  WARN SNAP  shot S08  diff 4.94 = 4.9 x 1.01 (median before)
25.03-25.07 s  WARN CUT_POP  shot cut@25.13  2 frames before the cut at 25.13 s: diff 4.94 = 4.0 x
25.10-25.13 s  WARN SNAP  shot S08  diff 9.36 = 8.3 x 1.13 (median before)
28.17-28.40 s  WARN SNAP  shot S09  diff 44.82 = 97.7 x 0.46 (median before)
30.60-33.90 s  WARN DEAD_HOLD  shot S10  3.3 s with every diff < 0.4 (max 0.37)
35.10-35.20 s  WARN SNAP  shot S11  diff 11.18 = 38.8 x 0.29 (median before)
35.27-35.33 s  WARN SNAP  shot S11  diff 8.10 = 22.1 x 0.37 (median before)
35.30-35.33 s  WARN CUT_POP  shot cut@35.3  1 frame after the cut at 35.3 s: diff 3.61 = 15.2 x
35.53-35.57 s  WARN SNAP  shot S11  diff 3.46 = 6.2 x 0.56 (median before)
35.53-35.57 s  WARN CUT_POP  shot cut@35.3  8 frames after the cut at 35.3 s: diff 3.46 = 14.5 x
35.70-35.77 s  WARN SNAP  shot S11  diff 25.42 = 63.1 x 0.40 (median before)
35.70-35.73 s  WARN CUT_POP  shot cut@35.77  1 frame before the cut at 35.77 s: diff 3.44 = 6.7 x
36.73-36.83 s  WARN SNAP  shot S12  diff 7.44 = 37.3 x 0.20 (median before)
37.60-37.73 s  WARN SNAP  shot S12  diff 7.32 = 26.7 x 0.27 (median before)
40.27-40.30 s  WARN SNAP  shot S13  diff 22.54 = 92.3 x 0.24 (median before)
40.57-40.60 s  WARN SNAP  shot S13  diff 0.62 = 5.7 x 0.11 (median before)
41.23-41.30 s  WARN SNAP  shot S14  diff 1.74 = 41.9 x 0.04 (median before)
41.60-41.83 s  WARN SNAP  shot S14  diff 1.10 = 8.4 x 0.13 (median before)
50.37-50.43 s  WARN SNAP  shot S18  diff 1.46 = 4.8 x 0.30 (median before)
51.60-53.20 s  WARN DEAD_HOLD  shot S18  1.6 s with every diff < 0.4 (max 0.20)
53.30-53.33 s  WARN CUT_POP  shot cut@53.3  1 frame after the cut at 53.3 s: diff 2.33 = 11.7 x
53.47-53.50 s  WARN SNAP  shot S19  diff 1.18 = 17.8 x 0.07 (median before)
53.47-53.50 s  WARN CUT_POP  shot cut@53.3  6 frames after the cut at 53.3 s: diff 1.18 = 5.9 x
53.80-53.83 s  WARN SNAP  shot S19  diff 1.05 = 15.8 x 0.07 (median before)
53.97-54.00 s  WARN SNAP  shot S19  diff 0.51 = 6.7 x 0.08 (median before)
55.67-55.73 s  WARN SNAP  shot S20  diff 2.72 = 6.1 x 0.44 (median before)
56.87-56.90 s  WARN SNAP  shot S21  diff 2.50 = 6.2 x 0.40 (median before)
56.97-57.03 s  WARN SNAP  shot S21  diff 2.67 = 6.1 x 0.44 (median before)
57.17-57.20 s  WARN CUT_POP  shot cut@57.4  6 frames before the cut at 57.4 s: diff 2.20 = 4.2 x
57.23-57.27 s  WARN CUT_POP  shot cut@57.4  4 frames before the cut at 57.4 s: diff 2.00 = 3.8 x
57.37-57.40 s  WARN SNAP  shot S21  diff 26.56 = 42.4 x 0.63 (median before)
59.30-59.33 s  WARN SNAP  shot S22  diff 6.03 = 6.5 x 0.93 (median before)
60.43-60.47 s  WARN SNAP  shot S22  diff 24.12 = 24.0 x 1.01 (median before)
61.63-61.90 s  WARN SNAP  shot S22  diff 27.21 = 117566.6 x 0.00 (median before)
64.57-64.60 s  WARN SNAP  shot S23  diff 16.91 = 51.0 x 0.33 (median before)
65.17-65.27 s  WARN SNAP  shot S23  diff 0.68 = 445.8 x 0.00 (median before)
65.30-65.40 s  WARN SNAP  shot S23  diff 0.91 = 5.8 x 0.16 (median before)
65.63-65.73 s  WARN SNAP  shot S24  diff 7.61 = 7.9 x 0.97 (median before)
67.33-67.37 s  WARN SNAP  shot S24  diff 16.47 = 14.7 x 1.12 (median before)
69.47-69.73 s  WARN SNAP  shot S25  diff 39.54 = 134.0 x 0.30 (median before)
71.43-71.47 s  WARN SNAP  shot S26  diff 1.07 = 4.8 x 0.22 (median before)
73.87-73.90 s  WARN SNAP  shot S27  diff 44.49 = 2576.7 x 0.02 (median before)
74.13-74.17 s  WARN SNAP  shot S27  diff 0.56 = 6.4 x 0.09 (median before)
75.93-75.97 s  WARN SNAP  shot S28  diff 23.88 = 55.0 x 0.43 (median before)
81.57-81.60 s  WARN SNAP  shot S29  diff 115.05 = 124.7 x 0.92 (median before)
motioncheck: 59 findings (48 SNAP, 2 DEAD_HOLD, 9 CUT_POP) over 82.3 s, 29 shots, 6.4 s
```

## soundcheck (exit 0)

```
sound ok, peak -1.6 dBFS
```

## openingcheck (exit 1)

```
shot  1   0.00- 2.31 s (posted)  ok
shot  2   2.31- 3.98 s (posted)  ok
shot  3   3.98- 6.02 s (posted)  SAME as shot 1 (r=0.84)
shot  4   6.02- 6.94 s (posted)  ok
shot  5   6.94- 7.31 s (posted)  ok
shot  6   7.59- 9.17 s (posted)  ok
shot  7   9.17-10.83 s (posted)  ok
openingcheck: FAIL (1 flagged shot(s) in the first 10 s at 1.08x)
```
