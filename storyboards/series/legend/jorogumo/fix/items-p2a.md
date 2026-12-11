# p2a: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- D9 + Sol 18 BLOCKING S20: STEP_20 = false. Both people on the tatami BESIDE the table (never on it): move the girl and dad spots so the table edge is in front of their lower bodies (in ALL of 18-21, constant spots); dad's spot 60 cm closer to her than now so the reach lands without a step (lean 10). No pop at 42.89.
- D10 S21 FACE_CROSS: grandma's spot 30 cm farther from the girl; facecheck 0.
- Sol 17 S18: pan / pull back so dad's face is in frame (all three diners readable). D11: the door-gap tip (x 7640) clears her back (look at the 37.0 still).
- Sol 19 S21: after the thread retracts, all three chins tip toward the same point beside the lamp (head.pitch up 12 deg over 6 f, staggered 2 f).

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 18 BLOCKING | 41.3-44.3 | S20 | The girl appears to kneel on the dinner table, and Dad's boot and knee land among the bowls and teapot. **Fix** Move both rigs onto the tatami beside the table, put the table edge in front of their lower bodies, and stage his reach from that floor position.
- Sol 17 VISIBLE | 36.6-39.27 | S18 | The dinner wide leaves only a sliver of Dad's face at the left edge for the entire shot. **Fix** Shift the framing left or pull back enough to include his face and keep all three diners readable.
- Sol 19 MINOR | 46.5-47.33 | S21 | The thread withdraws while the family's shared look up barely registers in the wide shot. **Fix** Tip all three chins toward the same point beside the lamp just after the thread retracts.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN SNAP S19 - 40.53-40.57 s: shot S19  diff 42.90 = 179.4 x 0.24 (median before)
- WARN SNAP S20 - 42.73-43.07 s (near Sol 18): shot S20  diff 8.27 = 165.5 x 0.05 (median before)
- WARN CUT_POP S20 - 42.8-42.87 s (near Sol 18): shot cut@42.9  1 frame before the cut at 42.9 s: diff 5.55 = 27.8 x
- WARN NECK_POP S20 dad#0 42.82-43.15 s (near Sol 18): shot S20  dad#0  neck base moves 190.88 px in 1/12 s (limit 60)  (8 samples)
- WARN ARM_POP S20 dad.L#0 42.89-42.89 s (near Sol 18): shot S20  dad.L#0  elbow moves 201.99 px in 1/12 s (limit 60)  (2 samples) (+1 more of the same)
- WARN HAND_POP S20 dad.L#0 42.89-42.89 s (near Sol 18): shot S20  dad.L#0  fingertip moves 201.21 px in 1/12 s (limit 70)  (1 sample) (+1 more of the same)
- WARN LEG_POP S20 dad.L#0 42.89-42.89 s (near Sol 18): shot S20  dad.L#0  ankle moves 429.31 px in 1/12 s (limit 60)  (2 samples) (+1 more of the same)
