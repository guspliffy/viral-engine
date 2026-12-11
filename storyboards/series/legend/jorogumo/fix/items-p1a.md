# p1a: fix items (triage.mjs; already-decided lines left out, repeats merged)

## DIRECTOR items (decided HOW; do these first, BLOCKING on top)
- D1 BLOCKING S01 frame 0 (the hook image): the cliff shadow reads as a brown TREE. Before the shadow, draw a gold light area on the cliff: an ellipse at cs (FW.anchor(v,"cliffShadow")) rx 0.62 cs.w, ry 0.6 cs.h, radial #f0b060 (alpha .55 centre -> 0 edge); then joroShadow(..., { colour: "#120a18", opacity: 0.85 }). It must read at phone size as a dark woman with long hair + 8 legs on warm gold (check a 360 px wide still of 0.0 and 1.0).
- D2 pluckAt: the thread lib now takes an array (lib-root L3): keep [2.75, 3.55] etc.; check no NaN.
- Sol 1 (S02): yes: the loops cinch (wind) and the ankle slides 0.3 hh toward the pool BEFORE the sandal drifts. Sol 2 (S03): one lid flutter + shoulder slip 0.1 hh. Sol 3 (S04): the follow-cam stays; feet must plant (stance foot fixed on the path while the camera pans; check legcheck/contactcheck).

NOTE: the shared lib fix (embrace, lieSide, thread pluckAt arrays) is already in: a check item that no longer shows in your slicecheck is done.

## Sol items (BLOCKING first)
- Sol 1 VISIBLE | 2.55-4.88 | S2 | The sandal drifts off while the wrapped ankle stays planted at the ledge. The first tug barely registers. **Fix** Draw the coils cinching, then slide the ankle toward the pool before the sandal drifts away.
- Sol 2 MINOR | 4.95-6.28 | S3 | The sleeping face and shoulder hold almost the same pose through the spell close-up. **Fix** Give her one clear eyelid flutter and let her shoulder slip a little along the rock before she settles again.
- Sol 3 VISIBLE | 6.35-7.52 | S4 | Dad cycles his legs right beside the chopping block, so the run reads as running in place. **Fix** Plant each stance boot on the path and move his hips past the block toward the bank.

## Check items (fix each, or add an intended line with its why to the board's limb-warns file)
- WARN ARM_POP S3 girl.L#0 5.63-5.63 s (near Sol 2): shot S03  girl.L#0  elbow moves 114.02 px in 1/12 s (limit 60)  (1 sample)
- WARN SNAP S3 - 5.67-5.7 s (near Sol 2): shot S03  diff 2.17 = 6.1 x 0.36 (median before)
