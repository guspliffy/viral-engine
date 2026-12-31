# p1b: fix items (triage.mjs; already-decided lines left out, repeats merged)

## Sol items (BLOCKING first)
- Sol 1 VISIBLE | 7.03-8.08 | S3, S4 | The girl changes from a smile to a fixed round mouth, then keeps that same wide-eyed face as the Devil erupts inches away. Her face is at frame right beside the bundle. Lead with an eye dart toward the hoof, then add a flinch and a distinct recoil expression.
- Sol 2 VISIBLE | 8.67-9.75 | S4 | The girl's face ends up against the right border and behind the blue foreground edge during the held aftermath of the scare. Reframe the landing so both her reaction and the Devil's eyeline remain readable.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN CUT_GONE S3 bundle1 6.45-6.45 s: cut S02 -> S03  bundle1  held by girl.R before the cut, gone after it while that hand is still in frame (+1 more of the same)
- WARN CUT_NEW S3 bundle3 6.45-6.45 s: cut S02 -> S03  bundle3  appears in girl.R's hand after the cut; that hand was empty in frame before it (+1 more of the same)
- WARN FOOT_UP S3 girl.R#0 6.47-7.45 s (near Sol 1): shot S03  girl.R#0  ankle angle 30.2 deg: the toes point up the shin (limit 55)  (3 samples)
- WARN SNAP S3 - 6.73-6.77 s: shot S03  diff 0.94 = 4.3 x 0.22 (median before)
- WARN FOOT_SLIDE S3 girl.R#0 6.97-6.97 s (near Sol 1): shot S03  girl.R#0  planted foot slides 3.98 px along bed in 1/12 s (limit 3)  (1 sample)
- WARN CUT_GONE S4 bundle3 7.5-7.5 s (near Sol 1): cut S03 -> S04  bundle3  held by girl.R before the cut, gone after it while that hand is still in frame (+1 more of the same)
- WARN FOOT_UP S4 girl.R#0 7.52-9.8 s (near Sol 1): shot S04  girl.R#0  ankle angle 18.13 deg: the toes point up the shin (limit 55)  (3 samples)
- WARN CUT_POP S4 - 7.67-7.73 s (near Sol 1): shot cut@7.77  1 frame before the cut at 7.77 s: diff 7.07 = 6.3 x
- WARN NECK_POP S4 devil#0 7.69-8.44 s (near Sol 1): shot S04  devil#0  neck base moves 377.99 px in 1/12 s (limit 60)  (12 samples)
- WARN NECK_POP S4 girl#0 8.1-8.69 s (near Sol 1): shot S04  girl#0  neck base moves 205.97 px in 1/12 s (limit 60)  (10 samples)
- WARN SNAP S4 - 8.17-8.2 s (near Sol 1): shot S04  diff 44.92 = 4.2 x 10.62 (median before)
- WARN HEAD_TILT S4 girl#0 8.6-9.77 s (near Sol 2): shot S04  girl#0  head 0 deg, neck -57.85 deg: 57.85 deg apart (limit 40)  (15 samples)
- WARN FOOT_BACK S4 girl.R#0 8.66-9.8 s (near Sol 2): shot S04  girl.R#0  the foot points backwards (-0.41 along the facing)  (2 samples)
- WARN KNEE_BACK S4 girl.R#0 8.66-9.8 s (near Sol 2): shot S04  girl.R#0  knee 0.36 head heights behind the hip-ankle line (limit 0.1)  (2 samples)
- WARN ARM_POP S5 devil.R#0 9.87-11.52 s: shot S05  devil.R#0  wrist moves 209.74 px in 1/12 s (limit 60)  (6 samples) (+1 more of the same)
- WARN NECK_POP S5 devil#0 10.04-11.62 s: shot S05  devil#0  neck base moves 212.98 px in 1/12 s (limit 60)  (38 samples)
- WARN HAND_POP S5 devil.R#0 10.73-10.73 s: shot S05  devil.R#0  fingertip moves 140.37 px in 1/12 s (limit 70)  (1 sample) (+1 more of the same)
- WARN LEG_POP S5 devil.R#0 10.73-11.52 s: shot S05  devil.R#0  ankle moves 209.74 px in 1/12 s (limit 60)  (3 samples) (+1 more of the same)
- WARN SNAP S5 - 11.03-11.17 s: shot S05  diff 12.38 = 7.2 x 1.72 (median before)
- WARN SNAP S11 - 35.1-35.77 s: shot S11  diff 11.18 = 38.8 x 0.29 (median before) (+3 more of the same)
- WARN CUT_POP S11 - 35.3-35.73 s: shot cut@35.3  1 frame after the cut at 35.3 s: diff 3.61 = 15.2 x (+2 more of the same)

## Director items
- DIRECTOR openingcheck FAIL: posted 6.94-7.59 s (board ~7.5-8.2, S03/S04) reads the SAME picture as posted 6.02-6.94 (r 0.79-0.81). Keep the burst, but the camera/scale must change visibly between them (spec framing).
