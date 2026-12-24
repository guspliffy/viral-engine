# X1: the ONE fix pass (stage: fix). Two fixers: A = lane, bed, kitchen, circle; B = field, dawn, hug, old hands
The director looked at the whole film (sheets /tmp/sc-f/f-00..12.jpg at 3 fps, enlarged e1/e2/e3-00.jpg). The film is very good; only these real faults are fixed. Nothing else is restyled.
Look at your frames first: `node tools/svg2d/film.mjs CLIP/board.mjs /tmp/sc-x<a|b>/n --at 12.9,15.6 --w 460 --cols 4`.
**A**
1. S05/S06 (12.9, 15.6): his sack hand is a curled fist beside his cheek that reads as a giant EAR. Hand lower on the chest side, closed on a visible dark strap / the sack's neck, no swirl; clear of the face.
2. S07A (16.8-18.3): his feet read as shoes. Bare, toes visible, wet mud to the ankle, lighter than the floor; it is a clue.
3. S16 (45.45-45.6): the little light crosses sit on the closed lids. They live in the iris only: hidden with the lid.
4. S18A (48.55-50.2): while she draws round the circle she turns her back and becomes a FACELESS head with her front clothes on (49.05, 49.17, 49.3). She must never pass the back: draw the near half of the circle in two sweeps facing us (left to right, then right to left, line getting thick), or cut. Head always with a face or as a clean back of the head with hair only.
5. S18B (50.4-51.5) and S21 B-D: the leg is a straight tube cut by the frame. Give it a calf and shin line and, at the top edge, the red hem of her skirt (S18B at least).
6. S28 (82.4-85.2): hanging rain drops are lovely, but none may overlap the cross, hands or faces (at 82.7 one sits in the wax like an eye).
7. S24A (67.8-69.5): her left arm at the flour is a loose cuff and a pointing hand; connect it: a visible sleeve from under the shawl to the hand.
**B**
8. S10B (29.6-30.9): her arms are loose stumps outside boxy sleeves. Upper arm goes down from the shoulder under the shawl, elbow slightly bent, fists beside the hips, joined at every frame; angry stamp stays.
9. S22B (62.6-63.9): a thin straight seam line runs down from the collar; the mist cuts her forearm hard at the elbow; the near arm is too big for her. Mist behind her or below the waist, arm in proportion.
10. S23A (63.95-66.25): a brown stick hangs between his legs at 64.17 and his arms are ape-long. Natural length: one hand on his knee, one propped on the grass near his hip.
11. S23B (66.3-67.7): his feet must be BARE and muddy with toes (they read as shoes, right after "Why am I barefoot?"); at 66.4-66.75 he is a face without an eye: turn him to a real profile with eye and surprised mouth, or fully from behind with hair only; at 66.75 her far hand floats over his head with no arm: hide it or show the sleeve; the loose stub of his far arm at the right goes.
12. S30A end + S30C (93.4, 95.3-97.0): the two hands shake each other while the cross floats behind them. Her hand is round the shaft, his closes over hers, the cross stands IN their hands, in front of the bodies, as in S30B.
13. S30 (91.6-97): snow lies on the branches in the top corners as crossing white blades. Only thin caps on the upper side of thick branches.
**Both**: the gates: /tmp/sc-f/limb.txt and head.txt. For every finding of your shots (A: S01-S09, S11-S19, S21, S24-S29; B: S10, S20, S22, S23, S30): fixed, or looked at IN THE PICTURE and written as one line `intended <shot> <KIND> <owner> <why>` into CLIP/limb-warns-<A|B>.txt (format in tools/svg2d/limbgate.mjs header; the shot id is S05). A cut inside a shot makes a POP: say so. The dead have no necks (one cloth): NECK_* on dead is meant.
Shared libs: keep every signature, do not change other views (all scenes use them). Frames <= 700 KB (S30 was 703).
DONE WHEN: every fault looked at after the fix, at 460 px, in motion at 12 fps where it moves; one round. After-sheet to the project sheets folder as fix-<A|B>-1.jpg. Commit your own paths, never push. Report <= 120 words: number by number fixed / still weak.
