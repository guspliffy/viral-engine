# Design check of the parts together (F2, 24 Dec 2026)
Frames: `proof/combo.mjs` (18 framings, the draw orders and calls to start from), sheets combo-1, combo-2, combo-phone.
1. 24 TWIGS: the red cord lay over her whole face. DONE: `place("TWIGS", { eyes })` now draws the twigs, cord, feather and dust itself; the twigs stand apart at her eyes. No TL.broom there.
2. 14 EYE: Pesta's head covered the girl completely. DONE (order): the girl is drawn AFTER the eye; eye at k 1500, x 520, y 470.
3. 22 SWEEP: skirt and boots showed under the snow wall, the twigs were hidden behind it. DONE: `sweepOut` is cut at the wall's foot; the broom goes over the wall, black on white.
4. 23 STILL: the wall lay across her legs, a dead bird on her belly. DONE: plan k 200, seven new bird places, she stands before the remains of the wall.
5. 29 KNOT: the mother's second arm came out of the frame edge without a shoulder. DONE: elbow up, whole arm over the bed.
6. 32 SCREAM: the twigs covered the mother's mouth, her hand the girl's eye, the little girl was hidden. DONE: broom 90 px lower, plan heads of mum, boy, tot; pass `at: g.at.handR` and `hold: b.at.grip(0.3)`.
7. Sleepers (7, 14, 17): plain domes. DONE: three heads turned away, each with an ear, cheek edge and own hair; they breathe. 17: `mama` no longer smiles, her hand lies on the sheepskin.
8. 26 GIVE: no light source. DONE: a horn lantern hangs in the birch at the upper left. People `light: -1`, bundle `rim: -1`.
9. 20, 22, 23: the rock read as tiles; in 20 a bird stood on her leg. DONE: broken ledges; bird moved to 215, 1800.
10. 33 DOOR_B: brown and dusky beside the warm views. DONE: mood "dread" has warm pine and straw, a bright ice-blue door, lighter corners.
11. 15 SHADOW: the rake hung head up beside the bed. DONE (call): `view: "shadow", down: true`, it passes over the three shapes.
12. Birds wrote NaN paths while sitting. DONE (pe-grouse).
13. 33: the little girl's feet (905, 300) touch the mother's head. OPEN: DOORCAM feet x 905 -> 930 and mum x 760 -> 735 (F1's numbers); Pesta must stay visible to the left of her.
14. Size: 20 = 812 KB, 28 = 828 KB, 22 = 712 KB (at the stroke 840), limit 700. OPEN: do not run PE.compact twice over people (it breaks their ids). In 20 give the four far birds no `snow`; in 28 thin the people behind the table inside pe-home (dec 0 for k < 240).
15. 6 BOOK: the black twigs stand against her black shawl and are lost at phone size. OPEN: broom tips x 880 -> 960 in the plan, or a brighter fire rim on the twigs (`rimCol: M.rimW`).

DESIGN: FIX 3
