# p3c: fix items (triage.mjs; already-decided lines left out, repeats merged)

## Sol items (BLOCKING first)
- Sol 11 BLOCKING | 77.4-81.48 | S29 | The Devil's visible eye already reads as a glowing slit at lower left and no distinct opening or look to camera reads before black. Keep the lid visibly closed in the hold, then give the opening and gaze change enough screen time to register.
- Sol 10 VISIBLE | 69.62-73.1 | S25, S26 | The Devil's long jaw is almost still through the scream and its change into a newborn cry. The tear reads in the upper close-up, but the mouth gives little cue to the break. Animate the jaw and throat through the transition and add a small change in the girl's braced pose beneath him.
- Sol 16 VISIBLE | 75.83-76.5 | S28 | The blanket travels as a flat panel across the Devil's muzzle and Mother's face before their contact is clear. The wrap is at frame left and partly cropped. Anchor the cloth to Mother's hands and let it fold around the muzzle as she guides the head into her lap.
- Sol 17 VISIBLE | 77.4-81.48 | S29 | The closing composition cuts off much of the Devil's head and leaves the girl's horseshoe unreadable at frame left. Mother's arm changes position in short bursts without a clear rocking motion. Reframe the group and carry a small shared rocking arc through Mother, the head and the blanket.
- Sol 23 VISIBLE | 81.48-81.57 | S29 | The final image cuts to black in one sampled interval, leaving the intended final gaze without a readable hold. At the end of the board, hold the eye beat before cutting to black and check its placement in the posted edit.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN CUT_GONE S26 jd 71.1-71.1 s (near Sol 10): cut S25 -> S26  jd-horseshoe~  held by girl.R before the cut, gone after it while that hand is still in frame
- WARN CUT_NEW S26 shoe 71.1-71.1 s (near Sol 10): cut S25 -> S26  shoe~  appears in girl.R's hand after the cut; that hand was empty in frame before it
- WARN HAND_IN_FACE S26 girl.L#0 71.12-73.15 s (near Sol 10): shot S26  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples) (+1 more of the same)
- WARN HAND_IN_FACE S27 girl.L#0 73.22-74.95 s: shot S27  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (3 samples) (+1 more of the same)
- WARN SNAP S27 - 73.87-74.17 s: shot S27  diff 44.49 = 2420.8 x 0.02 (median before) (+1 more of the same)
- WARN HAND_IN_FACE S28 girl.L#0 75.02-77.35 s (near Sol 16): shot S28  girl.L#0  fingertip inside devil's head (touch: { id: "devil" } when it is meant)  (1 sample) (+1 more of the same)
- WARN CUT_POP S28 - 75.9-75.93 s (near Sol 16): shot cut@75.97  1 frame before the cut at 75.97 s: diff 1.84 = 3.3 x
- WARN SNAP S28 - 75.9-76.17 s (near Sol 16): shot S28  diff 26.45 = 62.6 x 0.42 (median before)
- WARN HEAD_POP S28 devil#0 76.35-76.6 s (near Sol 16): shot S28  devil#0  head jumps 73.23 px in 1/12 s while the neck base moves 1.59 px (limit 45)  (6 samples)
- WARN HAND_IN_FACE S29 girl.R#0 77.42-79.84 s (near Sol 11): shot S29  girl.R#0  fingertip inside mother's head (touch: { id: "mother" } when it is meant)  (2 samples)
- WARN SNAP S29 - 77.77-77.8 s (near Sol 11): shot S29  diff 2.47 = 5.5 x 0.45 (median before)
- WARN SNAP S29 - 79.73-79.77 s (near Sol 11): shot S29  diff 2.80 = 5.1 x 0.55 (median before)
- WARN SNAP S29 - 81.57-81.6 s (near Sol 11): shot S29  diff 97.46 = 239.8 x 0.41 (median before)

## Director items
- DIRECTOR S29 (Sol 11 + 23 BLOCKING): his eye stays SHUT (st.eye 'shut', no ember glow showing) through the hold, then opens on the girl with >= 0.8 s of open eye before black; black at board 81.60 stays. Use J.eyeOpen / st.eye { lid } of the lib, no lib edit.
