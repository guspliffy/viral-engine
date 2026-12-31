# p3a: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- Sol 23 BLOCKING S30: dad's boots plant: use walkTo/onSurface on the tatami (each stance boot fixed while his hips move over it toward the girl); FOOT_FLOAT/SLIDE 0.
- Sol 25 BLOCKING S30-31: keep the thread going up the corner to the ceiling corner (Departure 16), but the PULL must read: draw the black corner (cornerLayer "front" for her) so the dark edge covers her feet, then her shins, then her hips as she slides in; the line taut and straight into the dark.
- Sol 24 S30: her arms alternate a palm braced on the mat and a reaching hand (two cycles), elbows straighten as she loses grip.
- D17 S31: the axe blade meets the line at impact: his spot ~100 px to screen right (plan equivalent). Check GRIP_GAP S31 69.17-70.42 (axe 361 px from his R hand) = 0 and PROP_POP 0.
- D18 S31 71.62 pop: his L arm side fixed (take the side from the finished pose, not the moving target).
- D19 S33: grandma's raised L arm never passes through her own head: her spot 25 cm to the side away from the bead, reach to the bead from the side.
- Sol 26 S32: hold the dark 0.25 s more with her hand closing on the cord and pulling it down, THEN the light (shift the light-up later inside S32, not the cut).

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 23 BLOCKING | 66.75-69.08 | S30 | Dad's knees pump near the back wall while his boots hover or skate, so his scramble has little weight. **Fix** Plant each boot on a clear patch of floor and move his hips forward over each planted foot toward the girl.
- Sol 25 BLOCKING | 66.75-70.48 | S30, S31 | The ankle line leads up toward the ceiling, so the pull into the black corner barely reads before the rescue. **Fix** Aim the taut line into the corner at floor level and put the dark edge in front of her feet and then her hips as she slides in.
- Sol 24 VISIBLE | 66.75-69.08 | S30 | The girl slides feet first with both arms locked ahead of her, like a rigid cutout. **Fix** Alternate a palm braced on the mat and a reaching hand, then let the pull straighten her elbows when she loses her grip.
- Sol 26 MINOR | 71.75-71.92 | S32 | The room lights up before Grandma's pull on the cord is readable. **Fix** Hold the dark pose long enough to show her hand close on the cord and pull it down, then bring up the light.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN DEAD_HOLD S30 - 67.53-69.07 s (near Sol 23): shot S30  1.5 s with every diff < 0.4 (max 0.39)
- WARN GRIP_GAP S31 - 69.17-70.42 s (near Sol 25): shot S31  joro-axe  grip 360.99 px from dad.R's hand (limit 8)  (6 samples)
- WARN PROP_POP S31 - 69.17-70.17 s (near Sol 25): shot S31  joro-axe  moves 335.16 px in 1/12 s (limit 80; free: "<why>" when it flies)  (6 samples)
- WARN SNAP S31 - 70.23-70.57 s (near Sol 25): shot S31  diff 5.11 = 30.8 x 0.17 (median before) (+1 more of the same)
- WARN HEAD_TILT S31 dad#0 70.25-70.42 s (near Sol 25): shot S31  dad#0  head 0 deg, neck -46.22 deg: 46.22 deg apart (limit 40)  (3 samples)
- WARN NECK_POP S31 girl#0 70.5-70.59 s (near Sol 25): shot S31  girl#0  neck base moves 458.97 px in 1/12 s (limit 60)  (2 samples)
- WARN ARM_POP S31 girl.L#0 71.62-71.62 s: shot S31  girl.L#0  wrist moves 86.31 px in 1/12 s (limit 60)  (2 samples) (+1 more of the same)
- WARN ARM_POP S31 dad.L#0 71.62-71.62 s: shot S31  dad.L#0  elbow moves 174.88 px in 1/12 s (limit 60)  (2 samples)
- WARN HAND_POP S31 girl.L#0 71.62-71.62 s: shot S31  girl.L#0  fingertip moves 89.79 px in 1/12 s (limit 70)  (1 sample) (+1 more of the same)
- WARN HAND_POP S31 dad.L#0 71.62-71.62 s: shot S31  dad.L#0  fingertip moves 201.45 px in 1/12 s (limit 70)  (1 sample)
- WARN SNAP S32 - 71.87-71.97 s (near Sol 26): shot S32  diff 35.06 = 366.3 x 0.10 (median before)
- WARN SNAP S32 - 72.87-72.9 s: shot S32  diff 0.86 = 7.7 x 0.11 (median before)
- WARN HAND_IN_FACE S32 girl.R#0 73.5-73.5 s: shot S32  girl.R#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (1 sample)
- WARN DEAD_HOLD S33 - 73.6-76.1 s: shot S33  2.5 s with every diff < 0.4 (max 0.07)
