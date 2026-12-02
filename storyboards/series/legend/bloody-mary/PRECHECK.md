# Pre-Sol check: out/legend-mary/draft4/bm-draft4.mp4

33 findings (scalecheck 0, framecheck 3, motioncheck 30, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 2 file(s)
```

## framecheck (exit 1)

```
6.80-9.30   FAIL FACE_EDGE     f0 face up to 26% outside the frame  [shot 4b]  intended: ECU of the reflection's eyes; the face is meant to fill and leave the frame
  8.20-9.30   FAIL FACE_EDGE     f1 face up to 57% outside the frame  [shot 5]  intended: over-the-shoulder head crop in the foreground; the cropped head is the framing
 34.90-34.90  FAIL FACE_EDGE     f2 face up to 55% outside the frame  [shot 13]  intended: Mia runs out of frame to the right past the hall mirror
framecheck storyboards/series/legend/bloody-mary/bm.mjs: 899 samples, 3 FAIL, 0 WARN -> FAIL
```

## motioncheck (exit 0)

```
5.47-5.50 s  WARN SNAP  shot 3  diff 2.29 = 4.0 x 0.57 (median before)  intended: the reflection's lag closes (it catches up with Mia)
9.73-9.77 s  WARN SNAP  shot 5b  diff 3.13 = 4.6 x 0.68 (median before)  intended: blink, then the gaze slides to the doorway (FIX 10)
14.83-15.00 s  WARN SNAP  shot 7  diff 11.61 = 8.4 x 1.39 (median before)  intended: the cut into 'earlier that night' with its 0.2 s flash (the render runs one frame behind the board)
18.93-19.00 s  WARN SNAP  shot 8  diff 0.99 = 8.1 x 0.12 (median before)  intended: Zoe starts her line from a still beat (small mouth moves on a calm shot)
19.17-19.23 s  WARN SNAP  shot 8  diff 1.09 = 5.4 x 0.20 (median before)  intended: Zoe starts her line from a still beat (small mouth moves on a calm shot)
19.23-21.53 s  WARN DEAD_HOLD  shot 8  2.3 s with every diff < 0.4 (max 0.40)  intended: Zoe's calm beat while she speaks (2.3 s, under the 2.5 s limit; mouth and blinks move)
22.23-22.27 s  WARN SNAP  shot 9  diff 5.06 = 7.6 x 0.67 (median before)  intended: she leans into the sink at 'No way'
24.50-24.67 s  WARN SNAP  shot 10  diff 2.50 = 4.3 x 0.59 (median before)  intended: she leans in at 'Bloody Mary'
28.70-28.83 s  WARN SNAP  shot 11b  diff 2.72 = 7.6 x 0.36 (median before)  intended: the candle flame turns blue, then goes out: the scare
31.07-31.10 s  WARN SNAP  shot 11b  diff 3.45 = 10.9 x 0.32 (median before)  intended: the candle flame turns blue, then goes out: the scare
31.07-31.17 s  WARN CUT_POP  shot cut@31.2  2 frames before the cut at 31.2 s: diff 5.59 = 16.2 x  intended: the candle goes out, then the hard cut
34.13-34.27 s  WARN SNAP  shot 13  diff 2.43 = 4.2 x 0.58 (median before)  intended: she bolts into the run (gait start)
42.60-42.77 s  WARN SNAP  shot 15c  diff 0.93 = 4.7 x 0.20 (median before)  intended: blink
46.50-46.60 s  WARN SNAP  shot 17  diff 5.63 = 6.3 x 0.89 (median before)  intended: the mirrors are covered with cloth one by one: scripted pops of the cloth and the frames
47.30-47.37 s  WARN CUT_POP  shot cut@47.4  1 frame before the cut at 47.4 s: diff 7.04 = 6.7 x  intended: the cloth lands on the second mirror at the cut
47.33-47.47 s  WARN SNAP  shot 17  diff 8.16 = 8.7 x 0.93 (median before)  intended: the mirrors are covered with cloth one by one: scripted pops of the cloth and the frames
48.13-48.27 s  WARN SNAP  shot 17  diff 5.90 = 6.3 x 0.93 (median before)  intended: the mirrors are covered with cloth one by one: scripted pops of the cloth and the frames
54.17-54.37 s  WARN SNAP  shot 19  diff 2.92 = 5.2 x 0.57 (median before)  intended: the blanket slides off the mirror: the scare
56.40-56.50 s  WARN CUT_POP  shot cut@56.4  2 frames after the cut at 56.4 s: diff 3.58 = 5.6 x  intended: hard cut into the reverse
56.43-56.50 s  WARN SNAP  shot 20  diff 3.58 = 5.9 x 0.61 (median before)  intended: hard cut into the reverse, Zoe recoils (0.25 s)
56.53-56.60 s  WARN SNAP  shot 20  diff 3.56 = 5.8 x 0.61 (median before)  intended: hard cut into the reverse, Zoe recoils (0.25 s)
56.53-56.63 s  WARN CUT_POP  shot cut@56.4  6 frames after the cut at 56.4 s: diff 3.56 = 5.6 x  intended: hard cut into the reverse
62.33-62.50 s  WARN SNAP  shot 22  diff 6.28 = 9.4 x 0.67 (median before)  intended: hard cut into Zoe's glasses, then her blink
64.53-64.77 s  WARN SNAP  shot 23  diff 1.45 = 8.8 x 0.16 (median before)  intended: the drawer opens, then slams shut
65.30-65.33 s  WARN SNAP  shot 23  diff 3.96 = 4.3 x 0.92 (median before)  intended: the drawer opens, then slams shut
66.50-66.70 s  WARN SNAP  shot 23  diff 9.22 = 23.0 x 0.40 (median before)  intended: the drawer opens, then slams shut
66.50-66.57 s  WARN CUT_POP  shot cut@66.6  1 frame before the cut at 66.6 s: diff 6.98 = 16.4 x  intended: the drawer slams: cut to the next shot
66.63-66.73 s  WARN CUT_POP  shot cut@66.63  1 frame after the cut at 66.63 s: diff 7.94 = 39.7 x  intended: the drawer slams: cut to the next shot
79.87-80.07 s  WARN SNAP  shot 26  diff 28.11 = 43.8 x 0.64 (median before)  intended: door slam to black
79.87-79.90 s  WARN CUT_POP  shot cut@79.93  1 frame before the cut at 79.93 s: diff 5.13 = 6.7 x  intended: door slam to black
motioncheck: 30 findings (22 SNAP, 1 DEAD_HOLD, 7 CUT_POP) over 89.1 s, 40 shots, 7.0 s
```

## openingcheck (exit 0)

```
shot  1   0.00- 1.71 s (posted)  ok
shot  2   1.71- 2.67 s (posted)  ok
shot  3   2.67- 4.48 s (posted)  ok
shot  4   4.48- 6.48 s (posted)  ok
shot  5   6.48- 7.81 s (posted)  ok
shot  6   7.81- 8.86 s (posted)  ok
shot  7   8.86-10.10 s (posted)  ok
openingcheck: PASS (0 flagged shot(s) in the first 10 s at 1.05x)
```
