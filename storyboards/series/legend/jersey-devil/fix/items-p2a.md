# p2a: fix items (triage.mjs; already-decided lines left out, repeats merged)

## Sol items (BLOCKING first)
- Sol 5 VISIBLE | 36.7-40.23 | S12, S13 | At the window the Devil's bright eyes stay nearly fixed through Mother's reach, so his change from menace to recognition is hard to read. His face is in the upper panes and Mother's is below. Give him a visible lid change or a small head withdrawal in response to her hand.
- Sol 6 VISIBLE | 41.53-42.53 | S14 | The girl looks cheerful through the shutter slam and warning, with a round speaking mouth that returns to a smile. Her face is centered in front of the shutter. Carry the alarm through the brows, eyes and jaw until the shutter is shut.
- Sol 12 VISIBLE | 41.45-41.95 | S14 | The girl's shutter arm switches from an extension on screen left to a raised hand on screen right, with a sleeve crossing her chest in between. Track the same hand on the shutter edge through one continuous closing arc.
- Sol 19 VISIBLE | 39.23-40.32 | S13 | Mother's reach becomes a held diagonal point below the window, then the girl's face appears at the cut without a clear look toward the hand. Keep Mother reaching toward a specific pane and give the girl an eye move that follows the reach.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN SNAP S12 - 36.73-36.83 s (near Sol 5): shot S12  diff 7.44 = 37.6 x 0.20 (median before)
- WARN SNAP S12 - 37.6-37.73 s (near Sol 5): shot S12  diff 7.32 = 25.8 x 0.28 (median before)
- WARN CUFF_GAP S13 mother.L#0 39.79-41.15 s (near Sol 5): shot S13  mother.L#0  glove 5.23 px from the cuff (limit 4)  (2 samples)
- WARN NECK_POP S13 mother#0 40.25-40.34 s (near Sol 5): shot S13  mother#0  neck base moves 290.43 px in 1/12 s (limit 60)  (2 samples)
- WARN SNAP S13 - 40.27-40.3 s (near Sol 5): shot S13  diff 22.53 = 92.5 x 0.24 (median before)
- WARN SNAP S13 - 40.57-40.6 s (near Sol 19): shot S13  diff 1.11 = 10.0 x 0.11 (median before)
- WARN CUT_TILT S14 girl 41.2-41.2 s (near Sol 12): cut S13 -> S14  girl  head tilt 85.38 -> 0 deg across the cut (limit 30)
- WARN ARM_POP S14 girl.L#0 41.22-41.22 s (near Sol 12): shot S14  girl.L#0  wrist moves 168.74 px in 1/12 s (limit 60)  (2 samples)
- WARN CUFF_GAP S14 mother.L#0 41.22-42.23 s (near Sol 6): shot S14  mother.L#0  glove 4.87 px from the cuff (limit 4)  (2 samples)
- WARN HAND_IN_FACE S14 girl.R#0 41.22-43.25 s (near Sol 6): shot S14  girl.R#0  grip inside mother's head (touch: { id: "mother" } when it is meant)  (3 samples)
- WARN HAND_POP S14 girl.L#0 41.22-41.22 s (near Sol 12): shot S14  girl.L#0  fingertip moves 251.92 px in 1/12 s (limit 70)  (1 sample)
- WARN SNAP S14 - 41.23-41.4 s (near Sol 6): shot S14  diff 3.22 = 22.0 x 0.15 (median before)

## Director items
- DIRECTOR F3 (p2a, shot 14) the girl at k 260 hides Mother and her face sits in the caption band: shoot 14 on the 13B framing
  (F-GBED): the girl kneels up on the bed at (360,352,36), k <= 130, near arm reaches R.shutterEdge and slams it; Mother
  under the quilt below her stays visible; L11 caption clear of both faces.
