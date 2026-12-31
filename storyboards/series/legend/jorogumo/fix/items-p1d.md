# p1d: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- Sol 14 S15B: his boot/knee never over her robe: his kneel point 25 cm back on the bank (raise his lean to 25 to keep the reach), clear water between them; his fingers close on the handle as she lets go (holdProp hand-over at uB 0.80 stays < 4 px).
- Sol 13 S13: the pole angled away from his body, tip sweeps 1.2 m over the pool with a ripple trail (FW.rings at the tip).
- Sol 15 S16: the raised sandal 0.6 hh farther out against open water, red side toward camera (use D.strap; the props-lib sandal red: draw the strap/sole red #c8202a over the cream).
- Sol 16 S17: the leg tip surfaces behind her shoulder side, >= 1.5 hh clear of the axe head.

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 13 MINOR | 23.85-25.18 | S13 | Dad reads as standing and waiting at the bank. The bamboo pole's search motion is lost in the wide shot. **Fix** Angle the pole away from his silhouette and sweep its tip far enough to draw a ripple across the pool.
- Sol 14 VISIBLE | 29.68-30.35 | S15 | Dad's black boot sits across Jorogumo's robe in the handoff angle, making him look planted on her. **Fix** Plant his boot and knee on the bank, leave clear space around her robe, and show his fingers close on the axe handle as she releases it.
- Sol 15 VISIBLE | 31.05-34.55 | S16 | The raised sandal merges with the dark rock shape beside Jorogumo's hand. Its red strap barely reads at phone size. **Fix** Hold it by the strap a little farther out against clear water and turn the red side toward camera.
- Sol 16 VISIBLE | 34.98-35.82 | S17 | The spider leg breaks the surface beside Dad's axe head, briefly reading as an extension of the axe. **Fix** Surface the leg behind Jorogumo's shoulder and leave a clear gap between it and the blade.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN NECK_POP S14 joro#0 25.7-25.87 s: shot S14  joro#0  neck base moves 89.45 px in 1/12 s (limit 60)  (4 samples)
- WARN NECK_POP S15 joro#0 29.54-29.62 s (near Sol 14): shot S15  joro#0  neck base moves 240.64 px in 1/12 s (limit 60)  (2 samples)
- WARN SNAP S15 - 29.57-29.6 s (near Sol 14): shot S15  diff 23.69 = 26.9 x 0.88 (median before)
- WARN CUT_POP S16 - 30.4-30.43 s: shot cut@30.57  4 frames before the cut at 30.57 s: diff 1.10 = 2.4 x
- WARN NECK_POP S17 joro#0 35.09-35.42 s (near Sol 16): shot S17  joro#0  neck base moves 95.5 px in 1/12 s (limit 60)  (8 samples)
