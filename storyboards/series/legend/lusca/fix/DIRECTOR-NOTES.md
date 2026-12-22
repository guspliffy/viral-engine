# Director's notes on the design sheets (merged with DESIGN-CHECK.md into the one fix batch)
People (B4, peopleA.jpg): P1 boy: remove the outer lash flicks (reads as a made-up girl); calm brows slope inward (stern): make them level, soft. P2 back views (boy + Papa): the hair cap ends far too high, a big bare skin area at the nape: hair to the ear-lobe line, short nape only. P3 Papa's beard: as key-I8, short boxed beard (lower half of the jaw, 0.12 hh deep, cheeks free), not a full mask. P4 bare feet: skin tone + toes from k 90 up (they read as shoes).
Creature (K1, luscaB/C.jpg; hands, arms and crowd are at the sheet's level): C1 ankleGrip: the four fingers lie straight across the leg and stick out past it: they must curl round and go behind the far edge, thumb closed over from the other side (shot 27 is a hero close). C2 frame 0 crowd: 3-4 more thick arms at the hole mouth so it is full as in key-I1, wave shapes with more S. C3 eye: heavier folded lids as try1 (arms as folds, soft uneven rim), iris less lemon, warmer.
Boat (B3, boatA/B.jpg; hull, oars, bucket, lantern, rope good): T1 net heap reads as a stone: a loose draped net over the gunwale as key-I1 (open mesh, folds, fish seen through it, corks). T2 wrist loops sit on the forearm and are as thick as the arm: move onto the wrist (0.12 hh above the hand), rope there 0.05 k. T3 people stay upright when the boat pitches: b.sit needs the pitch (lean = 0.6 x pitch) for shots 5, 20.

## From B5 (moves), sheets movesA-C: accepted
- M1 rowSeat 3/4: before/after the row the hands rest on the knees while the oar ends float: rowing shots start INSIDE the row (t0 before the cut) or the oars are shipped.
- M2 kneelTo mid-point: papa elbow 80 px / knee 79 px pop: hide it by a cut or a slower T if it shows in shot 24-28 at k 220.
- M3 strike({ seated }) for the hack: 413 px ARM_POP + a FACE_CROSS: check the hack shot in the slice, keep the knife side away from the face.

## From S0b (shallows, shaft, split scenes), sheets sceneB-1/2/27
- B1 BLOCKING, shot 27 hero: the arm drops from the sky. It lives in the hole behind: it must come over the pale rim and ALONG THE SAND, small to large, into the ankle from the left. Frame lower: knees to feet, no belt, no torso (Papa cropped at mid thigh). Fingers wrap (C1).
- B2 BLOCKING, shot 20 (and every rim grab beside the hole): arms end blunt in the open shallows on the RIGHT. Give K.rim a root per hand (`roots`), all roots in the dark hole (left / behind the boat).
- B3 BLOCKING, feet read as brown shoes in 24, 27, 28, 29, 30 (P4): skin tone, toes, no sole edge.
- B4 BLOCKING, brows: boy looks angry in 36 and 37 (P1): `held`, `tender` = inner ends UP, no V.
- B5 wetLayer drips read as tears (24, 28, 29, 30, 35, 36): one drip from the hair/jaw, none under an eye.
- B6 31 and 35: closed fists around the rope/arm, no mitten; no face sliver at the frame edge (move the camera).
- B7 K.ankleGrip `rootDark`: no rectangle, fade along the arm.
- B8 shot 7: cleat position (513, 347) against the spec's (542, 590): lower the boat in that frame.
- B9 weight: use `lod` + `lighten` (scene-flat) for people in every scene; 22 at 667 KB is near the 700 cap: fewer wall arms behind the eye.
- Fine as it is: 13, 22A, 25, 32, 33B, 21.

## From S0a (boat scenes), sheets sceneA-1/2/frame0
- A1 BLOCKING, frame 0 and shots 1-3: the boy is drawn THROUGH the hull: shorts, thigh and a foot show in front of the planks and under water. Behind the near side: everything below the armpit; in front: only the near arm (sleeve + hand) over the gunwale, chest pressed on the rail.
- A2 BLOCKING, every sceneA frame: a grey-brown veil lies over all faces and hair (light pass covers the head as a flat patch; hair reads brown, eyes grey). sceneB heads are clean with the same cast. Head = full cast colours, then ONE rim light / one shadow side; hair stays near black.
- A3 BLOCKING, shots 1-3: faces inside or under the caption band: face centre y 640-760 in SPLIT/LINE; camera follows the swell half way.
- A4 shot 8A/11B boy over-shoulder: long white tube arm; shorter reach, hand on the rope, elbow bent.
- A5 5A luminance 20 %: lift to 27+.
- A6 stock tubes 150-190 cubics an edge: `slim` / `lod` in the composer is enough, no change in draw.mjs in this video.
