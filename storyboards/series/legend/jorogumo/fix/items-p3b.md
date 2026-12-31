# p3b: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- Lib-root note: S34 calls reachTo after embrace(): call the new export embraceHeads(s, F, K) AFTER reachTo (HEAD_TILT 42 -> <= 35).
- Sol 27 S34: a bright drop (#dff2ff, 0.08 hh) falls against his dark cuff, lands on his WRIST (lift her foot 0.2 hh off the floor in 34A so the sole is above his wrist, or lower his wrist to just under her foot: pick the one that keeps contactcheck 0), then he brushes that wrist down his trouser leg.
- Sol 28 S36: his free hand makes one slow pass over the top of her hair (1.0 s) before the cut to grandma.
- Sol 29 S36 -> S38: the black corner shape stays on the same patch of wall across the cuts (same JH corner plan, same cornerLayer).
- NECK_POP gran 84.50 at the cut 36 -> 37: write an intended line only if it is exactly the cut frame; else fix.

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 27 VISIBLE | 76.65-77.98 | S34 | The foot insert shows the red sandal, but the drop landing on Dad's wrist and his wipe are missing at phone size. **Fix** Put a bright falling drop against his dark cuff, land it on the wrist, and brush that wrist down his trouser leg.
- Sol 28 MINOR | 81.85-84.35 | S36 | Dad holds the same pose through his admission, so the reassuring stroke of her hair is missing. **Fix** Give his free hand one slow pass over the top of her hair before the cut to Grandma.
- Sol 29 VISIBLE | 84.52-87.15 | S36, S38 | The large black shape beside Grandma disappears when the same wall returns in the wider angle. **Fix** Hold the shape on the same patch of wall across the cuts, or show it receding before the wide.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN HEAD_TILT S34 dad#0 76.67-79 s (near Sol 27): shot S34  dad#0  head 0 deg, neck 42.02 deg: 42.02 deg apart (limit 40)  (29 samples)
- WARN SNAP S34 - 78.13-78.17 s (near Sol 27): shot S34  diff 36.62 = 3547.0 x 0.01 (median before)
- FAIL FACE_EDGE S35 - 79.1-81.8 s: f0 face up to 76% outside the frame  [shot S35]
- WARN SNAP S35 - 79.13-79.27 s: shot S35  diff 1.11 = 12.4 x 0.09 (median before)
- WARN HEAD_TILT S35 dad#0 79.32-81.82 s: shot S35  dad#0  head -9 deg, neck 46.16 deg: 55.16 deg apart (limit 40)  (31 samples)
- WARN DEAD_HOLD S35 - 79.57-81.77 s: shot S35  2.2 s with every diff < 0.4 (max 0.18)
- WARN HEAD_TILT S36 girl#0 81.87-84.45 s (near Sol 28): shot S36  girl#0  head 22 deg, neck -71.14 deg: 93.14 deg apart (limit 40)  (32 samples)
- WARN DEAD_HOLD S36 - 81.9-84.47 s (near Sol 28): shot S36  2.6 s with every diff < 0.4 (max 0.29)
- WARN NECK_POP S36 gran#0 84.45-84.54 s (near Sol 28): shot S36  gran#0  neck base moves 448.16 px in 1/12 s (limit 60)  (2 samples)
- WARN SNAP S36 - 84.47-84.5 s (near Sol 28): shot S36  diff 73.91 = 690.5 x 0.11 (median before)
