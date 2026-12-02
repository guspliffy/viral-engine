# Pre-Sol check: out/legend-mary/draft3b/bm-draft3b.mp4

8 findings (scalecheck 0, framecheck 2, motioncheck 6, openingcheck 0). Fix each, or add "intended: <why>" to its line; the intended ones go into the Sol prompt as known.

## scalecheck (exit 0)

```
scalecheck: 0 scale() call(s) rounded to 0.1 in 2 file(s)
```

## framecheck (exit 1)

```
6.80-9.30   FAIL FACE_EDGE     f0 face up to 24% outside the frame  [shot 4b]  intended: ECU of the reflection's eyes; the face is meant to fill and leave the frame
  8.20-9.30   FAIL FACE_EDGE     f1 face up to 57% outside the frame  [shot 5]  intended: over-the-shoulder head crop in the foreground; the cropped head is the framing
framecheck storyboards/series/legend/bloody-mary/bm.mjs: 898 samples, 2 FAIL, 0 WARN -> FAIL
```

## motioncheck (exit 0)

```
54.13-54.23 s  WARN SNAP  shot 19  diff 2.60 = 5.3 x 0.49 (median before)  intended: the blanket slides off the mirror: the scare
54.27-54.33 s  WARN SNAP  shot 19  diff 2.61 = 4.6 x 0.57 (median before)  intended: the blanket slides off the mirror: the scare
62.33-62.37 s  WARN SNAP  shot 22  diff 1.01 = 4.5 x 0.22 (median before)  intended: blink
79.73-79.97 s  WARN SNAP  shot 26  diff 34.45 = 47.5 x 0.72 (median before)  intended: door slam to black
79.73-79.77 s  WARN CUT_POP  shot cut@79.8  1 frame before the cut at 79.8 s: diff 2.85 = 3.4 x  intended: door slam to black
84.00-84.03 s  WARN SNAP  shot 28  diff 5.94 = 5.0 x 1.20 (median before)  intended: phone buzz
motioncheck: 6 findings (5 SNAP, 0 DEAD_HOLD, 1 CUT_POP) over 89.0 s, 40 shots, 7.6 s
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
