# Last fix pass on draft 2 (director, 4 Dec ~05:00 Berlin). Draft 2 = out/legend-changeling/d2/cg-d2.mp4 (farm 497f662),
# precheck out/legend-changeling/d2/PRECHECK.md, WAS/NOW proofs out/legend-changeling/d2/proof-p<n>/. Times 1x.
# Never move shot starts, voice starts (cg-mix.mjs AT) or DUR. Then the final render goes to Jonny.

1. 11a (31.46-33.66, cg-p1): the changeling's face is a flat WHITE DISC (frillFront). DO: drop frillFront in 11a; draw the
   smooth grey sleeping "disguise" face (the same face 11b uses before the eye flash), eyes closed, bonnet as normal.
2. FACE_EDGE FAIL 10a 29.90-30.40 (93 % out) and 11a 32.80-33.60 (71 % out), cg-p1: camera (cx/cy/z) so the mother's whole
   head is inside the frame; re-run framecheck until both are gone.
3. 26 (cg-p3) LOOK FIRST 82.00-82.23 diff 33: the seated -> stretched leap pose swaps in one frame. DO: in-betweens over
   >= 0.25 s (crouch -> rise -> stretch), eased. FACE_EDGE 82.70-82.80 (it leaps past the lens, 0.1 s): mark intended.
4. 31 (cg-p3) 98.2-99.9: the arm that opens the half-door bends BEHIND her back. DO: the near arm (frame-right side of her
   body) reaches to the door edge in front of/beside her body, elbow down; no arm behind the back.
5. 22b (cg-p2) ARM_POP 221 px + HAND_POP 210 px at 66.72 (release): after letting go the hand eases back down over 0.4 s;
   the open scissors stay visible lying in the coals after the release.
6. Ease these one-frame pops (in-betweens, no snap): HAND_POP 21a 60.75 wise woman's finger (209 px, cg-p2); ARM_POP 22a 64.87
   (cg-p2); HAND_POP 27 85.22 (cg-p3); NECK_POP 10a 29.57-29.90 (162 px, cg-p1).
7. contactcheck HELD_NO_HAND 11a scissors 31.48-32.23 (cg-p1): draw the holding hand or attach the scissors to the drawn hand.
