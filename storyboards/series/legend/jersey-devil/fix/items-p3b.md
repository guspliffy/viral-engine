# p3b: fix items (triage.mjs; already-decided lines left out, repeats merged)

## Sol items (BLOCKING first)
- Sol 22 BLOCKING | 65.6-65.85 | S24 | Orange flames and warm hearth light reappear in the center just as the Devil enters, after Mother has extinguished the fire and the previous hearth view is blue. Start the impact on the dead-hearth lighting and let ash and steam carry the burst.
- Sol 10 VISIBLE | 69.62-73.1 | S25, S26 | The Devil's long jaw is almost still through the scream and its change into a newborn cry. The tear reads in the upper close-up, but the mouth gives little cue to the break. Animate the jaw and throat through the transition and add a small change in the girl's braced pose beneath him.
- Sol 15 VISIBLE | 67.35-68.6 | S24 | In the dark wide shot, the Devil mostly rises in place while Mother appears small and partly hidden beside him, so his step toward her open arms is hard to see. Give him a planted step out of the hearth and light their silhouettes enough to read the approach.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN ARM_POP S24 devil.L#0 65.62-67.13 s (near Sol 15): shot S24  devil.L#0  wrist moves 650.58 px in 1/12 s (limit 60)  (4 samples) (+1 more of the same)
- WARN HAND_POP S24 devil.L#0 65.62-67.13 s (near Sol 15): shot S24  devil.L#0  fingertip moves 650.58 px in 1/12 s (limit 70)  (2 samples) (+1 more of the same)
- WARN LEG_POP S24 devil.L#0 65.62-67.13 s (near Sol 15): shot S24  devil.L#0  ankle moves 650.58 px in 1/12 s (limit 60)  (3 samples) (+1 more of the same)
- WARN SNAP S24 - 65.63-65.8 s (near Sol 22): shot S24  diff 8.59 = 10.2 x 0.84 (median before)
- WARN NECK_POP S24 devil#0 65.7-67.29 s (near Sol 15): shot S24  devil#0  neck base moves 471.03 px in 1/12 s (limit 60)  (6 samples)
- WARN CUT_POP S24 - 65.73-65.77 s (near Sol 22): shot cut@65.73  1 frame after the cut at 65.73 s: diff 7.51 = 2.7 x
- WARN SNAP S24 - 67.33-67.37 s (near Sol 15): shot S24  diff 16.76 = 15.9 x 1.06 (median before)
- WARN FOOT_UP S24 mother.L#0 68.65-68.65 s (near Sol 15): shot S24  mother.L#0  ankle angle 14.85 deg: the toes point up the shin (limit 55)  (1 sample) (+1 more of the same)
- WARN FOOT_UP S25 mother.L#0 68.72-71.05 s (near Sol 10): shot S25  mother.L#0  ankle angle 14.84 deg: the toes point up the shin (limit 55)  (3 samples) (+1 more of the same)
- WARN GRIP_GAP S25 - 68.72-68.72 s: shot S25  jd-horseshoe~  grip 31.89 px from girl.R's hand (limit 8)  (1 sample)
- WARN FOOT_SLIDE S25 girl.L#0 69.47-69.47 s (near Sol 10): shot S25  girl.L#0  planted foot slides 14.58 px along floorG in 1/12 s (limit 3)  (1 sample) (+1 more of the same)
- WARN FOOT_SLIDE S25 mother.L#0 69.47-69.47 s (near Sol 10): shot S25  mother.L#0  planted foot slides 33.26 px along floorM in 1/12 s (limit 3)  (1 sample) (+1 more of the same)
- WARN SNAP S25 - 69.47-69.73 s (near Sol 10): shot S25  diff 39.55 = 134.7 x 0.29 (median before)
- WARN HAND_IN_FACE S25 devil.L#0 69.88-71.05 s (near Sol 10): shot S25  devil.L#0  fingertip inside girl's head (touch: { id: "girl" } when it is meant)  (2 samples) (+1 more of the same)
