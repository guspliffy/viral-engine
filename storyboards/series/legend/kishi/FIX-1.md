# Kishi board: the ONE fix pass (director, from the shot sheets, 10 Dec 2026)
Board T is now the KW.SHOT_T form ({ n: t0, END }): pass x.T to KW.light / KW.shotBeats (slices that skipped them: put them back).

## p3a (shots 19-22)
- F1 S20 Y-BETWEEN: her back hides him completely. Over-the-shoulder: camera moves to her left shoulder side so her head sits
  lower-left (centre x <= 300, cut by the frame edge is fine) and HIS face is clear right of her head, centre x 600-760, y 700-900.
- F2 S21-22 the peak is too small: his head is ~100 px wide. I6 peak = his head and the thrown hair fill the frame width
  (hair span >= 800 px), the girls small beyond him. Push in from S21's end (F up / camera nearer, his head centre y 760-900,
  never in y 200-640 while a caption shows). The S22 ARM_POP warns go away with the girls smaller; else slow their scream ramp.
- F3 S19: the beads are 10 px dots at his feet. Lower, nearer camera: the rolling beads >= 24 px each, his shins and feet in frame.

## p2b (shots 14-18)
- F4 S14: his face is hidden behind the girls' heads. Move him (or the camera) so his face is clear between/above them,
  face centre y 700-950 while a caption shows; the girls' backs stay in the lower frame.
- S16: sister x 48.27 accepted (her body off frame, her hand enters). S14/S16 ARM_POP warns: accepted only if the strip
  shows no visible snap; else slow the reach (u scale 0.7).

## p3c (shots 27-30)
- F5 S29: drop the 4.4x time-scaled A.turn (it pops his arms and knees). Use the stand pose and ramp the draw yaw 0 -> 180
  over u 0.4-1.6 (smooth), then hold his back to us; no walk (the cut to S30 at the gap carries "walks to the gap").
