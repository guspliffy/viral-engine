# Pre-Sol check: out/legend-painted-skin/draft/draft-1x.mp4

176 findings (scalecheck 0, framecheck 1, armcheck 29, headcheck 9, handcheck 19, legcheck 13, contactcheck 23, cutcheck 35, motioncheck 47, soundcheck 0, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## LOOK FIRST: the 10 biggest pose jumps inside shots

Burst sheets: /home/user/viral-engine/storyboards/series/legend/painted-skin/look-first/item-FIX<n>.jpg. Each is a real in-between to add, a planned cut (mark the motioncheck line "intended"), or fine.

1. 42.43-42.60 s  shot S19  diff 22.8
2. 42.87-42.90 s  shot S19  diff 15.86
3. 40.83-41.00 s  shot S18  diff 10.45
4. 66.33-66.60 s  shot S31  diff 9.25 + HEAD NECK_POP
5. 4.57-4.63 s  shot S03  diff 8.48
6. 60.17-60.23 s  shot S28  diff 8.28
7. 62.57-62.60 s  shot S29  diff 8.23
8. 88.80-89.07 s  shot S40  diff 8.11
9. 56.60-56.77 s  shot S26  diff 7.49
10. 4.37-4.53 s  shot S03  diff 6.46

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 2 file(s)
```

## framecheck (exit 1)

```
83.30-84.70  FAIL FACE_EDGE     f0 face up to 71% outside the frame  [shot S38]
framecheck storyboards/series/legend/painted-skin/board.mjs: 1030 samples, 1 FAIL, 0 WARN -> FAIL
```

## armcheck (exit 0)

```
4.07-4.07 s  WARN ARM_RATIO  shot S03  demon.L#0  upper/forearm 0.32 (limit 0.75-1.33)  (1 sample)
4.07-4.07 s  WARN ARM_RATIO  shot S03  demon.R#0  upper/forearm 0.32 (limit 0.75-1.33)  (1 sample)
11.97-16.25 s  WARN CROSS  shot S07  wang.L#0  0.54 head widths over the midline (0.37 the joint, sleeve edge included; limit 0.35)  (2 samples)
11.97-14.11 s  WARN CROSS  shot S07  wang.R#0  0.56 head widths over the midline (0.39 the joint, sleeve edge included; limit 0.35)  (2 samples)
16.32-16.32 s  WARN ARM_POP  shot S08  wang.R#0  wrist moves 73.08 px in 1/12 s (limit 60)  (2 samples)
22.82-22.82 s  WARN ARM_POP  shot S09  taoist.R#0  wrist moves 185.72 px in 1/12 s (limit 60)  (2 samples)
29.00-29.00 s  WARN CROSS  shot S11  wang.L#0  0.51 head widths over the midline (0.34 the joint, sleeve edge included; limit 0.35)  (1 sample)
29.00-29.00 s  WARN CROSS  shot S11  wang.R#0  0.42 head widths over the midline (0.25 the joint, sleeve edge included; limit 0.35)  (1 sample)
39.32-39.32 s  WARN ARM_POP  shot S17  demon.L#0  wrist moves 106.23 px in 1/12 s (limit 60)  (2 samples)
39.32-39.32 s  WARN ARM_POP  shot S17  demon.R#0  wrist moves 120.78 px in 1/12 s (limit 60)  (2 samples)
46.32-46.32 s  WARN ARM_POP  shot S21  chen.L#0  wrist moves 107.15 px in 1/12 s (limit 60)  (2 samples)
51.62-51.62 s  WARN ARM_POP  shot S23  taoist.R#0  elbow moves 106.94 px in 1/12 s (limit 60)  (2 samples)
51.77-53.70 s  WARN CROSS  shot S24  chen.L#0  0.59 head widths over the midline (0.45 the joint, sleeve edge included; limit 0.35)  (3 samples)
51.77-53.70 s  WARN CROSS  shot S24  chen.R#0  0.43 head widths over the midline (0.3 the joint, sleeve edge included; limit 0.35)  (3 samples)
52.73-52.73 s  WARN ARM_POP  shot S24  taoist.L#0  elbow moves 66.86 px in 1/12 s (limit 60)  (1 sample)
60.89-60.89 s  WARN ARM_POP  shot S28  demon.R#0  elbow moves 62.48 px in 1/12 s (limit 60)  (1 sample)
62.12-62.12 s  WARN ARM_POP  shot S29  taoist.R#0  wrist moves 88.17 px in 1/12 s (limit 60)  (2 samples)
71.38-73.70 s  WARN CROSS  shot S33  chen.L#0  0.54 head widths over the midline (0.41 the joint, sleeve edge included; limit 0.35)  (2 samples)
71.38-73.70 s  WARN CROSS  shot S33  chen.R#0  0.53 head widths over the midline (0.4 the joint, sleeve edge included; limit 0.35)  (2 samples)
75.01-75.01 s  WARN ARM_POP  shot S34  crowd1.L#0  wrist moves 64.76 px in 1/12 s (limit 60)  (1 sample)
78.87-78.87 s  WARN ARM_POP  shot S35  madman.L#0  wrist moves 84.49 px in 1/12 s (limit 60)  (2 samples)
79.02-80.09 s  WARN ARM_POP  shot S36  madman.R#0  elbow moves 180.85 px in 1/12 s (limit 60)  (4 samples)
88.98-88.98 s  WARN ARM_POP  shot S40  chen.L#0  elbow moves 1130.55 px in 1/12 s (limit 60)  (2 samples)
88.98-88.98 s  WARN ARM_POP  shot S40  chen.R#0  elbow moves 1019.38 px in 1/12 s (limit 60)  (2 samples)
88.98-88.98 s  WARN CROSS  shot S40  chen.L#0  0.78 head widths over the midline (0.65 the joint, sleeve edge included; limit 0.35)  (1 sample)
90.35-90.35 s  WARN CROSS  shot S40  chen.R#0  0.73 head widths over the midline (0.6 the joint, sleeve edge included; limit 0.35)  (1 sample)
94.59-95.85 s  WARN CROSS  shot S42  chenMirror.R#0  0.9 head widths over the midline (0.76 the joint, sleeve edge included; limit 0.35)  (2 samples)
97.11-98.30 s  WARN CROSS  shot S43  chenMirror.R#0  0.9 head widths over the midline (0.76 the joint, sleeve edge included; limit 0.35)  (2 samples)
98.37-98.37 s  WARN ARM_POP  shot S44  chen.R#0  elbow moves 183.2 px in 1/12 s (limit 60)  (2 samples)
armcheck: 29 findings in 19 shots (378 arms judged in 132 samples, start/middle/end of each shot)
armcheck: NOTE tools/svg2d/lib/legend-pskin-creature.mjs calls neither attachedArm nor logArm: its own arms are NOT judged
```

## headcheck (exit 0)

```
16.40-16.57 s  WARN NECK_POP  shot S08  wang#0  neck base moves 63.96 px in 1/12 s (limit 60)  (4 samples)
59.50-59.67 s  WARN HEAD_TILT  shot S27  taoist#0  head 0 deg, neck 53.54 deg: 53.54 deg apart (limit 40)  (3 samples)
59.72-62.05 s  WARN HEAD_TILT  shot S28  demon#0  head 0 deg, neck -113.25 deg: 113.25 deg apart (limit 40)  (24 samples)
60.14-60.47 s  WARN HEAD_TILT  shot S28  taoist#0  head 0 deg, neck 53.13 deg: 53.13 deg apart (limit 40)  (5 samples)
61.05-61.39 s  WARN NECK_POP  shot S28  demon#0  neck base moves 107.35 px in 1/12 s (limit 60)  (8 samples)
61.47-62.05 s  WARN NECK_LONG  shot S28  demon#0  neck 87.6 px = 0.95 head heights (limit 0.8)  (8 samples)
66.49-67.24 s  WARN NECK_POP  shot S31  taoist#0  neck base moves 122.96 px in 1/12 s (limit 60)  (18 samples)
77.32-77.49 s  WARN NECK_POP  shot S35  chen#0  neck base moves 74.16 px in 1/12 s (limit 60)  (4 samples)
87.62-90.37 s  WARN NECK_SHORT  shot S40  chen#0  neck 4.77 px = 0.01 head heights (limit 0.05)  (34 samples)
headcheck: 9 findings in 6 shots (1935 heads judged in 1233 samples at 12 fps)
```

## handcheck (exit 0)

```
2.05-2.05 s  WARN HAND_EDGE  shot S01  wang.R#0  0.3 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (1 sample)
5.23-6.40 s  WARN HAND_EDGE  shot S03  demon.L#0  0.21 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (2 samples)
5.23-5.23 s  WARN HAND_EDGE  shot S03  demon.R#0  0.21 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (1 sample)
16.32-16.32 s  WARN HAND_POP  shot S08  wang.R#0  fingertip moves 79.65 px in 1/12 s (limit 70)  (1 sample)
22.82-22.82 s  WARN HAND_POP  shot S09  taoist.R#0  fingertip moves 255.27 px in 1/12 s (limit 70)  (1 sample)
24.81-24.81 s  WARN HAND_POP  shot S10  taoist.L#0  fingertip moves 77.9 px in 1/12 s (limit 70)  (1 sample)
33.54-33.54 s  WARN HAND_IN_FACE  shot S14  girl.L#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (1 sample)
39.32-39.32 s  WARN HAND_POP  shot S17  demon.L#0  fingertip moves 125.86 px in 1/12 s (limit 70)  (1 sample)
39.32-39.32 s  WARN HAND_POP  shot S17  demon.R#0  fingertip moves 145.89 px in 1/12 s (limit 70)  (1 sample)
40.03-40.75 s  WARN HAND_IN_FACE  shot S17  demon.R#0  grip inside demon's head (touch: { id: "demon" } when it is meant)  (2 samples)
46.32-46.32 s  WARN HAND_POP  shot S21  chen.L#0  fingertip moves 122.84 px in 1/12 s (limit 70)  (1 sample)
49.82-49.82 s  WARN HAND_POP  shot S23  taoist.L#0  fingertip moves 99.94 px in 1/12 s (limit 70)  (1 sample)
51.62-51.62 s  WARN HAND_POP  shot S23  taoist.R#0  fingertip moves 88.91 px in 1/12 s (limit 70)  (1 sample)
56.42-57.85 s  WARN HAND_EDGE  shot S26  crone.L#0  0.15 hand lengths of arm in frame (limit 0.5): the hand reads as loose at the edge  (3 samples)
62.12-62.12 s  WARN HAND_POP  shot S29  taoist.R#0  fingertip moves 94.98 px in 1/12 s (limit 70)  (1 sample)
75.01-75.01 s  WARN HAND_POP  shot S34  crowd1.L#0  fingertip moves 70.76 px in 1/12 s (limit 70)  (1 sample)
78.87-78.87 s  WARN HAND_POP  shot S35  madman.L#0  fingertip moves 88.19 px in 1/12 s (limit 70)  (1 sample)
80.09-80.09 s  WARN HAND_POP  shot S36  madman.R#0  fingertip moves 112.43 px in 1/12 s (limit 70)  (1 sample)
98.37-98.37 s  WARN HAND_POP  shot S44  chen.R#0  fingertip moves 127.48 px in 1/12 s (limit 70)  (1 sample)
handcheck: 19 findings in 15 shots (378 hands judged in 132 samples, start/middle/end of each shot)
handcheck: NOTE tools/svg2d/lib/legend-pskin-creature.mjs draws hands and calls neither logHand, attachedArm nor mittHand: its own hands are NOT judged
```

## legcheck (exit 0)

```
7.43-7.43 s  WARN FOOT_BACK  shot S04  girl.L#0  the foot points backwards (-1 along the facing)  (1 sample)
16.32-16.32 s  WARN LEG_POP  shot S08  wang.L#0  ankle moves 82.08 px in 1/12 s (limit 60)  (1 sample)
34.52-34.52 s  WARN LEG_POP  shot S14  girl.R#0  knee moves 65.18 px in 1/12 s (limit 60)  (1 sample)
36.32-36.32 s  WARN LEG_POP  shot S16  demon.R#0  ankle moves 108.96 px in 1/12 s (limit 60)  (2 samples)
71.38-71.38 s  WARN LEG_POP  shot S33  chen.R#0  ankle moves 69.59 px in 1/12 s (limit 60)  (1 sample)
75.01-75.01 s  WARN LEG_POP  shot S34  crowd1.R#0  ankle moves 87.12 px in 1/12 s (limit 60)  (1 sample)
85.47-87.55 s  WARN FOOT_UP  shot S39  chen.L#0  ankle angle 12.57 deg: the toes point up the shin (limit 55)  (3 samples)
85.47-87.55 s  WARN FOOT_UP  shot S39  chen.R#0  ankle angle 15.59 deg: the toes point up the shin (limit 55)  (3 samples)
90.42-93.25 s  WARN FOOT_UP  shot S41  chen.L#0  ankle angle 12.57 deg: the toes point up the shin (limit 55)  (3 samples)
90.42-93.25 s  WARN FOOT_UP  shot S41  chen.R#0  ankle angle 15.58 deg: the toes point up the shin (limit 55)  (3 samples)
94.59-95.85 s  WARN FOOT_OFF  shot S42  wang  pelvis 0.75 head heights outside both planted feet (limit 0.35)  (2 samples)
95.92-95.92 s  WARN FOOT_OFF  shot S43  wang  pelvis 0.42 head heights outside both planted feet (limit 0.35)  (1 sample)
98.37-100.63 s  WARN FOOT_OFF  shot S44  chen  pelvis 0.62 head heights outside both planted feet (limit 0.35)  (2 samples)
legcheck: 13 findings in 11 shots (378 legs judged in 132 samples)
```

## contactcheck (exit 0)

```
0.02-2.02 s  WARN GRIP_GAP  shot S01  brush  grip 16.31 px from demon.R's hand (limit 9.54)  (9 samples)
14.72-14.72 s  WARN FOOT_SLIDE  shot S07  girl.R#0  planted foot slides 7.41 px along floor7g in 1/12 s (limit 3)  (1 sample)
23.22-23.22 s  WARN PROP_POP  shot S10  whisk  moves 143.1 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
27.97-27.97 s  WARN FOOT_SLIDE  shot S11  wang.L#0  planted foot slides 20.96 px along floor in 1/12 s (limit 3)  (1 sample)
41.82-41.82 s  WARN FOOT_SLIDE  shot S18  girl.L#0  planted foot slides 13.59 px along floor in 1/12 s (limit 3)  (1 sample)
41.82-41.82 s  WARN FOOT_SLIDE  shot S18  girl.R#0  planted foot slides 28.18 px along floor in 1/12 s (limit 3)  (1 sample)
48.62-48.62 s  WARN PROP_POP  shot S22  whisk  moves 88.96 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
50.07-50.07 s  WARN PROP_POP  shot S23  whisk  moves 199.34 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
51.57-51.57 s  WARN PROP_POP  shot S23  sword  moves 197.91 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
59.42-59.42 s  WARN FOOT_SLIDE  shot S27  crone.R#0  planted foot slides 7.17 px along mattress in 1/12 s (limit 3)  (1 sample)
59.42-59.42 s  WARN PROP_POP  shot S27  sword  moves 221.04 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
59.72-60.22 s  WARN FOOT_SLIDE  shot S28  demon.L#0  planted foot slides 15.91 px along floor in 1/12 s (limit 3)  (3 samples)
59.72-60.22 s  WARN FOOT_SLIDE  shot S28  demon.R#0  planted foot slides 15.91 px along floor in 1/12 s (limit 3)  (3 samples)
59.97-60.47 s  WARN PROP_POP  shot S28  sword  moves 244.47 px in 1/12 s (limit 80; free: "<why>" when it flies)  (2 samples)
60.22-60.22 s  WARN FOOT_SLIDE  shot S28  taoist.L#0  planted foot slides 6.29 px along floorT in 1/12 s (limit 3)  (1 sample)
60.22-60.22 s  WARN FOOT_SLIDE  shot S28  taoist.R#0  planted foot slides 6.12 px along floorT in 1/12 s (limit 3)  (1 sample)
62.12-62.37 s  WARN PROP_POP  shot S29  sword  moves 110.98 px in 1/12 s (limit 80; free: "<why>" when it flies)  (2 samples)
66.32-67.07 s  WARN FOOT_SLIDE  shot S31  taoist.L#0  planted foot slides 44.42 px along floor in 1/12 s (limit 3)  (4 samples)
66.32-67.07 s  WARN FOOT_SLIDE  shot S31  taoist.R#0  planted foot slides 54.76 px along floor in 1/12 s (limit 3)  (4 samples)
66.32-67.07 s  WARN PROP_SLIDE  shot S31  brush  slides 30.04 px along floorB in 1/12 s with no hand on it (limit 4)  (4 samples)
71.32-71.32 s  WARN FOOT_SLIDE  shot S33  chen.R#0  planted foot slides 4.58 px along floor in 1/12 s (limit 3)  (1 sample)
78.32-78.82 s  WARN PROP_POP  shot S35  stick  moves 422.73 px in 1/12 s (limit 80; free: "<why>" when it flies)  (2 samples)
98.37-98.37 s  WARN PROP_POP  shot S44  brush  moves 130.27 px in 1/12 s (limit 80; free: "<why>" when it flies)  (1 sample)
contactcheck: 23 findings in 14 shots (222 props and 1011 feet judged in 421 samples, every 0.25 s)
contactcheck: NOTE tools/svg2d/lib/legend-pskin-creature.mjs logs no prop, foot or surface: its contacts are NOT judged
```

## cutcheck (exit 0)

```
2.10 s  WARN CUT_GONE  cut S01 -> S02  brush  held by demon.R before the cut, gone after it while that hand is still in frame
2.10 s  WARN CUT_POSE  cut S01 -> S02  demon.L  hand open -> hold across the cut
2.10 s  WARN CUT_REACH  cut S01 -> S02  demon.L  wrist -2.27 -> -0.55 head heights against the shoulder (limit 1.2): the hand jumps across the cut
2.10 s  WARN CUT_REACH  cut S01 -> S02  demon.R  wrist -2.06 -> -0.49 head heights against the shoulder (limit 1.2): the hand jumps across the cut
4.05 s  WARN CUT_POSE  cut S02 -> S03  demon.L  hand hold -> grip across the cut
4.05 s  WARN CUT_REACH  cut S02 -> S03  demon.L  wrist -0.59 -> 0.99 head heights against the shoulder (limit 1.2): the hand jumps across the cut
4.05 s  WARN CUT_POSE  cut S02 -> S03  demon.R  hand hold -> grip across the cut
4.05 s  WARN CUT_REACH  cut S02 -> S03  demon.R  wrist -0.53 -> 0.99 head heights against the shoulder (limit 1.2): the hand jumps across the cut
16.30 s  WARN CUT_REACH  cut S07 -> S08  wang.L  wrist -1.07 -> -2.42 head heights against the shoulder (limit 1.2): the hand jumps across the cut
22.95 s  WARN CUT_NEW  cut S09 -> S10  whisk  appears in taoist.L's hand after the cut; that hand was empty in frame before it
26.70 s  WARN CUT_HOLDER  cut S10 -> S11  whisk  held by wang.R -> held by wang.L: show the hand-over, or start the new shot where the old one ended
26.70 s  WARN CUT_POSE  cut S10 -> S11  wang.L  hand hold -> open across the cut
26.70 s  WARN CUT_REACH  cut S10 -> S11  wang.L  wrist -0.05 -> -2.37 head heights against the shoulder (limit 1.2): the hand jumps across the cut
26.70 s  WARN CUT_POSE  cut S10 -> S11  wang.R  hand hold -> open across the cut
26.70 s  WARN CUT_REACH  cut S10 -> S11  wang.R  wrist 0.38 -> -2.42 head heights against the shoulder (limit 1.2): the hand jumps across the cut
47.60 s  WARN CUT_NEW  cut S21 -> S22  whisk  appears in chen.R's hand after the cut; that hand was empty in frame before it
49.80 s  WARN CUT_HOLDER  cut S22 -> S23  whisk  held by chen.R -> held by taoist.L: show the hand-over, or start the new shot where the old one ended
51.75 s  WARN CUT_HOLDER  cut S23 -> S24  sword  held by taoist.R -> held by taoist.L: show the hand-over, or start the new shot where the old one ended
51.75 s  WARN CUT_REACH  cut S23 -> S24  taoist.L  wrist -0.35 -> -1.83 head heights against the shoulder (limit 1.2): the hand jumps across the cut
51.75 s  WARN CUT_POSE  cut S23 -> S24  taoist.R  hand hold -> open across the cut
51.75 s  WARN CUT_REACH  cut S23 -> S24  taoist.R  wrist 1.81 -> -1.94 head heights against the shoulder (limit 1.2): the hand jumps across the cut
62.10 s  WARN CUT_HOLDER  cut S28 -> S29  sword  held by taoist.L -> held by taoist.R: show the hand-over, or start the new shot where the old one ended
62.10 s  WARN CUT_POSE  cut S28 -> S29  taoist.R  hand open -> hold across the cut
65.30 s  WARN CUT_GONE  cut S30 -> S31  gourd  held by taoist.L before the cut, gone after it while that hand is still in frame
65.30 s  WARN CUT_GONE  cut S30 -> S31  gourd  held by taoist.L before the cut, gone after it while that hand is still in frame
65.30 s  WARN CUT_REACH  cut S30 -> S31  taoist.R  wrist -0.01 -> -1.88 head heights against the shoulder (limit 1.2): the hand jumps across the cut
69.05 s  WARN CUT_REACH  cut S32 -> S33  chen.L  wrist -0.73 -> -2.03 head heights against the shoulder (limit 1.2): the hand jumps across the cut
69.05 s  WARN CUT_REACH  cut S32 -> S33  chen.R  wrist -0.7 -> -2.03 head heights against the shoulder (limit 1.2): the hand jumps across the cut
73.75 s  WARN CUT_REACH  cut S33 -> S34  chen.R  wrist -0.98 -> -2.26 head heights against the shoulder (limit 1.2): the hand jumps across the cut
76.30 s  WARN CUT_HOLDER  cut S34 -> S35  stick  held by madman.R -> held by madman.L: show the hand-over, or start the new shot where the old one ended
83.30 s  WARN CUT_NEW  cut S37 -> S38  stick  appears in madman.R's hand after the cut; that hand was empty in frame before it
83.30 s  WARN CUT_POSE  cut S37 -> S38  madman.R  hand open -> hold across the cut
83.30 s  WARN CUT_REACH  cut S37 -> S38  madman.R  wrist -1.09 -> -2.39 head heights against the shoulder (limit 1.2): the hand jumps across the cut
85.45 s  WARN CUT_NEW  cut S38 -> S39  silk  appears in chen.R's hand after the cut; that hand was empty in frame before it
85.45 s  WARN CUT_REACH  cut S38 -> S39  chen.R  wrist -2.2 -> -0.01 head heights against the shoulder (limit 1.2): the hand jumps across the cut
cutcheck: 35 findings at 15 of 43 cuts (0 time jumps skipped)
```

## motioncheck (exit 0)

```
2.53-2.80 s  WARN SNAP  shot S02  diff 5.80 = 18.1 x 0.32 (median before)
4.37-4.53 s  WARN SNAP  shot S03  diff 6.46 = 5.4 x 1.19 (median before)
4.57-4.63 s  WARN SNAP  shot S03  diff 8.48 = 6.8 x 1.24 (median before)
4.57-4.60 s  WARN CUT_POP  shot cut@4.63  1 frame before the cut at 4.63 s: diff 5.76 = 4.9 x
6.67-6.70 s  WARN CUT_POP  shot cut@6.47  7 frames after the cut at 6.47 s: diff 7.59 = 2.3 x
16.43-16.50 s  WARN SNAP  shot S08  diff 1.68 = 4.7 x 0.36 (median before)
21.90-22.17 s  WARN SNAP  shot S09  diff 3.31 = 7.3 x 0.45 (median before)
22.67-22.87 s  WARN SNAP  shot S09  diff 3.34 = 8.1 x 0.41 (median before)
23.90-24.17 s  WARN SNAP  shot S10  diff 3.18 = 11.8 x 0.27 (median before)
29.17-29.27 s  WARN SNAP  shot S12  diff 4.44 = 7.4 x 0.60 (median before)
40.83-41.00 s  WARN SNAP  shot S18  diff 10.45 = 13.7 x 0.76 (median before)
41.90-41.93 s  WARN SNAP  shot S18  diff 4.15 = 8.6 x 0.48 (median before)
42.33-42.37 s  WARN CUT_POP  shot cut@42.4  1 frame before the cut at 42.4 s: diff 1.61 = 2.4 x
42.43-42.60 s  WARN SNAP  shot S19  diff 22.80 = 35.0 x 0.65 (median before)
42.87-42.90 s  WARN SNAP  shot S19  diff 15.86 = 4.2 x 3.79 (median before)
46.33-46.47 s  WARN SNAP  shot S21  diff 4.83 = 6.7 x 0.72 (median before)
51.00-51.23 s  WARN SNAP  shot S23  diff 4.46 = 10.1 x 0.44 (median before)
56.60-56.77 s  WARN SNAP  shot S26  diff 7.49 = 11.2 x 0.67 (median before)
60.17-60.23 s  WARN SNAP  shot S28  diff 8.28 = 4.4 x 1.89 (median before)
60.17-60.20 s  WARN CUT_POP  shot cut@60.23  1 frame before the cut at 60.23 s: diff 5.15 = 5.3 x
60.23-60.30 s  WARN CUT_POP  shot cut@60.23  1 frame after the cut at 60.23 s: diff 7.20 = 6.3 x
62.57-62.60 s  WARN SNAP  shot S29  diff 8.23 = 5.8 x 1.41 (median before)
63.93-64.00 s  WARN SNAP  shot S30  diff 1.59 = 5.0 x 0.32 (median before)
64.07-64.10 s  WARN SNAP  shot S30  diff 2.08 = 4.4 x 0.47 (median before)
64.30-64.43 s  WARN SNAP  shot S30  diff 2.09 = 4.4 x 0.47 (median before)
64.63-64.70 s  WARN SNAP  shot S30  diff 2.21 = 4.7 x 0.47 (median before)
66.33-66.60 s  WARN SNAP  shot S31  diff 9.25 = 7.7 x 1.19 (median before)
67.70-67.73 s  WARN SNAP  shot S32  diff 1.98 = 15.8 x 0.13 (median before)
76.83-76.93 s  WARN SNAP  shot S35  diff 4.25 = 4.9 x 0.88 (median before)
81.87-81.90 s  WARN SNAP  shot S37  diff 1.28 = 5.3 x 0.24 (median before)
84.77-84.87 s  WARN SNAP  shot S38  diff 1.96 = 5.5 x 0.36 (median before)
87.97-88.00 s  WARN SNAP  shot S40  diff 1.23 = 14.0 x 0.09 (median before)
88.03-88.17 s  WARN SNAP  shot S40  diff 1.80 = 17.4 x 0.10 (median before)
88.23-88.33 s  WARN SNAP  shot S40  diff 2.13 = 11.5 x 0.19 (median before)
88.80-89.07 s  WARN SNAP  shot S40  diff 8.11 = 37.5 x 0.22 (median before)
89.07-89.17 s  WARN CUT_POP  shot cut@89.07  1 frame after the cut at 89.07 s: diff 4.42 = 22.1 x
89.20-89.30 s  WARN CUT_POP  shot cut@89.07  7 frames after the cut at 89.07 s: diff 2.32 = 11.6 x
89.83-89.97 s  WARN SNAP  shot S40  diff 2.18 = 15.5 x 0.14 (median before)
90.00-90.10 s  WARN SNAP  shot S40  diff 2.38 = 11.6 x 0.21 (median before)
90.43-93.20 s  WARN DEAD_HOLD  shot S41  2.8 s with every diff < 0.4 (max 0.29)
93.67-93.70 s  WARN SNAP  shot S42  diff 82.89 = 82885740.7 x 0.00 (median before)
93.70-95.80 s  WARN DEAD_HOLD  shot S42  2.1 s with every diff < 0.4 (max 0.36)
97.07-97.10 s  WARN SNAP  shot S43  diff 36.22 = 165.1 x 0.22 (median before)
97.60-97.70 s  WARN SNAP  shot S43  diff 0.98 = 5.3 x 0.19 (median before)
98.40-98.57 s  WARN SNAP  shot S44  diff 4.02 = 23.5 x 0.17 (median before)
98.90-102.13 s  WARN DEAD_HOLD  shot S44  3.2 s with every diff < 0.4 (max 0.29)
102.13-102.17 s  WARN SNAP  shot S44  diff 88.85 = 589.5 x 0.15 (median before)
motioncheck: 47 findings (37 SNAP, 3 DEAD_HOLD, 7 CUT_POP) over 102.9 s, 44 shots, 6.9 s
```

## soundcheck (exit 0)

```
sound ok, peak -1.5 dBFS
```

## openingcheck (exit 0)

```
shot  1   0.00- 1.94 s (posted)  ok
shot  2   1.94- 3.80 s (posted)  ok
shot  3   3.80- 6.02 s (posted)  ok
shot  4   6.02- 7.87 s (posted)  ok
shot  5   7.87- 9.07 s (posted)  ok
shot  6   9.07-10.93 s (posted)  ok
openingcheck: PASS (0 flagged shot(s) in the first 10 s at 1.08x)
```
