# Pre-Sol check: out/legend-jersey-devil/draft/draft-1x.mp4

189 findings (scalecheck 0, framecheck 2, armcheck 11, headcheck 30, handcheck 44, legcheck 16, contactcheck 11, cutcheck 11, motioncheck 61, soundcheck 0, openingcheck 3). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## LOOK FIRST: the 10 biggest pose jumps inside shots

Burst sheets: /home/user/viral-engine/storyboards/series/legend/jersey-devil/look-first/item-FIX<n>.jpg. Each is a real in-between to add, a planned cut (mark the motioncheck line "intended"), or fine.

1. 17.27-17.30 s  shot S07  diff 32.67 + HEAD NECK_POP
2. 22.43-22.47 s  shot S08  diff 32.39
3. 23.23-23.50 s  shot S08  diff 31.97
4. 24.57-24.60 s  shot S08  diff 31.33 + HEAD NECK_POP
5. 4.23-4.27 s  shot S02  diff 30.07
6. 61.63-61.90 s  shot S22  diff 27.22
7. 57.37-57.40 s  shot S21  diff 26.57
8. 75.90-76.17 s  shot S28  diff 26.45 + HEAD NECK_POP
9. 35.70-35.77 s  shot S11  diff 25.42
10. 60.43-60.47 s  shot S22  diff 24.09

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 2 file(s)
```

## framecheck (exit 1)

```
0.70-2.40   FAIL CAPTION_FACE  caption L01 over f0's face (up to 90 px in)  [shot S01]
  5.90-6.40   FAIL CAPTION_FACE  caption L02 over f0's face (up to 36 px in)  [shot S02]
