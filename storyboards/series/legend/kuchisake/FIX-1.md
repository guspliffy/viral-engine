# FIX-1: the ONE fix pass (director read + limbgate + Sol round 1, merged; grouped by owner)
Sol's report: sol/r1/answer.md (FIX 30, 4 BLOCKING). Times: Sol gives POSTED seconds; the board runs at 1x =
posted x 1.08 (both are given below as "posted / 1x").
Rules: fix only your own file(s). No staging beyond what is written. One fix batch, then ONE gate run for your shots
(armcheck + legcheck --every 0.1 with KUCHI_PART set, facecheck, limbgate on the board) and return a 5-line report.
Wave A (libs) lands first; wave B (slices) starts after and uses the new lib options.

## Wave A: libs
### K2 stock (layers.mjs / child.mjs)
- A2.1 Sol 9/10/11: the yellow hat and red randoseru vanish in far shots (k < 40 cut-offs in layers.mjs lines 222-295)
  and in back views. Draw both down to k 12 as plain shapes (hat: flat yellow cap + brim; pack: red rounded box with
  the two straps from the front, flap from behind). Keep the sailor collar from k 25. Old presets byte-identical.
- A2.2 Sol 1: candyCheek must stay on the girl's OWN cheek (anatomical) when the yaw or facing flips; never mirror it
  to the other screen side because the view flipped.
- A2.3 Sol 6 (BLOCKING, shot 23 back-view run under the hat): a continuous neck from the back of the head to the
  collar (no gap of background between hair/hat and collar at any yaw 150-210).
### K1 creature (legend-kuchi-creature.mjs)
- A1.1 limbgate S22 48.56-50.90 posted: kneelPick FOOT_UP 16 deg (toes point up the shin). Rear foot toes tucked
  along the floor (ankle >= 60) or plantar flat. Re-run the kneel proof.
### K3 look/world (light)
- A3.1 Sol 27: the shot-1 street lamp (bulb, beam and ground pool) drops fully off at 0.12 and 0.35 posted. One
  shared intensity curve for bulb + beam + pool, floor 0.4 of full. Add an option for a short dip
  `dip: { t, dur, depth }` (deterministic) that the slices can call (p1b uses it).
### K6 box/lane (legend-kuchi-box.mjs lane)
- A6.1 Sol 26: the road light pools switch off while their edge is still on screen (48.73 / 50.69 posted): carry
  each pool past the lower frame edge before it is recycled far away.
- A6.2 Sol 6: give the lane a way to draw the near pools BEHIND the runner (split pools into a ground layer that the
  slice draws before people).
### K7 home (legend-kuchi-home.mjs)
- A7.1 Sol 25: the bright sill highlight (line ~190, add(1,...)) draws over the girl's legs and grandma's skirt:
  move the hard highlight under people (ground layer); spill stays on the floor.
- A7.2 Sol 17 / director: o.receiver "off" (cradle empty) for shot 19.
- A7.3 Sol 30: the pendant pull cord long enough to reach grandma's raised grip (o.pull length option).

