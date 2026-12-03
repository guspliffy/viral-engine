# Pre-Sol check: /mnt/project-files/videos/folklore-legend/banshee/draft1/bs-draft1c.mp4

Round 1 sorting (3 Dec 2026, builder; no board or lib change): 76 intended per SHOT-SPEC, 65 OPEN (not marked, not told to Sol as known).
By check: framecheck 7 intended / 0 open; armcheck 6 intended / 21 open; headcheck 5 intended / 2 open; motioncheck 58 intended / 42 open.
The 'intended' reasons name the spec line; they were matched by shot and time, not frame by frame. Run on bs-draft1c.mp4 (1x file, --speed 1; openingcheck judges 1.05x itself). Lib: legend-banshee-people.mjs + legend-banshee-sets.mjs (the sets lib draws no arms, per armcheck NOTE).
LOOK FIRST burst sheets: out/legend-banshee/pre-sol1/look-first/ (copy in the project-files sol1 pack). My read of the top 10: 1 (17, 40.80 snuff), 7 and 8 (22 wail and drop) are intended; 2 and 4 (35a, Nora enters and drops in 3-4 frames), 3 (27, sit to stand in 1-2 frames), 5/9 (33, grey hair flips onto the lap in 2 frames), 6 (21b stumble), 10 (9a skip start jumps ~300 px) are real in-between jumps and stay OPEN.