framecheck storyboards/series/legend/jersey-devil/board.mjs: 823 samples, 2 FAIL, 0 WARN -> FAIL
```

## armcheck (exit 0)

```
9.87-11.52 s  WARN ARM_POP  shot S05  devil.R#0  wrist moves 209.74 px in 1/12 s (limit 60)  (6 samples)
10.73-11.52 s  WARN ARM_POP  shot S05  devil.L#0  wrist moves 209.74 px in 1/12 s (limit 60)  (4 samples)
28.13-28.13 s  WARN ARM_POP  shot S09  mother.L#0  wrist moves 524.19 px in 1/12 s (limit 60)  (2 samples)
28.13-28.13 s  WARN ARM_POP  shot S09  mother.R#0  wrist moves 420.35 px in 1/12 s (limit 60)  (2 samples)
39.79-41.15 s  WARN CUFF_GAP  shot S13  mother.L#0  glove 5.23 px from the cuff (limit 4)  (2 samples)
41.22-41.22 s  WARN ARM_POP  shot S14  girl.L#0  wrist moves 168.74 px in 1/12 s (limit 60)  (2 samples)
41.22-42.23 s  WARN CUFF_GAP  shot S14  mother.L#0  glove 4.87 px from the cuff (limit 4)  (2 samples)
54.92-54.92 s  WARN ARM_POP  shot S20  girl.L#0  elbow moves 129.94 px in 1/12 s (limit 60)  (2 samples)
54.92-54.92 s  WARN ARM_POP  shot S20  girl.R#0  wrist moves 83.84 px in 1/12 s (limit 60)  (1 sample)
65.62-67.13 s  WARN ARM_POP  shot S24  devil.L#0  wrist moves 650.58 px in 1/12 s (limit 60)  (4 samples)
65.62-67.13 s  WARN ARM_POP  shot S24  devil.R#0  wrist moves 650.58 px in 1/12 s (limit 60)  (4 samples)
armcheck: 11 findings in 6 shots (244 arms judged in 87 samples, start/middle/end of each shot)
```

## headcheck (exit 0)

```
7.52-9.77 s  WARN HEAD_TILT  shot S04  devil#0  head 82 deg, neck -125.04 deg: 152.96 deg apart (limit 40)  (27 samples)
7.69-8.44 s  WARN NECK_POP  shot S04  devil#0  neck base moves 377.99 px in 1/12 s (limit 60)  (12 samples)
8.10-8.69 s  WARN NECK_POP  shot S04  girl#0  neck base moves 205.97 px in 1/12 s (limit 60)  (10 samples)
8.60-9.77 s  WARN HEAD_TILT  shot S04  girl#0  head 0 deg, neck -57.85 deg: 57.85 deg apart (limit 40)  (15 samples)
9.87-11.62 s  WARN HEAD_TILT  shot S05  devil#0  head -167.1 deg, neck -18.89 deg: 148.21 deg apart (limit 40)  (22 samples)
10.04-11.62 s  WARN NECK_POP  shot S05  devil#0  neck base moves 212.98 px in 1/12 s (limit 60)  (38 samples)
17.25-17.34 s  WARN NECK_POP  shot S07  mother#0  neck base moves 141.73 px in 1/12 s (limit 60)  (2 samples)
24.55-24.64 s  WARN NECK_POP  shot S08  mother#0  neck base moves 275.99 px in 1/12 s (limit 60)  (2 samples)
28.19-28.27 s  WARN NECK_POP  shot S09  mother#0  neck base moves 158.83 px in 1/12 s (limit 60)  (2 samples)
36.72-38.30 s  WARN HEAD_TILT  shot S12  devil#0  head 161.4 deg, neck 14.71 deg: 146.69 deg apart (limit 40)  (20 samples)
38.42-40.25 s  WARN HEAD_TILT  shot S13  devil#0  head 161.4 deg, neck 14.71 deg: 146.69 deg apart (limit 40)  (23 samples)
40.25-40.34 s  WARN NECK_POP  shot S13  mother#0  neck base moves 290.43 px in 1/12 s (limit 60)  (2 samples)
41.22-41.55 s  WARN HEAD_TILT  shot S14  devil#0  head 161.4 deg, neck 14.71 deg: 146.69 deg apart (limit 40)  (5 samples)
65.62-68.62 s  WARN HEAD_TILT  shot S24  devil#0  head 146 deg, neck 51.89 deg: 94.11 deg apart (limit 40)  (35 samples)
65.70-67.29 s  WARN NECK_POP  shot S24  devil#0  neck base moves 471.03 px in 1/12 s (limit 60)  (6 samples)
68.72-71.05 s  WARN HEAD_TILT  shot S25  devil#0  head -126.5 deg, neck 90.24 deg: 143.26 deg apart (limit 40)  (29 samples)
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
75.94-76.02 s  WARN NECK_POP  shot S28  girl#0  neck base moves 157.3 px in 1/12 s (limit 60)  (2 samples)
75.94-76.02 s  WARN NECK_POP  shot S28  mother#0  neck base moves 67.51 px in 1/12 s (limit 60)  (2 samples)
75.94-76.10 s  WARN NECK_POP  shot S28  devil#0  neck base moves 481.86 px in 1/12 s (limit 60)  (4 samples)
76.35-76.60 s  WARN HEAD_POP  shot S28  devil#0  head jumps 73.23 px in 1/12 s while the neck base moves 1.59 px (limit 45)  (6 samples)
4.19-4.27 s  NOTE POSE_SWAP  shot S02  mother  moves up to 662.84 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
8.10-8.19 s  NOTE POSE_SWAP  shot S04  devil  moves up to 666.62 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
65.62-67.37 s  NOTE POSE_SWAP  shot S24  devil  moves up to 650.58 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop
headcheck: 30 findings in 13 shots (1658 heads judged in 989 samples at 12 fps)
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
41.22-43.25 s  WARN HAND_IN_FACE  shot S14  girl.R#0  grip inside mother's head (touch: { id: "mother" } when it is meant)  (3 samples)
41.22-41.22 s  WARN HAND_POP  shot S14  girl.L#0  fingertip moves 251.92 px in 1/12 s (limit 70)  (1 sample)
51.64-53.25 s  WARN HAND_SIZE  shot S18  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
54.92-54.92 s  WARN HAND_POP  shot S20  girl.L#0  fingertip moves 184.26 px in 1/12 s (limit 70)  (1 sample)
54.92-54.92 s  WARN HAND_POP  shot S20  girl.R#0  fingertip moves 131.58 px in 1/12 s (limit 70)  (1 sample)
55.64-55.64 s  WARN HAND_SIZE  shot S20  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
55.64-55.64 s  WARN HAND_SIZE  shot S20  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
65.55-65.55 s  WARN HAND_SIZE  shot S23  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
65.55-65.55 s  WARN HAND_SIZE  shot S23  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
65.62-65.62 s  WARN HAND_EDGE  shot S24  devil.R#0  0.42 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (1 sample)
65.62-67.13 s  WARN HAND_POP  shot S24  devil.L#0  fingertip moves 650.58 px in 1/12 s (limit 70)  (2 samples)
65.62-67.13 s  WARN HAND_POP  shot S24  devil.R#0  fingertip moves 650.58 px in 1/12 s (limit 70)  (2 samples)
68.72-71.05 s  WARN HAND_SIZE  shot S25  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
68.72-71.05 s  WARN HAND_SIZE  shot S25  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
69.88-71.05 s  WARN HAND_IN_FACE  shot S25  devil.L#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (2 samples)
69.88-71.05 s  WARN HAND_IN_FACE  shot S25  devil.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (2 samples)
71.12-73.15 s  WARN HAND_IN_FACE  shot S26  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples)
71.12-73.15 s  WARN HAND_IN_FACE  shot S26  girl.R#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples)
71.12-73.15 s  WARN HAND_SIZE  shot S26  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
71.12-73.15 s  WARN HAND_SIZE  shot S26  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
73.22-74.95 s  WARN HAND_IN_FACE  shot S27  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples)
73.22-74.95 s  WARN HAND_IN_FACE  shot S27  girl.R#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples)
73.22-74.95 s  WARN HAND_SIZE  shot S27  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
73.22-74.95 s  WARN HAND_SIZE  shot S27  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
75.02-75.02 s  WARN HAND_IN_FACE  shot S28  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (1 sample)
75.02-77.35 s  WARN HAND_IN_FACE  shot S28  girl.R#0  fingertip inside mother's head (touch: { id: "mother" } when it is meant)  (3 samples)
75.02-75.02 s  WARN HAND_SIZE  shot S28  girl.L#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (1 sample)
75.02-77.35 s  WARN HAND_SIZE  shot S28  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (3 samples)
77.42-79.84 s  WARN HAND_IN_FACE  shot S29  girl.R#0  fingertip inside mother's head (touch: { id: "mother" } when it is meant)  (2 samples)
77.42-79.84 s  WARN HAND_SIZE  shot S29  girl.R#0  hand 0.44 head heights (limit 0.45-1.2; big: true when it is the design)  (2 samples)
handcheck: 44 findings in 18 shots (244 hands judged in 87 samples, start/middle/end of each shot)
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
contactcheck: 11 findings in 5 shots (179 props and 745 feet judged in 334 samples, every 0.25 s)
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
30.55 s  WARN CUT_TILT  cut S09 -> S10  mother  head tilt 0 -> 61.34 deg across the cut (limit 30)
41.20 s  WARN CUT_TILT  cut S13 -> S14  girl  head tilt 85.38 -> 0 deg across the cut (limit 30)
43.30 s  WARN CUT_TILT  cut S14 -> S15  mother  head tilt 75 -> 0 deg across the cut (limit 30)
71.10 s  WARN CUT_GONE  cut S25 -> S26  jd-horseshoe~  held by girl.R before the cut, gone after it while that hand is still in frame
71.10 s  WARN CUT_NEW  cut S25 -> S26  shoe~  appears in girl.R's hand after the cut; that hand was empty in frame before it
cutcheck: 11 findings at 6 of 28 cuts (0 time jumps skipped)
```

## motioncheck (exit 0)

```
0.03-0.17 s  WARN SNAP  shot S01  diff 6.09 = 18.1 x 0.34 (median before)
2.53-2.67 s  WARN SNAP  shot S02  diff 7.96 = 37.9 x 0.21 (median before)
2.67-4.23 s  WARN DEAD_HOLD  shot S02  1.6 s with every diff < 0.4 (max 0.35)
4.23-4.27 s  WARN SNAP  shot S02  diff 30.07 = 159.5 x 0.19 (median before)
4.27-6.37 s  WARN DEAD_HOLD  shot S02  2.1 s with every diff < 0.4 (max 0.31)
6.73-6.77 s  WARN SNAP  shot S03  diff 0.94 = 4.3 x 0.22 (median before)
7.67-7.73 s  WARN CUT_POP  shot cut@7.77  1 frame before the cut at 7.77 s: diff 7.07 = 6.3 x
8.17-8.20 s  WARN SNAP  shot S04  diff 44.92 = 4.2 x 10.62 (median before)
11.03-11.17 s  WARN SNAP  shot S05  diff 12.38 = 7.2 x 1.72 (median before)
14.97-15.10 s  WARN SNAP  shot S07  diff 2.30 = 5.7 x 0.40 (median before)
17.27-17.30 s  WARN SNAP  shot S07  diff 32.67 = 130.5 x 0.25 (median before)
22.43-22.47 s  WARN SNAP  shot S08  diff 32.39 = 22.3 x 1.45 (median before)
23.23-23.50 s  WARN SNAP  shot S08  diff 31.97 = 253.2 x 0.13 (median before)
24.57-24.60 s  WARN SNAP  shot S08  diff 31.33 = 21.6 x 1.45 (median before)
24.90-24.93 s  WARN CUT_POP  shot cut@25.13  6 frames before the cut at 25.13 s: diff 3.04 = 2.7 x
25.03-25.07 s  WARN SNAP  shot S08  diff 4.88 = 4.8 x 1.03 (median before)
25.03-25.07 s  WARN CUT_POP  shot cut@25.13  2 frames before the cut at 25.13 s: diff 4.88 = 4.4 x
25.10-25.13 s  WARN SNAP  shot S08  diff 9.24 = 8.4 x 1.09 (median before)
28.17-28.37 s  WARN SNAP  shot S09  diff 44.81 = 98.3 x 0.46 (median before)
30.60-33.90 s  WARN DEAD_HOLD  shot S10  3.3 s with every diff < 0.4 (max 0.38)
35.10-35.20 s  WARN SNAP  shot S11  diff 11.18 = 38.8 x 0.29 (median before)
35.27-35.33 s  WARN SNAP  shot S11  diff 8.10 = 22.1 x 0.37 (median before)
35.30-35.33 s  WARN CUT_POP  shot cut@35.3  1 frame after the cut at 35.3 s: diff 3.61 = 15.2 x
35.53-35.57 s  WARN SNAP  shot S11  diff 3.46 = 6.2 x 0.56 (median before)
35.53-35.57 s  WARN CUT_POP  shot cut@35.3  8 frames after the cut at 35.3 s: diff 3.46 = 14.5 x
35.70-35.77 s  WARN SNAP  shot S11  diff 25.42 = 63.1 x 0.40 (median before)
35.70-35.73 s  WARN CUT_POP  shot cut@35.77  1 frame before the cut at 35.77 s: diff 3.44 = 6.7 x
36.73-36.83 s  WARN SNAP  shot S12  diff 7.44 = 37.6 x 0.20 (median before)
37.60-37.73 s  WARN SNAP  shot S12  diff 7.32 = 25.8 x 0.28 (median before)
40.27-40.30 s  WARN SNAP  shot S13  diff 22.53 = 92.5 x 0.24 (median before)
40.57-40.60 s  WARN SNAP  shot S13  diff 1.11 = 10.0 x 0.11 (median before)
41.23-41.40 s  WARN SNAP  shot S14  diff 3.22 = 22.0 x 0.15 (median before)
50.47-50.53 s  WARN SNAP  shot S18  diff 1.33 = 4.1 x 0.32 (median before)
51.60-53.20 s  WARN DEAD_HOLD  shot S18  1.6 s with every diff < 0.4 (max 0.21)
53.30-53.33 s  WARN CUT_POP  shot cut@53.3  1 frame after the cut at 53.3 s: diff 2.33 = 11.7 x
53.47-53.50 s  WARN SNAP  shot S19  diff 1.17 = 22.1 x 0.05 (median before)
53.47-53.50 s  WARN CUT_POP  shot cut@53.3  6 frames after the cut at 53.3 s: diff 1.17 = 5.9 x
53.80-53.83 s  WARN SNAP  shot S19  diff 1.04 = 15.5 x 0.07 (median before)
55.67-55.73 s  WARN SNAP  shot S20  diff 2.72 = 6.1 x 0.44 (median before)
56.87-56.90 s  WARN SNAP  shot S21  diff 2.50 = 6.2 x 0.40 (median before)
56.97-57.03 s  WARN SNAP  shot S21  diff 2.68 = 6.2 x 0.43 (median before)
57.17-57.20 s  WARN CUT_POP  shot cut@57.4  6 frames before the cut at 57.4 s: diff 2.19 = 4.2 x
57.23-57.27 s  WARN CUT_POP  shot cut@57.4  4 frames before the cut at 57.4 s: diff 2.00 = 3.8 x
57.37-57.40 s  WARN SNAP  shot S21  diff 26.57 = 42.6 x 0.62 (median before)
59.30-59.33 s  WARN SNAP  shot S22  diff 6.03 = 6.5 x 0.93 (median before)
60.43-60.47 s  WARN SNAP  shot S22  diff 24.09 = 24.0 x 1.01 (median before)
61.63-61.90 s  WARN SNAP  shot S22  diff 27.22 = 195996.0 x 0.00 (median before)
64.57-64.60 s  WARN SNAP  shot S23  diff 16.91 = 51.0 x 0.33 (median before)
65.17-65.27 s  WARN SNAP  shot S23  diff 0.68 = 445.8 x 0.00 (median before)
65.30-65.40 s  WARN SNAP  shot S23  diff 0.91 = 5.8 x 0.16 (median before)
65.63-65.80 s  WARN SNAP  shot S24  diff 8.59 = 10.2 x 0.84 (median before)
65.73-65.77 s  WARN CUT_POP  shot cut@65.73  1 frame after the cut at 65.73 s: diff 7.51 = 2.7 x
67.33-67.37 s  WARN SNAP  shot S24  diff 16.76 = 15.9 x 1.06 (median before)
69.47-69.73 s  WARN SNAP  shot S25  diff 39.55 = 134.7 x 0.29 (median before)
73.87-73.90 s  WARN SNAP  shot S27  diff 44.49 = 2420.8 x 0.02 (median before)
74.13-74.17 s  WARN SNAP  shot S27  diff 0.56 = 6.5 x 0.09 (median before)
75.90-76.17 s  WARN SNAP  shot S28  diff 26.45 = 62.6 x 0.42 (median before)
75.90-75.93 s  WARN CUT_POP  shot cut@75.97  1 frame before the cut at 75.97 s: diff 1.84 = 3.3 x
77.77-77.80 s  WARN SNAP  shot S29  diff 2.47 = 5.5 x 0.45 (median before)
79.73-79.77 s  WARN SNAP  shot S29  diff 2.80 = 5.1 x 0.55 (median before)
81.57-81.60 s  WARN SNAP  shot S29  diff 97.46 = 239.8 x 0.41 (median before)
motioncheck: 61 findings (45 SNAP, 4 DEAD_HOLD, 12 CUT_POP) over 82.3 s, 29 shots, 7.4 s
```

## soundcheck (exit 0)

```
sound ok, peak -0.5 dBFS
```

## openingcheck (exit 1)

```
shot  1   0.00- 2.31 s (posted)  ok
shot  2   2.31- 3.98 s (posted)  ok
shot  3   3.98- 6.02 s (posted)  SAME as shot 1 (r=0.84)
shot  4   6.02- 6.94 s (posted)  ok
shot  5   6.94- 7.31 s (posted)  SAME as shot 4 (r=0.79)
shot  6   7.41- 7.59 s (posted)  SAME as shot 4 (r=0.81)
shot  7   7.59- 9.17 s (posted)  ok
shot  8   9.17-10.83 s (posted)  ok
openingcheck: FAIL (3 flagged shot(s) in the first 10 s at 1.08x)
```
