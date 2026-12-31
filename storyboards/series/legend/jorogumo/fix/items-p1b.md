# p1b: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- D3 S05/S06/S08A: he kneels ON her and his arms cross her face. His kneel point = rockEdge + [-45, +55, 0] (beside her shoulder, land side); his L reach comes from below her face to her wrist. facecheck 0 on 5, 6, 8A. Sol 14-style: his boot/knee never over her body.
- D4 S05: her legs IN the water to the knees (sink 0.8 -> 1 under FW.waterLine with explicit y0). Sol 4: the axe slides over a clear rock edge (not behind him), splash rings held 0.3 s at the plop.
- D5 S07 (key I4 close): reframe(F-GAP, 2.0, FW.ANCHORS.gap, (540, 900)): face k ~180. Sol 6: the strands go in front only outside her face band; her hands alternate high grip / low pull (joroSpin pull phase visible), the strand follows the gripping hand.
- Sol 5 S06: on each tug his shoulders pitch toward the pool (lean +12 deg over 3 f, back over 0.3 s), knee fixed, line straight at full stretch.
- D6 S08B 13.83 pop: the R hand follows the wrap only on FRONT arcs; behind the stump it holds the last front point (hidden by draw order).
- D7 S08C + Sol 7 BLOCKING: his kneel point = ankle + [-35, +40, 0] (along her shins); L hand on the ankle (gap 0); the loops wind 1 -> 0 by 14.95 and the free end lies 0.5 hh clear of her ankle before the cut (15.35).

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 7 BLOCKING | 14.52-15.18 | S8 | The loops are still around the girl's ankle in the last sampled frame before the stump takes the load. **Fix** Show Dad peel the last loop over her heel and leave a clear gap between the thread and her bare ankle before cutting.
- Sol 4 VISIBLE | 7.65-9.32 | S5 | The axe is visible by Dad's side early in the shot, then its fall into the pool is lost in the rescue. **Fix** Give the axe a clear slide over an unobstructed edge of the rock and hold a splash where it enters.
- Sol 5 VISIBLE | 9.45-10.62 | S6 | The thread's three counter-tugs read as small hand gestures with almost no weight shift. **Fix** Keep his planted knee fixed and pitch his shoulders toward the pool on each tug, with the line straightening at full stretch.
- Sol 6 VISIBLE | 10.85-12.18 | S7 | The strands move in front of Jorogumo while her hands hold almost the same pose, obscuring who is pulling. **Fix** Alternate a high grip and a low pull, with the strand following the gripping hand on each stroke.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN SNAP S5 - 8-8.2 s (near Sol 4): shot S05  diff 6.79 = 6.4 x 1.07 (median before)
- WARN NECK_POP S5 dad#0 8.17-8.42 s (near Sol 4): shot S05  dad#0  neck base moves 102.01 px in 1/12 s (limit 60)  (4 samples)
- WARN SNAP S6 - 9.57-9.63 s (near Sol 5): shot S06  diff 5.41 = 5.7 x 0.94 (median before)
- WARN SNAP S6 - 10.03-10.1 s (near Sol 5): shot S06  diff 5.17 = 5.8 x 0.89 (median before)
- WARN SNAP S6 - 10.47-10.57 s (near Sol 5): shot S06  diff 7.94 = 8.4 x 0.94 (median before)
- WARN NECK_POP S8 dad#0 12.95-14.45 s (near Sol 7): shot S08  dad#0  neck base moves 427.84 px in 1/12 s (limit 60)  (4 samples)
- WARN SNAP S8 - 12.97-13.13 s: shot S08  diff 34.88 = 107.3 x 0.33 (median before) (+1 more of the same)
- WARN ARM_POP S8 dad.R#0 13.83-13.83 s: shot S08  dad.R#0  wrist moves 206.26 px in 1/12 s (limit 60)  (2 samples)
- WARN HAND_POP S8 dad.R#0 13.83-13.83 s: shot S08  dad.R#0  fingertip moves 318.62 px in 1/12 s (limit 70)  (1 sample)
- WARN SNAP S8 - 14.43-14.47 s (near Sol 7): shot S08  diff 35.12 = 46.7 x 0.75 (median before)
- FAIL CAPTION_FACE S8 - 14.5-14.9 s (near Sol 7): caption L03 over f1's face (up to 41 px in)  [shot S08]
