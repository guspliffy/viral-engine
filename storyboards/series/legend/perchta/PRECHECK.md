# Pre-Sol check: out/legend-perchta/pe-draft2.mp4

70 findings (scalecheck 0, framecheck 3, motioncheck 67, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 4 file(s)
```

## framecheck (exit 1)

```
17.60-20.10  FAIL FACE_EDGE     f1 face up to 85% outside the frame  [shot 7]  intended: over Mama's shoulder framing
 54.80-55.90  FAIL CAPTION_FACE  caption L13 over f0's face (up to 46 px in)  [shot 15]
 54.80-55.90  FAIL CAPTION_FACE  caption L13 over f1's face (up to 6 px in)  [shot 15]
framecheck storyboards/series/legend/perchta/pe.mjs: 922 samples, 3 FAIL, 0 WARN -> FAIL
```

## motioncheck (exit 0)

```
5.67-5.70 s  WARN SNAP  shot 3  diff 47.86 = 319.7 x 0.15 (median before)  intended: planned hard cut
5.80-6.07 s  WARN SNAP  shot 3  diff 4.74 = 4.4 x 1.07 (median before)
7.03-7.20 s  WARN SNAP  shot 4  diff 2.14 = 5.4 x 0.40 (median before)
12.13-12.20 s  WARN SNAP  shot 6  diff 1.29 = 4.2 x 0.31 (median before)
12.27-12.30 s  WARN SNAP  shot 6  diff 1.31 = 4.1 x 0.32 (median before)
12.77-12.80 s  WARN SNAP  shot 6  diff 43.99 = 158.4 x 0.28 (median before)  intended: planned hard cut
15.47-15.50 s  WARN SNAP  shot 7  diff 5.82 = 13.6 x 0.43 (median before)
15.90-15.93 s  WARN SNAP  shot 7  diff 7.50 = 12.7 x 0.59 (median before)
16.27-16.30 s  WARN SNAP  shot 7  diff 7.59 = 15.0 x 0.51 (median before)
16.60-16.63 s  WARN SNAP  shot 7  diff 7.48 = 10.4 x 0.72 (median before)
16.97-17.00 s  WARN SNAP  shot 7  diff 7.76 = 13.5 x 0.57 (median before)
17.57-17.60 s  WARN SNAP  shot 7  diff 62.83 = 110.1 x 0.57 (median before)  intended: planned hard cut
19.10-19.37 s  WARN SNAP  shot 7  diff 2.56 = 10.3 x 0.25 (median before)
22.20-22.23 s  WARN SNAP  shot 8  diff 16.42 = 29.6 x 0.55 (median before)
22.53-22.57 s  WARN CUT_POP  shot cut@22.6  1 frame before the cut at 22.6 s: diff 1.47 = 2.6 x
22.57-22.60 s  WARN SNAP  shot 8  diff 66.63 = 127.5 x 0.52 (median before)  intended: planned hard cut
25.43-27.57 s  WARN DEAD_HOLD  shot 9  2.1 s with every diff < 0.4 (max 0.24)  intended: shot 9 licked-bowl holds
27.57-27.60 s  WARN SNAP  shot 9  diff 8.98 = 44.8 x 0.20 (median before)
27.60-29.77 s  WARN DEAD_HOLD  shot 9  2.2 s with every diff < 0.4 (max 0.31)  intended: shot 9 licked-bowl holds
29.77-29.80 s  WARN SNAP  shot 9  diff 8.29 = 57.2 x 0.14 (median before)
31.37-31.40 s  WARN SNAP  shot 9  diff 63.26 = 177.1 x 0.36 (median before)  intended: planned hard cut
37.23-37.27 s  WARN SNAP  shot 10  diff 58.31 = 40.4 x 1.44 (median before)  intended: planned hard cut
39.87-39.90 s  WARN CUT_POP  shot cut@39.87  1 frame after the cut at 39.87 s: diff 1.10 = 3.1 x
40.00-40.03 s  WARN CUT_POP  shot cut@39.87  5 frames after the cut at 39.87 s: diff 1.08 = 3.0 x
40.07-40.10 s  WARN CUT_POP  shot cut@39.87  7 frames after the cut at 39.87 s: diff 1.27 = 3.5 x
41.87-41.90 s  WARN SNAP  shot 11  diff 3.00 = 8.1 x 0.37 (median before)
42.27-42.33 s  WARN CUT_POP  shot cut@42.57  7 frames before the cut at 42.57 s: diff 1.36 = 3.7 x
42.40-42.43 s  WARN CUT_POP  shot cut@42.57  4 frames before the cut at 42.57 s: diff 1.36 = 3.7 x
42.47-42.50 s  WARN CUT_POP  shot cut@42.57  2 frames before the cut at 42.57 s: diff 1.25 = 3.4 x
42.53-42.57 s  WARN SNAP  shot 11  diff 63.80 = 171.6 x 0.37 (median before)
43.43-43.47 s  WARN SNAP  shot 12  diff 2.22 = 7.9 x 0.28 (median before)
44.60-44.63 s  WARN SNAP  shot 12  diff 3.39 = 4.7 x 0.72 (median before)
45.17-45.20 s  WARN SNAP  shot 12  diff 1.67 = 4.3 x 0.39 (median before)
47.80-47.90 s  WARN SNAP  shot 13  diff 1.77 = 6.4 x 0.28 (median before)
47.93-48.03 s  WARN SNAP  shot 13  diff 1.52 = 5.4 x 0.28 (median before)
49.60-49.87 s  WARN SNAP  shot 13  diff 9.07 = 16.5 x 0.55 (median before)
56.47-56.50 s  WARN SNAP  shot 16  diff 2.12 = 5.8 x 0.37 (median before)
58.13-58.17 s  WARN SNAP  shot 16  diff 27.19 = 79.6 x 0.34 (median before)
59.37-59.40 s  WARN SNAP  shot 16  diff 3.99 = 4.5 x 0.88 (median before)
59.93-59.97 s  WARN SNAP  shot 16  diff 32.16 = 33.5 x 0.96 (median before)
62.77-62.80 s  WARN SNAP  shot 17  diff 24.75 = 8624.3 x 0.00 (median before)
63.13-63.23 s  WARN SNAP  shot 17  diff 50.37 = 3941.8 x 0.01 (median before)
63.27-63.40 s  WARN SNAP  shot 17  diff 0.50 = 27.7 x 0.02 (median before)
64.83-64.87 s  WARN CUT_POP  shot cut@64.9  1 frame before the cut at 64.9 s: diff 1.08 = 2.3 x
64.87-64.90 s  WARN SNAP  shot 18  diff 23.39 = 43.6 x 0.54 (median before)
64.93-65.17 s  WARN SNAP  shot 18  diff 5.05 = 4.7 x 1.08 (median before)
65.33-65.37 s  WARN SNAP  shot 18  diff 46.42 = 11.4 x 4.06 (median before)
66.40-66.43 s  WARN CUT_POP  shot cut@66.57  4 frames before the cut at 66.57 s: diff 1.15 = 3.8 x
66.53-66.57 s  WARN SNAP  shot 18  diff 33.19 = 127.2 x 0.26 (median before)
67.13-67.17 s  WARN SNAP  shot 18  diff 43.05 = 132.6 x 0.32 (median before)
68.77-68.80 s  WARN SNAP  shot 18  diff 2.94 = 14.8 x 0.20 (median before)
69.10-69.37 s  WARN SNAP  shot 18  diff 1.40 = 5.5 x 0.26 (median before)
73.13-73.40 s  WARN SNAP  shot 19  diff 47.58 = 115.1 x 0.41 (median before)
73.37-73.43 s  WARN CUT_POP  shot cut@73.37  1 frame after the cut at 73.37 s: diff 6.91 = 21.2 x
73.97-74.23 s  WARN SNAP  shot 19  diff 7.69 = 24.5 x 0.31 (median before)
75.03-75.23 s  WARN SNAP  shot 19  diff 2.16 = 6.4 x 0.34 (median before)
75.37-75.40 s  WARN SNAP  shot 19  diff 38.95 = 52.5 x 0.74 (median before)
75.93-75.97 s  WARN SNAP  shot 19  diff 46.01 = 156.4 x 0.29 (median before)
76.23-76.50 s  WARN SNAP  shot 19  diff 2.25 = 89.0 x 0.03 (median before)
77.13-77.17 s  WARN SNAP  shot 19  diff 45.70 = 36.2 x 1.26 (median before)
78.33-78.37 s  WARN SNAP  shot 19  diff 6.75 = 4.7 x 1.44 (median before)
80.90-80.93 s  WARN CUT_POP  shot cut@81.17  7 frames before the cut at 81.17 s: diff 1.11 = 2.2 x
81.00-81.03 s  WARN CUT_POP  shot cut@81.17  4 frames before the cut at 81.17 s: diff 1.11 = 2.2 x
82.63-82.67 s  WARN SNAP  shot 21  diff 49.93 = 103.2 x 0.48 (median before)
82.67-84.27 s  WARN DEAD_HOLD  shot 21  1.6 s with every diff < 0.4 (max 0.30)
89.60-89.77 s  WARN SNAP  shot 22  diff 3.12 = 16.9 x 0.19 (median before)
89.77-92.00 s  WARN DEAD_HOLD  shot 22  2.2 s with every diff < 0.4 (max 0.14)
motioncheck: 67 findings (51 SNAP, 4 DEAD_HOLD, 12 CUT_POP) over 92.1 s, 22 shots, 8.6 s
```

## openingcheck (exit 0)

```
shot  1   0.00- 2.19 s (posted)  ok
shot  2   2.19- 4.29 s (posted)  ok
shot  3   4.29- 5.43 s (posted)  ok
shot  4   5.43- 6.67 s (posted)  ok
shot  5   6.67- 8.86 s (posted)  ok
shot  6   8.86-10.76 s (posted)  ok
openingcheck: PASS (0 flagged shot(s) in the first 10 s at 1.05x)
```
