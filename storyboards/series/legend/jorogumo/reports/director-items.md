# Director items (one check pass, 11 Dec 2026, from the 10 slice sheets + builder reports). Each item: what + HOW (decided). Merged into items-<slice>.md.

## p1a
- D1 BLOCKING S01 (frame 0 = the hook image): the cliff shadow reads as a brown TREE (legs = branches), the cliff is not gold-lit.
  HOW: before the shadow draw a gold light area on the cliff: an ellipse at cs (FW.anchor v "cliffShadow") rx 0.62 cs.w, ry 0.6 cs.h,
  radial #f0b060 (a .55 centre -> 0 edge); then joroShadow(..., { colour: "#120a18", opacity: 0.85 }). It must read as a dark woman with
  long hair + 8 legs on warm gold at phone size (check a 360 px wide still of f0 and 1.0).
- D2 S01-S03 + p1a everywhere: TH.thread pluckAt takes ONE number: pass the latest struck twang time (p1a passes [2.75, 3.55] -> NaN).

## p1b
- D3 S05 / S06 / S08A: he kneels ON her body and his arms cross her face. HOW: his kneel point = rockEdge + [-45, +55, 0] (beside her
  shoulder on the land side, toward the camera); his L reach comes from below her face to her wrist. facecheck 0 on 5, 6, 8A.
- D4 S05: her legs must be IN the water to the knees (sink 0.8 -> 1 under FW.waterLine with explicit y0): check the 8.2 still.
- D5 S07 (key I4, "close"): reframe(F-GAP, 2.0, FW.ANCHORS.gap, (540, 900)) so her face + spinning hands fill the frame (face k ~180).
- D6 S08B 13.83 pop: the R hand follows the wrap point on FRONT arcs only; while the wrap is behind the stump the hand holds the last
  front point (hidden by the stump draw order). ARM/HAND_POP gone.
- D7 S08C: his kneel point slides along her shins (ankle + [-35, +40, 0]) so the L hand reaches the ankle (gap 0) and he never overlaps her hips.

## p1c
- D8 S11A heads off frame: use F-GRAB (Departure 20) reframed on the pair's heads: reframe(F-GRAB, s, pair head plan point, (560, 900)), s so
  the girl's head k ~200. Not F-LOW.

## p2a
- D9 S20 pop: STEP_20 = false again; instead his spot moves 60 cm toward her in ALL of 18-21 (constant spot, so no cut jump), reach lean 10.
- D10 S21 FACE_CROSS: grandma's spot 30 cm farther from the girl (plan), so her rest arm clears the girl's face. facecheck 0.
- D11 S18: confirm on a still that the door-gap tip (x 7640) clears her back.

## p2b
- D12 BLOCKING S23B + S24 (and p2c 26-27): the futon sleepers read as UPRIGHT COCOONS / standing bags. HOW: futonLie view "above34" in every
  view that looks down the room (H-FUTONS, H-HIGH, H-UP), "feet" only where the camera is at the foot end at floor height. They must read as
  people lying under quilts.
- D13 S23A: the axe is off frame: lay it by his pillow (pillow plan point + [40, 0, 0]) so it is in the pan.
- D14 S24 NECK_POP: sitDur 14 -> 18 f.

## p2c
- D15 BLOCKING S26-27: same as D12 (above34).
- D16 S28-29 NECK_SHORT: nod -18 -> -12.

## p3a
- D17 S31 axe head overshoots the line ~100 px at impact: his spot 100 px to screen right (plan equivalent), so the blade meets the line.
- D18 S31 71.62 pop: his L arm side fixed (take the side from the finished pose, never from the moving target).
- D19 S33 grandma's raised L arm passes through her own head: her spot 25 cm to the side away from the bead, reach to the bead from the side.

## p3c
- D20 BLOCKING S38 (the ending): the payoff face is too small and moved > 10 % from the calc. HOW: reframe V38 on her face plan point to
  (639, 949) with scale so her face k >= 190; her black eyes + held smile must read at phone size (check a 360 px still).
- D21 S39 shadow legs: joroShadow tatami { dir: toward screen lower-left (away from the bulb at x 107), long: 1.0, opacity 0.7, colour
  "#120a18" } so the 8 legs open round his shadow INSIDE the frame (not grass blades off the right edge).

## LIB-ROOT (ONE Opus builder, opus-rule: lib-root, high; owns stock/embrace.mjs, stock/lie.mjs, legend-joro-thread.mjs)
- L1 embrace (p1c 9-12, p3a 32, p3b 34-36, p3c 37-39): HAND_IN_FACE (her clutch fingertips inside her own head), FACE_CROSS (his R upper
  arm over her face; her forearm over her face), HEAD_TILT 45-55 deg (dad / girl, limit 40). Fix in the lib once; prove on proof/embrace
  + slicecheck of p1c, p3b, p3c.
- L2 lieSide: slide ~0.22 pops the top elbow 114 px (S03 5.63).
- L3 thread: pluckAt accepts an array (each time plucks) so callers can pass all twangs.