## Wave B: slices (same owners as before)
### p1a (S01-03)
- D4: the bend still reads like a table: K1 bend arc, camera low 3/4, her mask lit and above the girl's head.
- Sol 1 (4.17-4.29 / 4.50-4.63): one cheek value through S03 (the girl's left), expression changes only eyes/mouth.
### p1b (S04-06)
- Sol 2 (6.37-7.18 / 6.88-7.75): pupils aim screen-left at the glove as it reaches her cheek; a separate glance
  away cues the escape.
- Sol 9: hat + pack in the first wide frame (A2.1 fixes the drop; check it holds through stand -> run).
- Sol 28 (9.15-9.26 / 9.88-10.00): the woman vanishes in one frame: use the K3 lamp dip (dip 0.25 s, depth 0.85)
  and clear her at the darkest frame.
### p1c (S07-09)
- Sol 8 (12.39-12.50 / 13.38-13.50): the head snaps back view -> profile: turn through 3/4 over 0.25 s led by a
  small shoulder shift.
- Sol 13 (14.12-15.63 / 15.25-16.88): a blade tip beside her mouth in the close-up; blade direction matches across
  the cut. D5: the woman's head ghosted at the left edge in S08: no opacity on her group; move her 60 px in.
- D6: S09 figures 20 % bigger.
### p1d (S10-12)
- Sol 7 (18.18-18.98 / 19.63-20.50): the glove takes the ear loop by 18.87 posted and the mask moves with the
  grip into the lowered pose over 0.2 s (no jump under the chin).
- Sol 4 (23.84 / 25.75): flinch on the closure: chin back, eyelids squeeze, 0.15 s.
- Sol 14: the closing tips register to the girl's mouth corner at 23.84 posted; the upper blade must not travel up
  over her cheek toward the eye; carry the withdrawal into S13's first frames (tell me the exit pose; p2a matches).
### p2a (S13-15)
- Sol 14 (cut side): S13 first frames start from p1d's shear withdrawal pose (no jump behind her back).
- Sol 5 + D8 (27.78-29.17 / 30.00-31.50): "Average...?" mouth: closed slit -> two distinct shapes over the word ->
  closed. Jaw cap 0.3 x talk (teeth only in faces 3.5-4.5 now).
### p2b (S16-18)
- Sol 29 (29.17-29.29 / 31.50-31.63): the mask jumps back onto her face at the cut: S16 uses the lowered-mask face
  (mouth uncovered) through the chase. G6: her fingertip inside the girl's head at 31.53 1x: stop 20 px short.
- Sol 15 (32.87-33.33 / 35.50-36.00): the girl's hand passes through the closed booth jamb: the door panel moves
  through the reach, her glove locked to the inside handle until the door seats. D6: S17 figures 20 % bigger.
- Sol 16 + 3 (34.49-36.11 / 37.25-39.00): raise her arm, glove around the pink receiver, mouthpiece toward her chin;
  alarmed face (inner brows up, tense mouth), an eye dart to the glass on "here".
### p2c (S19-21)
- Sol 17 BLOCKING + D9 (36.23-39.01 / 39.13-42.13): grandma holds a dark handset in her raised hand at her ear,
  the cord from the handset to the phone base below her jaw; set with o.receiver "off".
- G1 (42.16 1x): kuchi pose snap LEG_POP 186 px + ARM_POP: blend over >= 4 frames.
- Sol 18 (39.12-40.74 / 42.25-44.00): a narrow glass reflection drawn OVER her cheek and glove (face pressed on the pane).
- Sol 19 BLOCKING (41.79-42.71 / 45.13-46.13): the throw: clear arm extension, the candy fan starts at her glove,
  >= 2 sampled poses (>= 4 frames) before the pieces reach the road. Hat + pack in the booth wide (A2.1). D6: 20 % bigger.
### p2d (S22-24)
- G3 (48.56 1x): HAND_SNAP open -> pinch: blend over 3 frames while the hand slows.
- A6.2 / Sol 6 BLOCKING (47.22-53.13 / 51.00-57.38): draw the lane pools behind the runner; no light band across
  her neck. Hat + pack on the exit run (A2.1).
- G4 (57.52-61.17 1x): the pinch hand jumps 630 px each pick: leave and enter with motion (>= 5 frames each) or
  travel along the road.
- Sol 20 (56.02-56.25 / 60.50-60.75): one sprite per candy ground -> palm; the 7th commits once at landing.
- D7: sleeves read as long tubes: sleeve to the wrist with a cuff line.
### p3a (S25-27)
- Sol 12 (57.76-57.87 / 62.38-62.50): she enters through the lower edge already mid-stride (0.25 s travel).
- Sol 21 (60.77-61.11 / 65.63-66.00): grandma's glove on the bar at the wall, the bar locked to that grip until it slots.
- Sol 11: hat + pack in the interior wides (A2.1). D3: S26/S27 camera 20-25 % closer, warm grade 10 % down. D6: S25 20 % bigger.
### p3b (S28-30)
- D1 + Sol 24 (68.52-70.83 / 74.00-76.50): the door shadow is drawn UNDER S.paper and washes out. Draw it OVER the
  paper (S.back + S.paper + shadow + people), opacity 0.9, near-black blue #0b1022, k x1.5 (her head 5-10 % under the
  paper's top). Hold it half a door panel left of the girl during "One is missing", a clear head + shoulder outline,
  never merged with her head or the crossbar.
- Sol 30 (63.66-66.56 / 68.75-71.88): the room stays warm until the tug (~66.44 posted = 71.75 1x), then warm -> blue;
  grandma's raised hand grips the pull (A7.3).
- Sol 11: hat + pack (A2.1). D3: S29 camera 20-25 % closer.
### p3c (S31-34)
- D1: the shadow OVER the paper as in p3b, k x1.5; S31 brings it in frame (head + shears on the paper behind
  grandma); S33 its head/shears 0.25 paper width left of the girl, never covered by her.
- Sol 22 (74.19-74.89 / 80.13-80.88): the candy pinned to her thumb until it touches the track, then slides under.
- Sol 23 BLOCKING (75.35-75.69 / 81.38-81.75): no long cream strip: the pale thumb + glove front come out of the
  dark gap behind the candy and retract with it into the gap. D2: warm rim on the girl's hand, candy 1.5x.
- G5 (85.28-87.28 1x): grandma's planted feet slide 9-10 px: hold the feet, sway the pelvis only.
- Sol 25: sill highlight behind the figures (A7.1). D3: S33 closer.

## Intended (director triage -> board.limb-warns.txt)
S10/S11 unmask ARM_POP + HAND_POP (design timing); S20 43.08 HAND_IN_FACE (her own mask); S23/S25 CROSS (back-view
run, midline from behind); S03/S04/S32 HAND_EDGE + S32 HAND_POP (enter from the edge); S16 31.53 girl ARM_POP 61 px (run).

## Wave A results (use these in wave B)
- K3 (aca65d1): lamp dip: `KS.street(c, t, { view, shot, dip: { t, dur, depth } })`, t in the board's 1x time
  (p1b shot 5: dip { t: 9.85, dur: 0.25, depth: 0.85 }; clear the woman at t + dur/2). The L1 blink floor is now 0.4.
- K6 (ae17e91): pass `poolsUnder: true` to lane()/box(); draw `S.ground` right after S.back, BEFORE people.
- K7 (7aded2c): `home({ receiver: "off" })` (anchor at.phoneCord); `home({ cordLen: cm })` (anchor at.pullEnd; o.pull stays
  the pendant fade). `KH.gapSliver({ part: "hard" })` (slit, sill lines, candy) goes UNDER the people, `{ part: "spill" }`
  (light fan) may stay over them. p3b/p3c: switch from the one gapSliver over people to hard-under + spill-over.
- K2 (db97a8e): hat + randoseru drawn from k 12, collar from k 25; back-view neck closed. candyCheek is now ANATOMICAL:
  `cheek: "left" | "right"` is the girl's OWN cheek (it was a screen side). Every slice that passes cheek: check the
  bulge sits on the same screen side as in your current sheet for a front view; if not, swap the value. The candy is in
  the girl's LEFT cheek in the story (one side through the whole video, Sol 1).
