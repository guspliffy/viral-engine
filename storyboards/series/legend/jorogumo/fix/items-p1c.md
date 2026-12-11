# p1c: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- D8 S11A heads off frame: use F-GRAB (Departure 20) reframed on the pair's heads (560, 900), scale so the girl's head k ~200 (not F-LOW).
- Embrace: lib-root fixed HAND_IN_FACE / FACE_CROSS / HEAD_TILT in the lib: re-check; an item that no longer shows is done.
- Sol 8 S09: the stump wood + roots lighter (#a5734a fresh wood, roots #6b4a32), its path runs BEHIND the pair (draw order: stump before the pair while it passes them) into the falls.
- Sol 9 S10: two uneven breaths (shoulders/chest 0.04 hh, 1.1 s and 0.8 s) then settle.
- Sol 10 S09-S11: one look: the bank/trees in S10 use the same th / dawn as 9 and 11 (match the purple; no ochre ground).
- Sol 11 S12: carry both two planted steps down the path toward the frame edge (walk / embrace walk). Sol 12 S12: cut in a close (0.6 s) on the red sandal on open water + the pale hand closing and pulling it under, inside S12's time (reframe on the sandal, k sandal >= 60 px).

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 8 VISIBLE | 15.68-16.52 | S9 | The stump blends into the bank, then its coils sweep across the pair's silhouette, making the uprooting hard to follow. **Fix** Lighten the fresh wood and roots and move the stump along a clear path behind the pair and into the falling water.
- Sol 9 VISIBLE | 17.5-19.17 | S10 | The pair holds a frozen pose for the whole recovery beat while the falls keep moving. **Fix** Add a couple of uneven breaths through their shoulders and chests, then let them settle.
- Sol 10 VISIBLE | 17.5-19.25 | S9, S10, S11 | The purple bank turns bright ochre for one angle and returns to purple as the same moment continues. **Fix** Match the ground and tree lighting across the three angles.
- Sol 11 VISIBLE | 21.45-23.78 | S12 | Dad holds the girl at the same spot on the bank throughout the sampled wide shot. Their departure never reads. **Fix** Carry both figures down the path on two planted steps and toward the edge of frame.
- Sol 12 VISIBLE | 21.45-23.78 | S12 | The pale hand taking the floating sandal is too hard to pick out before the cut to dawn. **Fix** Cut to the red sandal against open water and show the hand close on it and pull it under.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN HAND_IN_FACE S9 girl.R#0 15.37-17.45 s (near Sol 8): shot S09  girl.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (3 samples)
- WARN CUT_POP S9 - 15.83-16.07 s (near Sol 8): shot cut@15.9  1 frame before the cut at 15.9 s: diff 4.00 = 6.1 x (+1 more of the same)
- WARN SNAP S9 - 15.83-16.07 s (near Sol 8): shot S09  diff 12.69 = 38.7 x 0.33 (median before)
- WARN SNAP S9 - 17.03-17.2 s: shot S09  diff 7.75 = 14.4 x 0.54 (median before)
- WARN HAND_IN_FACE S10 girl.R#0 17.52-19.2 s (near Sol 9): shot S10  girl.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (3 samples)
- WARN HAND_IN_FACE S11 girl.R#0 19.27-20.34 s (near Sol 10): shot S11  girl.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (2 samples)
- WARN HEAD_TILT S11 dad#0 19.6-20.52 s: shot S11  dad#0  head 0 deg, neck 45.75 deg: 45.75 deg apart (limit 40)  (12 samples)
- WARN SNAP S11 - 20.53-20.8 s: shot S11  diff 38.38 = 18023.0 x 0.00 (median before)
- WARN HEAD_TILT S12 girl#0 21.64-23.8 s (near Sol 11): shot S12  girl#0  head 8 deg, neck -40.32 deg: 48.32 deg apart (limit 40)  (27 samples)
