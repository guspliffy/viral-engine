# P1 findings (builder B-P1, 4 Dec, capped at ~124k; shots 1, 2a, 2b typed in tk-p1-wip.mjs = the start of tk-p1.mjs; move it back when 3-12 exist)
- tk.mjs K.hero = hHero (yaw 62, pitch 9, persp 70, rim lamp, 940 px, claws y 1560), pushed 384a094. K.frame0 already matched hFrame0.
- Shot 1 PASS: arm unfolds to the D3 pose, claw tip 45 px under the toe, caption x 700 y 1690 width 700.
- Shots 2a/2b OPEN: foot reads as a thin brown strip, eyes sit low in frame, hand small and ends far from the toe, pulled-up foot unverified.
- LIB: `asleep_foot` curl 1 ignores k ("k 0 -> 1 foot pulled up" does nothing): stand-in = R leg lerped to the L leg's tuck (people-lib fix wanted).
- TC.eyes blink is on the clock only: lid ellipse overlay. Shot 1 camera cx 400 clamps to 540 at z 1.0. Arm elbow 0-0.4 s scaled by the builder.
- Helpers in the file: faceOf, eyesLid, footPose, putFoot. Next builder: fix shot 2, then shots 3-12 (SHOT-SPEC lines 120-383), ~6 shots per builder.
