# p3c: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- D20 BLOCKING S38 (the ending): reframe V38 on her face plan point to (639, 949) with a scale so her face k >= 190; her black eyes + held smile must read at phone size (check a 360 px still). Keep his back 3/4 and grandma + the dark corner in frame.
- D21 S39: joroShadow tatami { dir: toward screen lower-left (away from the bulb at x 107), long: 1.0, opacity 0.7, colour "#120a18" }: the 8 legs open round his shadow INSIDE the frame, never off the right edge or reading as grass.
- Sol 30 S39: bring more of the lamp shade into frame (reframe so the whole shade shows), it swings with the light pool, the cut to black lands at the end of a swing.
- Sol 29: the black corner shape on the same wall patch in 37-38 as in 36 (same corner plan/cornerLayer).

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 29 VISIBLE | 84.52-87.15 | S36, S38 | The large black shape beside Grandma disappears when the same wall returns in the wider angle. **Fix** Hold the shape on the same patch of wall across the cuts, or show it receding before the wide.
- Sol 30 MINOR | 89.45-92.78 | S39 | The cropped pendant rim holds still through the final dimming, so the last swing is missing. **Fix** Bring more of the shade into frame, swing it with the light pool, and cut to black at the end of the swing.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN HEAD_TILT S37 dad#0 85.57-87.07 s: shot S37  dad#0  head -9 deg, neck 46.16 deg: 55.16 deg apart (limit 40)  (19 samples)
- WARN HEAD_TILT S38 dad#0 87.17-89.42 s (near Sol 29): shot S38  dad#0  head -9 deg, neck 46.16 deg: 55.16 deg apart (limit 40)  (28 samples)
- WARN HEAD_TILT S39 dad#0 89.47-92.72 s (near Sol 30): shot S39  dad#0  head -9 deg, neck 39.43 deg: 48.43 deg apart (limit 40)  (40 samples)
- WARN CUT_POP S39 - 92.57-92.6 s (near Sol 30): shot cut@92.63  1 frame before the cut at 92.63 s: diff 1.88 = 5.6 x
- WARN SNAP S39 - 92.57-92.77 s (near Sol 30): shot S39  diff 99.57 = 469.5 x 0.21 (median before)