140 findings (scalecheck 0, framecheck 7, armcheck 27, headcheck 6, motioncheck 100, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## LOOK FIRST: the 10 biggest pose jumps inside shots

Burst sheets: /home/user/viral-engine/out/legend-banshee/pre-sol1/look-first/item-FIX<n>.jpg. Each is a real in-between to add, a planned cut (mark the motioncheck line "intended"), or fine.

1. 40.80-40.83 s  shot 17  diff 15.93
2. 81.87-81.90 s  shot 35a  diff 15.27
3. 60.90-61.07 s  shot 27  diff 13.76 + HEAD NECK_POP
4. 81.73-81.83 s  shot 35a  diff 10.28
5. 76.03-76.07 s  shot 33  diff 8.98
6. 49.57-49.87 s  shot 21b  diff 8.71
7. 50.37-50.57 s  shot 22  diff 8.47
8. 51.00-51.03 s  shot 22  diff 8.46
9. 75.90-75.93 s  shot 33  diff 8.26
10. 18.80-19.07 s  shot 9a  diff 6.64

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 3 file(s)
```

## framecheck (exit 1)

```
19.30-19.30  FAIL FACE_EDGE     f0 face up to 93% outside the frame  [shot 9a]  [intended: shot 9a: Nora skips out of frame right (spec 9a, Nora out of frame right)]
 45.90-46.30  FAIL FACE_EDGE     f0 face up to 61% outside the frame  [shot 20a]  [intended: shot 20a: Nora starts at the left edge, Granny enters from the left edge (spec 20a)]
 58.60-60.80  FAIL FACE_EDGE     f0 face up to 55% outside the frame  [shot 26]  [intended: shot 26: Granny over-shoulder foreground, her head at screen right (spec 26)]
 60.90-63.30  FAIL FACE_EDGE     f1 face up to 55% outside the frame  [shot 27]  [intended: shot 26: Granny over-shoulder foreground, her head at screen right (spec 26)]
 69.10-71.30  FAIL FACE_EDGE     f0 face up to 29% outside the frame  [shot 30]  [intended: shot 30: Nora foreground, head half cut by the left edge (spec 30)]
 81.80-81.80  FAIL FACE_EDGE     f1 face up to 76% outside the frame  [shot 35a]  [intended: shot 35a: Nora enters from the right edge (spec 35a)]
 88.20-90.40  FAIL FACE_EDGE     f0 face up to 24% outside the frame  [shot 37]  [intended: shot 37: Granny's dark face at the upper left, her knee foreground (spec 37)]
framecheck storyboards/series/legend/banshee/bs.mjs: 1039 samples, 7 FAIL, 0 WARN -> FAIL
```

## armcheck (exit 0)

```
16.57-16.57 s  WARN ARM_RATIO  shot 8  banshee.day.R#0  upper/forearm 0.62 (limit 0.75-1.33)  (1 sample)  [OPEN]
17.48-17.48 s  WARN ARM_POP  shot 8  banshee.day.R#0  wrist moves 132.49 px in 1/12 s (limit 60)  (1 sample)  [intended: shot 8: the lure lifts and rakes again (spec 8 u 1.0)]
26.42-28.10 s  WARN CROSS  shot 12  nora.L#0  0.75 head widths over the midline (0.75 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
27.26-28.10 s  WARN CROSS  shot 12  granny.R#0  0.45 head widths over the midline (0.45 the joint, sleeve edge included; limit 0.35)  (2 samples)  [OPEN]
30.02-31.75 s  WARN CROSS  shot 13b  nora.L#0  0.57 head widths over the midline (0.57 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
33.37-35.70 s  WARN CROSS  shot 14b  granny.R#0  0.53 head widths over the midline (0.53 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
33.37-35.70 s  WARN CROSS  shot 14b  nora.L#0  0.57 head widths over the midline (0.57 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
36.57-36.57 s  WARN ARM_POP  shot 15b  granny.R.hand#0  wrist moves 127.51 px in 1/12 s (limit 60)  (1 sample)  [intended: shot 15b: cut on the jump, heads snap in 3 frames, Granny lets go (spec 15b u 0-0.10)]
36.57-36.57 s  WARN ARM_POP  shot 15b  granny.R#0  wrist moves 153.84 px in 1/12 s (limit 60)  (1 sample)  [intended: shot 15b: cut on the jump, heads snap in 3 frames, Granny lets go (spec 15b u 0-0.10)]
36.57-36.57 s  WARN CROSS  shot 15b  granny.R#0  0.38 head widths over the midline (0.38 the joint, sleeve edge included; limit 0.35)  (1 sample)  [intended: shot 15b: Granny lets go of Nora's fist on the jump cut (spec 15b)]
37.22-37.22 s  WARN CROSS  shot 16  granny.R#0  0.86 head widths over the midline (0.86 the joint, sleeve edge included; limit 0.35)  (1 sample)  [intended: shot 16: the reach to the hearth (spec 16 u 0, W.R [-5, 60, 30])]
52.64-53.37 s  WARN CROSS  shot 24a  nora.R#0  0.73 head widths over the midline (0.73 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
56.87-58.52 s  WARN CROSS  shot 25b  nora.R#0  0.45 head widths over the midline (0.45 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
60.89-60.89 s  WARN ARM_POP  shot 27  nora.R#0  elbow moves 109.62 px in 1/12 s (limit 60)  (1 sample)  [OPEN]
64.08-64.82 s  WARN CROSS  shot 28a  nora.R#0  0.57 head widths over the midline (0.57 the joint, sleeve edge included; limit 0.35)  (2 samples)  [OPEN]
64.89-66.97 s  WARN CROSS  shot 28b  nora.R#0  0.57 head widths over the midline (0.57 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
73.44-75.42 s  WARN CROSS  shot 32  granny.R#0  0.45 head widths over the midline (0.45 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
75.49-75.49 s  WARN CROSS  shot 33  granny.R#0  0.41 head widths over the midline (0.41 the joint, sleeve edge included; limit 0.35)  (1 sample)  [OPEN]
76.68-76.68 s  WARN ARM_POP  shot 33  granny.R#0  wrist moves 68.34 px in 1/12 s (limit 60)  (1 sample)  [intended: shot 33: right hand into the apron pocket (spec 33 u 1.00-1.60)]
77.94-79.82 s  WARN CROSS  shot 34a  granny.R#0  0.65 head widths over the midline (0.52 the joint, sleeve edge included; limit 0.35)  (2 samples)  [OPEN]
81.54-82.12 s  WARN ARM_POP  shot 35a  nora.R#0  elbow moves 164.38 px in 1/12 s (limit 60)  (4 samples)  [OPEN]
81.54-82.12 s  WARN ARM_POP  shot 35a  nora.L#0  wrist moves 135.95 px in 1/12 s (limit 60)  (2 samples)  [OPEN]
82.12-82.12 s  WARN ARM_POP  shot 35a  nora.R.hand#0  wrist moves 87.92 px in 1/12 s (limit 60)  (1 sample)  [OPEN]
82.70-82.70 s  WARN CROSS  shot 35a  nora.R#0  1.05 head widths over the midline (1.05 the joint, sleeve edge included; limit 0.35)  (1 sample)  [OPEN]
82.77-84.22 s  WARN CROSS  shot 35b  nora.R#0  0.77 head widths over the midline (0.77 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
84.29-88.12 s  WARN CROSS  shot 36  granny.R#0  0.64 head widths over the midline (0.52 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
88.19-90.37 s  WARN CROSS  shot 37  granny.R#0  0.56 head widths over the midline (0.56 the joint, sleeve edge included; limit 0.35)  (3 samples)  [OPEN]
armcheck: 27 findings in 18 shots (573 arms judged in 177 samples, start/middle/end of each shot)
armcheck: NOTE tools/svg2d/lib/legend-banshee-sets.mjs calls neither attachedArm nor logArm: its own arms are NOT judged
```

## headcheck (exit 0)

```
5.12-6.29 s  WARN HEAD_TILT  shot 3a  bs3a#0  head 0 deg, neck 162 deg: 162 deg apart (limit 40)  (15 samples)  [intended: banshee at the window: head down at the glass on a long neck by design (spec 3a LOOKS); read right in the 3b strip]
6.37-7.87 s  WARN HEAD_TILT  shot 3b  bs3b#0  head 0 deg, neck 162 deg: 162 deg apart (limit 40)  (19 samples)  [intended: banshee at the window: head down at the glass on a long neck by design (spec 3a LOOKS); read right in the 3b strip]
28.17-29.92 s  WARN HEAD_TILT  shot 13a  bs13a#0  head 0 deg, neck 90 deg: 90 deg apart (limit 40)  (22 samples)  [intended: banshee glide: head ahead of the body by design (spec MISSING API 1 / 13a)]
49.07-49.24 s  WARN NECK_POP  shot 21b  nora#0  neck base moves 98.8 px in 1/12 s (limit 60)  (4 samples)  [intended: shot 21b: the yank, body tips into one line in 6 frames (spec 21b u 0.10-0.30)]
60.89-61.14 s  WARN NECK_POP  shot 27  nora#0  neck base moves 136.37 px in 1/12 s (limit 60)  (6 samples)  [OPEN]
82.12-82.29 s  WARN NECK_POP  shot 35a  nora#0  neck base moves 180.46 px in 1/12 s (limit 60)  (4 samples)  [OPEN]
51.01-51.09 s  NOTE POSE_SWAP  shot 22  bs22  moves up to 705.6 px in 1/12 s (over 0.5 frame width = 540): a planned swap or a hard cut inside the shot, not judged as a pop  [intended: shots 22/23: the shriek 5-frame wail (spec 22 u 0.30-0.47), she drops out in 3 frames (u 0.95-1.05), tongs fall and bounce (spec 23 u 0-0.20)]
headcheck: 6 findings in 6 shots (1270 heads judged in 1248 samples at 12 fps)
```

## motioncheck (exit 0)

```
2.80-2.83 s  WARN SNAP  shot 2  diff 2.38 = 4.4 x 0.53 (median before)  [intended: shot 2: her face leaves the glass in 5 frames (SHOT-SPEC 2, press 1 -> 0)]
6.70-6.93 s  WARN SNAP  shot 3b  diff 1.28 = 4.1 x 0.31 (median before)  [intended: shot 3b: head slides 15 cm along the glass (spec 3b u 0.30-0.70)]
8.17-8.33 s  WARN SNAP  shot 4  diff 1.97 = 10.5 x 0.19 (median before)  [intended: shot 4: three drags with stops (spec 4 u 0.20-0.55)]
15.07-15.10 s  WARN SNAP  shot 7b  diff 3.68 = 10.1 x 0.36 (median before)  [intended: shot 7b: both hands bring the comb to her chest (spec 7b u 0.15-0.65)]
18.00-18.03 s  WARN SNAP  shot 8  diff 3.37 = 4.8 x 0.70 (median before)  [intended: shot 8: shiver and head turn 0 -> 30 in 10 frames (spec 8 u 1.40-1.73)]
18.13-18.20 s  WARN CUT_POP  shot cut@18.47  8 frames before the cut at 18.47 s: diff 3.33 = 3.9 x  [intended: shot 8: shiver and head turn 0 -> 30 in 10 frames (spec 8 u 1.40-1.73)]
18.70-18.73 s  WARN SNAP  shot 9a  diff 0.48 = 16.2 x 0.03 (median before)  [intended: shot 9a: two pats on the pocket (spec 9a u 0.25, 0.33)]
18.80-19.07 s  WARN SNAP  shot 9a  diff 6.64 = 8.4 x 0.79 (median before)  [OPEN]
20.17-20.47 s  WARN SNAP  shot 9b  diff 3.23 = 6.7 x 0.48 (median before)  [intended: shot 9b: three nail tips over the edge 3 frames apart (spec 9b u 0.50)]
21.93-22.00 s  WARN SNAP  shot 10  diff 3.74 = 6.1 x 0.61 (median before)  [OPEN]
22.23-22.27 s  WARN SNAP  shot 10  diff 3.94 = 5.5 x 0.72 (median before)  [OPEN]
22.30-22.33 s  WARN SNAP  shot 10  diff 3.96 = 5.1 x 0.77 (median before)  [OPEN]
23.07-23.10 s  WARN SNAP  shot 10  diff 3.82 = 6.8 x 0.56 (median before)  [OPEN]
23.07-23.10 s  WARN CUT_POP  shot cut@23.3  6 frames before the cut at 23.3 s: diff 3.82 = 5.6 x  [OPEN]
23.13-23.17 s  WARN SNAP  shot 10  diff 3.82 = 7.3 x 0.52 (median before)  [OPEN]
23.13-23.17 s  WARN CUT_POP  shot cut@23.3  4 frames before the cut at 23.3 s: diff 3.82 = 5.6 x  [OPEN]
23.77-23.83 s  WARN SNAP  shot 11a  diff 5.36 = 4.2 x 1.28 (median before)  [OPEN]
26.47-26.50 s  WARN CUT_POP  shot cut@26.4  3 frames after the cut at 26.4 s: diff 2.18 = 3.4 x  [OPEN]
26.57-26.60 s  WARN CUT_POP  shot cut@26.4  6 frames after the cut at 26.4 s: diff 2.40 = 3.7 x  [OPEN]
26.67-26.70 s  WARN SNAP  shot 12  diff 2.14 = 4.4 x 0.49 (median before)  [intended: shot 12: Granny's 6-frame recoil g11-turn -> g12-recoil (spec 12 u 0.25-0.45)]
27.40-27.43 s  WARN SNAP  shot 12  diff 3.62 = 6.4 x 0.57 (median before)  [intended: shot 12: Granny points, then draws back (spec 12 u 0.90-1.70)]
27.80-27.83 s  WARN SNAP  shot 12  diff 2.55 = 5.2 x 0.49 (median before)  [intended: shot 12: Granny points, then draws back (spec 12 u 0.90-1.70)]
30.30-30.33 s  WARN SNAP  shot 13b  diff 2.26 = 8.3 x 0.27 (median before)  [OPEN]
30.43-30.47 s  WARN SNAP  shot 13b  diff 2.40 = 6.8 x 0.35 (median before)  [OPEN]
31.90-31.93 s  WARN SNAP  shot 14a  diff 4.37 = 5.1 x 0.85 (median before)  [intended: shots 14a: Granny's hands fold Nora's fist (spec 14a u 0.20-1.10)]
31.90-31.93 s  WARN CUT_POP  shot cut@31.8  4 frames after the cut at 31.8 s: diff 4.37 = 2.2 x  [intended: shots 14a: Granny's hands fold Nora's fist (spec 14a u 0.20-1.10)]
31.97-32.00 s  WARN SNAP  shot 14a  diff 4.48 = 5.3 x 0.85 (median before)  [intended: shots 14a: Granny's hands fold Nora's fist (spec 14a u 0.20-1.10)]
31.97-32.00 s  WARN CUT_POP  shot cut@31.8  6 frames after the cut at 31.8 s: diff 4.48 = 2.3 x  [intended: shots 14a: Granny's hands fold Nora's fist (spec 14a u 0.20-1.10)]
32.13-32.17 s  WARN SNAP  shot 14a  diff 5.34 = 6.3 x 0.85 (median before)  [intended: shots 14a: Granny's hands fold Nora's fist (spec 14a u 0.20-1.10)]
32.23-32.27 s  WARN SNAP  shot 14a  diff 6.31 = 5.4 x 1.17 (median before)  [intended: shots 14a: Granny's hands fold Nora's fist (spec 14a u 0.20-1.10)]
32.90-32.93 s  WARN SNAP  shot 14a  diff 4.88 = 4.4 x 1.10 (median before)  [intended: shots 14a: Granny's hands fold Nora's fist (spec 14a u 0.20-1.10)]
33.70-33.73 s  WARN SNAP  shot 14b  diff 2.40 = 5.1 x 0.47 (median before)  [OPEN]
33.80-33.83 s  WARN SNAP  shot 14b  diff 2.53 = 4.5 x 0.56 (median before)  [OPEN]
35.57-35.60 s  WARN CUT_POP  shot cut@35.77  5 frames before the cut at 35.77 s: diff 2.52 = 2.7 x  [OPEN]
35.63-35.67 s  WARN CUT_POP  shot cut@35.77  3 frames before the cut at 35.77 s: diff 2.51 = 2.7 x  [OPEN]
36.47-36.50 s  WARN CUT_POP  shot cut@36.57  2 frames before the cut at 36.57 s: diff 2.21 = 2.0 x  [intended: shot 15b: cut on the jump, heads snap in 3 frames, Granny lets go (spec 15b u 0-0.10)]
36.63-36.67 s  WARN SNAP  shot 15b  diff 2.58 = 6.7 x 0.39 (median before)  [intended: shot 15b: cut on the jump, heads snap in 3 frames, Granny lets go (spec 15b u 0-0.10)]
36.80-36.83 s  WARN CUT_POP  shot cut@36.57  8 frames after the cut at 36.57 s: diff 2.09 = 10.5 x  [OPEN]
37.30-37.33 s  WARN SNAP  shot 16  diff 4.86 = 5.6 x 0.86 (median before)  [intended: shot 16: cut on action, takes the tongs and bends (spec 16 u 0-0.40)]
37.30-37.33 s  WARN CUT_POP  shot cut@37.2  4 frames after the cut at 37.2 s: diff 4.86 = 2.1 x  [intended: shot 16: cut on action, takes the tongs and bends (spec 16 u 0-0.40)]
37.40-37.43 s  WARN SNAP  shot 16  diff 4.87 = 20.4 x 0.24 (median before)  [intended: shot 16: cut on action, takes the tongs and bends (spec 16 u 0-0.40)]
37.40-37.43 s  WARN CUT_POP  shot cut@37.2  7 frames after the cut at 37.2 s: diff 4.87 = 2.1 x  [intended: shot 16: cut on action, takes the tongs and bends (spec 16 u 0-0.40)]
37.57-37.60 s  WARN SNAP  shot 16  diff 5.80 = 9.4 x 0.62 (median before)  [intended: shot 16: cut on action, takes the tongs and bends (spec 16 u 0-0.40)]
37.63-37.67 s  WARN SNAP  shot 16  diff 6.24 = 6.8 x 0.92 (median before)  [intended: shot 16: cut on action, takes the tongs and bends (spec 16 u 0-0.40)]
39.00-39.03 s  WARN SNAP  shot 16  diff 5.13 = 8.2 x 0.62 (median before)  [OPEN]
39.07-39.10 s  WARN SNAP  shot 16  diff 5.18 = 8.3 x 0.62 (median before)  [OPEN]
39.13-39.17 s  WARN SNAP  shot 16  diff 5.11 = 7.7 x 0.66 (median before)  [OPEN]
39.30-39.33 s  WARN SNAP  shot 16  diff 5.13 = 10.9 x 0.47 (median before)  [OPEN]
39.30-39.33 s  WARN CUT_POP  shot cut@39.6  8 frames before the cut at 39.6 s: diff 5.13 = 9.5 x  [OPEN]
39.40-39.43 s  WARN SNAP  shot 16  diff 5.09 = 13.4 x 0.38 (median before)  [OPEN]
39.40-39.43 s  WARN CUT_POP  shot cut@39.6  5 frames before the cut at 39.6 s: diff 5.09 = 9.4 x  [OPEN]
39.47-39.50 s  WARN SNAP  shot 16  diff 5.15 = 13.9 x 0.37 (median before)  [OPEN]
39.47-39.50 s  WARN CUT_POP  shot cut@39.6  3 frames before the cut at 39.6 s: diff 5.15 = 9.5 x  [OPEN]
40.80-40.83 s  WARN SNAP  shot 17  diff 15.93 = 26.5 x 0.60 (median before)  [intended: shot 17: the snuff frame, the light follows its cause (spec 17 u 1.20, flame gone exactly at 40.80)]
40.87-40.90 s  WARN CUT_POP  shot cut@40.83  2 frames after the cut at 40.83 s: diff 1.02 = 4.1 x  [intended: shot 17: the snuff frame, the light follows its cause (spec 17 u 1.20, flame gone exactly at 40.80)]
42.40-42.43 s  WARN SNAP  shot 18  diff 2.19 = 16.3 x 0.13 (median before)  [intended: shot 18: palm turns down BH2 -> BH3 (spec 18 u 0.70)]
49.57-49.87 s  WARN SNAP  shot 21b  diff 8.71 = 6.5 x 1.34 (median before)  [OPEN]
50.37-50.57 s  WARN SNAP  shot 22  diff 8.47 = 792.1 x 0.01 (median before)  [intended: shots 22/23: the shriek 5-frame wail (spec 22 u 0.30-0.47), she drops out in 3 frames (u 0.95-1.05), tongs fall and bounce (spec 23 u 0-0.20)]
50.50-50.57 s  WARN CUT_POP  shot cut@50.5  1 frame after the cut at 50.5 s: diff 6.56 = 13.1 x  [intended: shots 22/23: the shriek 5-frame wail (spec 22 u 0.30-0.47), she drops out in 3 frames (u 0.95-1.05), tongs fall and bounce (spec 23 u 0-0.20)]
51.00-51.03 s  WARN SNAP  shot 22  diff 8.46 = 24.3 x 0.35 (median before)  [intended: shots 22/23: the shriek 5-frame wail (spec 22 u 0.30-0.47), she drops out in 3 frames (u 0.95-1.05), tongs fall and bounce (spec 23 u 0-0.20)]
51.17-51.33 s  WARN SNAP  shot 23  diff 1.87 = 9.0 x 0.21 (median before)  [intended: shots 22/23: the shriek 5-frame wail (spec 22 u 0.30-0.47), she drops out in 3 frames (u 0.95-1.05), tongs fall and bounce (spec 23 u 0-0.20)]
57.23-57.30 s  WARN SNAP  shot 25b  diff 1.45 = 5.9 x 0.25 (median before)  [intended: shot 25b: sob-laugh, hips at 4 Hz (spec 25b u 0.40-1.00)]
57.33-57.40 s  WARN SNAP  shot 25b  diff 1.91 = 6.3 x 0.30 (median before)  [intended: shot 25b: sob-laugh, hips at 4 Hz (spec 25b u 0.40-1.00)]
57.47-57.53 s  WARN SNAP  shot 25b  diff 1.95 = 6.3 x 0.31 (median before)  [intended: shot 25b: sob-laugh, hips at 4 Hz (spec 25b u 0.40-1.00)]
60.90-61.07 s  WARN SNAP  shot 27  diff 13.76 = 32.1 x 0.43 (median before)  [OPEN]
60.90-61.00 s  WARN CUT_POP  shot cut@60.9  3 frames after the cut at 60.9 s: diff 7.03 = 17.9 x  [OPEN]
61.53-61.57 s  WARN SNAP  shot 27  diff 2.07 = 4.1 x 0.51 (median before)  [intended: shot 27: Nora's head whips to each wall in 5 frames (spec 27 u 0.35, 0.70, 1.0), fire-lift pulses u 0.3, 1.3]
61.83-61.87 s  WARN SNAP  shot 27  diff 2.18 = 5.0 x 0.44 (median before)  [intended: shot 27: Nora's head whips to each wall in 5 frames (spec 27 u 0.35, 0.70, 1.0), fire-lift pulses u 0.3, 1.3]
62.27-62.30 s  WARN SNAP  shot 27  diff 1.87 = 4.1 x 0.46 (median before)  [intended: shot 27: Nora's head whips to each wall in 5 frames (spec 27 u 0.35, 0.70, 1.0), fire-lift pulses u 0.3, 1.3]
71.97-72.17 s  WARN SNAP  shot 31a  diff 0.72 = 23.1 x 0.03 (median before)  [OPEN]
72.73-72.90 s  WARN SNAP  shot 31b  diff 2.98 = 16.9 x 0.18 (median before)  [OPEN]
73.43-73.47 s  WARN CUT_POP  shot cut@73.43  1 frame after the cut at 73.43 s: diff 2.86 = 3.8 x  [intended: hard cut to shot 32 (planned)]
74.13-74.17 s  WARN SNAP  shot 32  diff 3.53 = 4.7 x 0.76 (median before)  [intended: shot 32: right hand pulls the bow open, both hands start on the plait (spec 32 u 0.40-0.90)]
74.23-74.27 s  WARN SNAP  shot 32  diff 3.70 = 4.7 x 0.80 (median before)  [intended: shot 32: right hand pulls the bow open, both hands start on the plait (spec 32 u 0.40-0.90)]
74.30-74.33 s  WARN SNAP  shot 32  diff 4.29 = 5.2 x 0.82 (median before)  [intended: shot 32: right hand pulls the bow open, both hands start on the plait (spec 32 u 0.40-0.90)]
74.37-74.40 s  WARN SNAP  shot 32  diff 3.60 = 4.3 x 0.85 (median before)  [intended: shot 32: right hand pulls the bow open, both hands start on the plait (spec 32 u 0.40-0.90)]
75.23-75.27 s  WARN CUT_POP  shot cut@75.5  7 frames before the cut at 75.5 s: diff 3.70 = 3.0 x  [OPEN]
75.60-75.67 s  WARN CUT_POP  shot cut@75.93  8 frames before the cut at 75.93 s: diff 2.92 = 3.5 x  [OPEN]
75.90-75.93 s  WARN SNAP  shot 33  diff 8.26 = 7.3 x 1.13 (median before)  [OPEN]
76.03-76.07 s  WARN SNAP  shot 33  diff 8.98 = 7.8 x 1.15 (median before)  [OPEN]
76.07-76.10 s  WARN CUT_POP  shot cut@75.93  5 frames after the cut at 75.93 s: diff 4.30 = 6.1 x  [OPEN]
77.73-77.77 s  WARN CUT_POP  shot cut@77.93  5 frames before the cut at 77.93 s: diff 3.63 = 2.8 x  [OPEN]
79.50-79.53 s  WARN SNAP  shot 34a  diff 3.78 = 4.0 x 0.94 (median before)  [intended: shot 34a: stroke lifts with a wrist turn back to the temple (spec 34a u 1.40-1.90)]
79.73-79.77 s  WARN CUT_POP  shot cut@79.9  4 frames before the cut at 79.9 s: diff 3.61 = 3.8 x  [intended: shot 34a: stroke lifts with a wrist turn back to the temple (spec 34a u 1.40-1.90)]
81.67-81.77 s  WARN CUT_POP  shot cut@81.8  1 frame before the cut at 81.8 s: diff 6.00 = 12.3 x  [OPEN]
81.73-81.83 s  WARN SNAP  shot 35a  diff 10.28 = 5.1 x 2.03 (median before)  [OPEN]
81.87-81.90 s  WARN SNAP  shot 35a  diff 15.27 = 4.3 x 3.58 (median before)  [OPEN]
83.97-84.00 s  WARN SNAP  shot 35b  diff 3.34 = 4.8 x 0.70 (median before)  [intended: shot 35b: Granny lifts the joined hands 5 cm (spec 35b u 1.35)]
84.07-84.10 s  WARN SNAP  shot 35b  diff 3.41 = 4.9 x 0.69 (median before)  [intended: shot 35b: Granny lifts the joined hands 5 cm (spec 35b u 1.35)]
84.07-84.10 s  WARN CUT_POP  shot cut@84.3  6 frames before the cut at 84.3 s: diff 3.41 = 4.9 x  [intended: shot 35b: Granny lifts the joined hands 5 cm (spec 35b u 1.35)]
84.13-84.17 s  WARN SNAP  shot 35b  diff 3.70 = 5.3 x 0.70 (median before)  [intended: shot 35b: Granny lifts the joined hands 5 cm (spec 35b u 1.35)]
84.13-84.17 s  WARN CUT_POP  shot cut@84.3  4 frames before the cut at 84.3 s: diff 3.70 = 5.3 x  [intended: shot 35b: Granny lifts the joined hands 5 cm (spec 35b u 1.35)]
84.23-84.27 s  WARN CUT_POP  shot cut@84.3  1 frame before the cut at 84.3 s: diff 3.19 = 4.6 x  [intended: shot 35b: Granny lifts the joined hands 5 cm (spec 35b u 1.35)]
87.00-87.07 s  WARN SNAP  shot 36  diff 3.37 = 4.7 x 0.72 (median before)  [intended: shot 36: 0.4 s eased key change to the rest pose (spec 36 c)]
89.43-89.70 s  WARN SNAP  shot 37  diff 4.97 = 4.7 x 1.05 (median before)  [intended: shot 37: her face slides sideways out of the pane (spec 37 u 0.30-1.20)]
91.00-91.30 s  WARN SNAP  shot 38a  diff 4.66 = 15.8 x 0.30 (median before)  [intended: shot 38a: head lifts (spec 38a u 0.60-1.00)]
95.10-96.97 s  WARN DEAD_HOLD  shot 39b  1.9 s with every diff < 0.4 (max 0.19)  [intended: shot 39b: held still on the comb, one sparkle, hairs stir (spec 39b)]
99.40-99.43 s  WARN CUT_POP  shot cut@99.63  6 frames before the cut at 99.63 s: diff 9.07 = 2.1 x  [OPEN]
99.77-99.87 s  WARN SNAP  shot 41  diff 2.44 = 5.9 x 0.42 (median before)  [intended: shot 41: feet slide in and stop (spec 41 u 0-0.30)]
101.37-103.73 s  WARN DEAD_HOLD  shot 42  2.4 s with every diff < 0.4 (max 0.28)  [intended: shot 42: far shape stays still, head turn only 20 deg at 220 px (spec 42)]
motioncheck: 100 findings (68 SNAP, 2 DEAD_HOLD, 30 CUT_POP) over 103.8 s, 59 shots, 6.8 s
```

## openingcheck (exit 0)

```
shot  1   0.00- 2.48 s (posted)  ok
shot  2   2.48- 4.86 s (posted)  ok
shot  3   4.86- 6.10 s (posted)  ok
shot  4   6.10- 7.62 s (posted)  ok
shot  5   7.62- 9.90 s (posted)  ok
shot  6   9.90-10.95 s (posted)  ok
openingcheck: PASS (0 flagged shot(s) in the first 10 s at 1.05x)
```
