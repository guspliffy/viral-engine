# p2b: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- D12 BLOCKING S23B + S24: the futon sleepers read as standing cocoons: futonLie view "above34" in every view that looks down the room (H-FUTONS, H-HIGH, H-UP); "feet" only with the camera at the foot end at floor height. They must read as people lying under quilts.
- D13 S23A: the axe lies by his pillow (pillow plan point + [40, 0, 0]) inside the pan.
- D14 S24 NECK_POP: sitDur 14 -> 18 f.
- Sol 20 S22: the shoji gap is a narrow slit at the track (panel bottom on the track, gap <= 0.3 hh wide); the sandal stays flat as it is pulled through.
- Sol 21 S25: the axe across his lap; a clear chin drop + shoulder slump into sleep (head pitch -25 over 10 f, then rests on the haft).

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 20 VISIBLE | 48.83-50.67 | S22 | The bright space under the barred shoji reads as a door raised well off the track. **Fix** Lower the panels to a narrow slit and keep the sandal flat as the thread pulls it through.
- Sol 21 VISIBLE | 58.1-61.2 | S25, S26 | Dad carries almost the same upright guard pose into the next night. His head dropping onto the axe is missing at phone size. **Fix** Set the axe across his lap and give him a clear chin drop and shoulder slump into sleep.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN SNAP S22 - 48.87-49.47 s (near Sol 20): shot S22  diff 23.77 = 2760.1 x 0.01 (median before) (+1 more of the same)
- WARN SNAP S23 - 52.43-52.47 s: shot S23  diff 31.94 = 177.7 x 0.18 (median before)
- WARN DEAD_HOLD S23 - 52.47-54.47 s: shot S23  2.0 s with every diff < 0.4 (max 0.14)
- WARN SNAP S24 - 54.73-54.87 s: shot S24  diff 1.49 = 51.5 x 0.03 (median before)
- WARN NECK_POP S24 gran#0 54.9-55.07 s: shot S24  gran#0  neck base moves 76.59 px in 1/12 s (limit 60)  (4 samples)
- WARN DEAD_HOLD S24 - 55.2-58 s: shot S24  2.8 s with every diff < 0.4 (max 0.25)