- F6 S28: the bar is not legible. A thick wooden bar across the planks (the room lib's R-BAR bar "across"), its full width
  in frame at y 950-1100; her hand rises from the frame bottom toward it and stops short; grandma's hand closes on her wrist.

## p2a (shots 10-13): REBUILD (the draft has everyone standing around the fire, shot 11 has no reach). This section WINS over SHOT-SPEC-P2 10-13.
Room lib spots (RM.room(...).at, each {x, y, k, head}): kStool (him seated), girlKneel, granny, grind, hearth. People: k = at.<spot>.k * 25.5 (stock hh).
Actions: him A.sit (held seated all of 10-13), grandma A.sit (held), girl A.kneel (held kneeling; NEVER standing in 10-13), sister stands.
Faces never centred in y 200-640 while a caption shows (x.face() each visible face). Threat per LK.shotThreat(n, u).
- S10 26.32-29.92 R-WIDE (fire .9): him seated on his stool at the wall, back to the wall, closed smile, hair swaying slowly (KC sway);
  girl kneeling at the grinding stone (prop at at.grind) between camera and him; grandma seated on her stool by the hearth with the spindle;
  sister standing beside grandma. All four readable: each person >= 330 px tall on screen (push the R-WIDE view in / lower cy if needed).
- S11 29.92-34.00 two framings.
  11a 29.92-31.90 R-WALL close on his head and hair against the wall: head centre y 900-1100, head >= 420 px tall; flame frozen
  (room still: true); hair sway slow (KC sway t*1.1, swayAmp 1.8), sweet front face, eyes half-lidded on the girl (look toward screen left).
  11b 31.90-34.00 medium side two-shot on the girl and sister, him at the right edge (his hair in frame): the girl (kneeling-height
  is fine, or standing beside him: her choice is the spec's "stands") does A.reach aimed at his hair, at half speed, and FREEZES with her
  hand 8-15 cm short of the hair at 33.0; the sister stands behind-left of her and does A.reach aimed at the girl's frozen wrist.
  SOLVE the sister's plan point by a grid search (any point inside the room, not limited to 15 cm) so her full-reach hand lands
  on the girl's wrist (gap <= 6 px), catch at 33.2, both hold still to 34.00. Draw the sister after the girl.
- S12 34.00-38.10 R-GRAN from the FRONT (camera turned so both faces show): grandma seated, 3/4 to camera; the sister standing at her
  shoulder, head bent to grandma's ear, mouth talk from x.talk("L12", t) (it is a whisper: talk x 0.5). Both faces y 700-1100.
- S13 38.10-43.61 three cuts. 13a 38.10-40.00 grandma close (head >= 400 px), her spindle hand still; warm light leaves her face
  (threat ramps up over the cut). 13b 40.00-41.80 the girl kneeling at the stone, close, her eyes turn to screen right (look +0.8).
  13c 41.80-43.61 R-WIDE as S10, slow push in on him: he smiles across the fire at them; his hair swells once (KC part up 0.15 and back
  over 0.8 s at 42.6); the girls and grandma still, looking at him.

## p1b (shots 5-9)
- F7 S5: his half face at the left edge reads as a cut-off mistake. Push/pan so his head is fully out of frame (arm, hand and gourd
  only; the hand enters from the left edge). The hand >= 160 px.
- F8 S7 "he left walking backwards": he must WALK BACKWARDS here (the beat of the line). Walk clip played in reverse
  (clip time = C - u, C = any phase that starts on a contact pose), his body/yaw facing the girl and the fire, his feet moving away
  from her toward the gate (plan from his spot to the gap over the shot, ~25 cm/s), smiling. Feet stay on the ground line
  (legcheck 0); keep the moon. People in this wide >= 280 px tall (push the view in if needed).
- S6 the people are ~140 px: push the view so he and the girl are >= 280 px tall while he says "Goodnight".
- S6 girl yaw +60 rise looks bent: use yaw 0 while she rises, then turn.

## p1a (shots 1-4)
- F9 S2: the sister is hidden behind his torso/arm. Move her (plan point) or the view so her whole head and shoulders are clear right of
  his reaching arm, her face >= 70 px wide, and her face not in y 200-640.
- S2 ARM_POP on his reach (134 px/frame): slow the reach ramp (clip time x 0.7) unless the strip shows no snap.

## p3b (shots 23-26): RESTAGE (the jaws never show; grandma's back fills 25-26). This section WINS over SHOT-SPEC-P3 23-26.
The legend: he chases WALKING BACKWARDS, his back face (the hyena) leading. KC at yaw 90 draws no back face: use yaw 180 (hyena face to
camera) whenever the jaws show.
- S23 75.10-77.50 Y-RUN pushed in: the two girls run toward the camera / the house (people >= 420 px tall, run clip), Kishi behind them
  at yaw 180 (hyena face to camera, state 3, jaws open and snapping: KC jaw 0.4 -> 1 -> 0.4 at 76.2 and 77.0), hair thrown wide,
  closing in (his screen size grows 1.0 -> 1.3 over the shot). Feet out of frame if his slide looks wrong (frame his hips up).
- S24 77.50-80.26 close: the girl runs past screen left to right (or toward camera), the hyena jaws big behind her shoulder
  (head >= 500 px). At word("L25","caught") the jaws close: the prop `wrap` "caught" hangs from the jaws, her wrap switches to "torn",
  she runs on out of frame; the jaws hold the cloth to the end, eyes on camera. Never a person entering from off frame mid-action.
- S25 80.26-82.84 R-DOOR from inside, the door and the bar centred and clear: grandma at screen left in profile (yaw +90 toward
  the door), the two girls at screen right just inside, facing camera, scared (fear). Grandma's reach; the bar swings lean -> across
  in 4 frames at the slam (half shake); the door crack light behind.
- S26 82.84-84.84 the same view, slow push in: grandma turns to camera (yaw 0) between the girls, all three faces visible
  (faces y 700-1100), firelight breathing; no caption. Faces each >= 90 px wide.
