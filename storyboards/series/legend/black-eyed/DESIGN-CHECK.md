DESIGN: FIX 15

One check, fresh eyes, 21 Dec 2026 (task DC). 14 BLOCKING, 1 nice-to-have. Read against `design/ref/` and the full-size framings 1, 2, 4, 5A, 7, 10, 19A, 19B, 20A, 28A, 28B, 29, 34, 35, 36b, 36e.
**TRIED** = I typed the numbers into a scratch copy of the libs and rendered the framing: it works as written. **NOT TRIED** = my numbers, unrendered. No repo code was changed.
Every tried line as a diff: `/tmp/bek-dc/dc-lab.diff` (a lab patch: take the numbers, write it properly). Before / after pictures: `/tmp/bek-dc/ba1.jpg` (1, 10), `ba2.jpg` (5B, 34), `wJ.png` (1, 3B, 5A, 36e). /tmp can be cleared.
What is already good and stays: the two children's coats, frost hems, faces and scream; the door, bolt and phone; the blanket heap; scale of June, boy and girl; the fence and trees; the braid.

## Items, worst first

1. **BLOCKING · legend-bek-hall.mjs (`lightLayer`) + kit.mjs (`frame`) · all lamp shots (1, 3A, 4, 10, 22, 24, 25A).** A flat orange film (about #8e5f26, screen) covers the whole inside: the floor pool of a near lamp projects larger than the frame, and it is
   drawn over the door leaf and casings. So the green door goes olive (#75805e), the casing mustard, wall and dado one brown; the film ends in a straight line at the window. The keys have a clean green door against a warm wall.
   Do: skip a floor pool whose `fe.rx` >= 900 px; in `K.frame` draw `light(...)` right after `S.back` and before `O.heap`, `D.behind`, `W.frame`, `D.leaf`. Do the same in `K.closet`. Proof: 10 and 24: casing and sash the same green. TRIED (frame; closet not).
2. **BLOCKING · legend-bek-look.mjs + legend-bek-hall.mjs · 1, 5B, 22.** Wallpaper stripes are two near-equal oranges with brown leaves; key-I1 has cream against terracotta with green leaves.
   Do: `[calm, lamp]` only: wall `#c2714a, #a9573c`; wallStripe `#f0c68a, #e2ae74`; wallLeaf `#6f7440, #56663a`; snow and dark columns stay. In hall `AMB = 0.76 * (calm + lamp + snow) + 0.97 * dark` (was 0.34), else the wall far from a lamp turns mauve.
   Proof: 22 beside key-I4; mean luminance of 1 = 38 % (97 / 255). TRIED.
3. **BLOCKING · SHOT-SPEC-P1.md + proof/staging.mjs (cameras) · 1, 2, 3A, 3B, 4, 6.** The gap is not there: the camera at x -2 sees the door leaf THROUGH the gap, so the chain lies on green wood and half of it is behind June's nose; at 200 px wide nobody reads "a door open a hand wide".
   In 2 the casing post covers half the boy's face. Do: camera x 40, so we look past the leaf edge and the blue night fills the gap (yaw 90, pitch 0, cut as now):
   1 `C [40,-36,122] F 1750 cx 245 cy 900` · 3A `same C, F 1900 cx 235 cy 880` · 3B `same C, F 2600 cx -180 cy 880` · 4 `C [34,-36,112] F 1500 cx 130 cy 1000` · 6 `C [40,-36,122] F 1500 cx 330 cy 930`, June at (31,126), not (40,130) ·
   2 `C [68,8,122] yaw 122 F 1700 cx 430 cy 960`, boy at (-44,132), girl at (-24,88). Pushes keep their size (+6 %). Re-measure the spec's `head` numbers. Proof: 1 scaled to 200 px wide: gold plate, chain, gold plate on dark blue. TRIED (all start framings; not the pushes or June's push pose).
4. **BLOCKING · folklore/stock/child.mjs (`sideBraidHair`) · 1, 2, 3A, 7, 16 and every June profile; 9A, 10, 19A from behind.** In profile the far curtain of hair runs as a black-edged strip over the front of her face, across the eye to the nose, and a brown speck floats off her forehead.
   From behind her head is a box with a flat bottom edge.
   Do: `pf = |yaw| 45 -> 65 as 0 -> 1` (not from behind): cap `side` 0.06 -> -0.34 with pf, nape 0.30; the parting tick only below |yaw| 50. From behind, own outline: the upper half ellipse, then on each side (rx x 1.05, 0.10), (0.88, 0.24), (0.55, 0.36), (0.12 hh, 0.44): it runs to a point where the braid starts.
   Proof: siblings-faces row 2: nothing over the eye, no speck; 9A round head into the braid. TRIED.
5. **BLOCKING · folklore/stock/layers.mjs `drawLayered`: the rule goes into SLICES.md ("People") and proof/staging.mjs · 9A, 24, 27, 35, all June.** The staging draws with `drawStock`: no braid in front, no dino tail. No line in SLICES or the specs names `drawLayered`, so 13 builders can copy the gap.
   Do: write "June and Sam are drawn ONLY with `drawLayered`" and switch the staging. Proof: 35: his tail shows; 34: the braid lies on her shoulder. TRIED.
6. **BLOCKING · child.mjs (`tousledHair`) + legend-bek-world.mjs · 5B, 7, 8, 11, 24.** Sam is June's twin: same head, 82 % of her height (115 to 140 cm), a smooth bowl with three outlined leaves stuck on like horns, and from behind a zigzag edge over a bare band of skin.
   Do: remove the three front curls; five locks drawn BEHIND the cap so only tips show, `[x, y, dx, dy]` hh: (-.36,-.30,-.12,-.07) (-.18,-.47,-.12,-.10) (.04,-.50,-.07,-.13) (.20,-.46,.10,-.09) (.37,-.30,.12,-.02), half width .11. From behind: cap `backY` .22 -> .30, nape tips from y .26 to .40, so
   at most 0.08 hh of neck shows. `HH.sam` 23 -> 21.5 (77 % of June). Proof: 11: a small brother at first look; 24 from behind. TRIED except the nape values (.22 still showed skin) - NOT TRIED.
7. **BLOCKING · legend-bek-props.mjs (`cape`) · 5A, 5B, 7, 11.** The blanket closes all round and splits at the legs: it reads as patchwork pyjamas, his arm sticks out of a slit, and nobody sees a dinosaur before 15 s, which the ending needs.
   Do: default `cover` for cape `[0.86, 0.80, 0.74]` (was 1.14, 1.04, 0.78): open down the front, about 35 % of the width green suit with zip and at least one dinosaur. The closing hand holds the two edges at the chest. Proof: 5B, and 5A at phone size: red cloak, green boy. TRIED.
8. **BLOCKING · folklore/cast/black-eyed-frost.mjs (`handprint`) + legend-bek-door.mjs (`win`) + SHOT-SPEC-P1 shot 10 · 10, 10e.** The prints read as wheat ears: feathers for fingers, sprigs all round. Snow lumps and frost sit on the scream's chin, and the head is only 23 % of the frame width.
   Do: film opacity .42 -> .85; finger stroke .115 -> .108 k; NO ferns on fingers and halo 0 (ferns only in the palm); FING (x, y, angle, length) = (-.16,-.10,-112,.40) (-.06,-.17,-97,.50) (.05,-.17,-83,.47) (.15,-.10,-67,.38) thumb (.16,.10,-22,.34). In `win`: middle pane row no lumps, no corner frost;
   the other rows lumps 1.2-2.4 cm high (were 2.2-5.4). Camera of 10: start at `F 2700 cx 600 cy 960`, push to F 2900. Proof: 10 beside key-I4: four hands counted at 200 px. TRIED (not the end of the push).
9. **BLOCKING · legend-bek-door.mjs · 7, 9A, 10, 12, 23-26.** Snow scallops lie on the door head, window head and door leaf INSIDE the warm house: they look like cake icing. Do: draw the three lump rows (head casing at line 284, leaf top 324, window head 378) only when the camera is outside (`C[0] < 0`), and on the leaf only at open >= 45.
   Proof: 24, 26: clean green head boards. TRIED with all three rows off.
10. **BLOCKING · legend-bek-closet.mjs + legend-bek-look.mjs · 29, 31-34, 36.** Nine coats in a 78 cm row overlap so far that only blue sausages show; no collar, no warm colour. The stripes are milk-white and `dark()` lifts the blacks. key-I9 has red, green and ochre coats, fur collars and clean blue stripes.
    Do: `SROW` = four coats: fair coat1 (706,133) face -62 · toggle coat2 (731,131) face -58 · fair coat5 (756,130) face -60 · quilt coat4 (780,128) face -60, w 46-48, len 96-104. Dark column: coat2 `#8a2f52`, coat4 `#1f5a58`, coat5 `#8a5a3a`. Stripe colour `#6f9bff`; `dark()` a .20 -> .08.
    On a face stripes a .30 (body .50). Proof: 34: one fur collar beside her head, three coat colours, both eyes the clearest thing. Mean 35 % (89 / 255), above the 22 % floor. TRIED except a .30.
11. **BLOCKING · folklore/cast/black-eyed-moves.mjs (`holdHand`, `closetStand`, `lookUp36`) · 36b, 36e, 29.** In the last picture the girl looks straight ahead, not up at June. Her grip arm swings its elbow out over June's body: in 29 a black boxing glove lies on June's stomach.
    Do: 36 body yaw -38 (toward June, screen left), keep `up` -16, stripe a .50 across her eyes. Elbow always on the girl's own side: elbow x >= hand x + 20 px (screen right of the hand) in 29-36; upper arm hidden by the blanket in 36. Proof: 36e beside key-I9: black eyes point at June's face; 29: June's jumper uncovered.
    Yaw and stripe TRIED; elbow NOT TRIED.
12. **BLOCKING · SHOT-SPEC-P3.md (cameras) + legend-bek-closet.mjs (slit) · 30, 35, 35e.** Two flat blue boards fill 68 % of the frame, the opening is about 615 px high (y 645-1260) and cuts the boy's head off at the hair.
    Do: camera `C [717, 84, 109.4]` (was 722, 109.8), F and pitch as now: the opening becomes about 800 px, both walkers whole, the door frame and rug visible. In slit mode draw the upper board as one straight band across the frame: at this distance its near end is clipped into a slanted dark wedge. On both boards 6 grain lines
    (closetWoodL, 2 px, .45) and a 10 px moon edge `#6f9bff` at .5. Proof: 35: two whole figures hand in hand, his tail; 30 the same. Camera TRIED; board band and grain NOT TRIED.
13. **BLOCKING · legend-bek-door.mjs (`flakes`) + legend-bek-world.mjs (`PORCH.posts`) · 1, 2, 3A, 4, 15.** Outside is an empty blue slab with about ten dots; key-I1 has thick snow and a carved post. Do: flakes N `[60, 44, 22]` (28, 24, 18), radius `[3.2, 6, 10]` (2.2, 3.8, 7); a third post at `[-75, 330]`.
    Proof: 4: a post behind the boy, 20+ flakes on the sky. TRIED.
14. **BLOCKING · folklore/cast/black-eyed-rig.mjs (`dim`) · 29, 29e, 31, 33 and the hand in 28B.** The dim shape shows long hair strands: her secret is out 20 s early (spec CHECK [7] forbids hair lines). In 28B the hand is a dark knuckle block without a thumb.
    Do: at `dim` >= .9 no strand lines, no cloth lines, one fill `#232350`, outline `#14113a` 3 px, one edge light `#4a55a0` 3 px on the slat side. 28B: `dimHand` .3 -> .1, `curl` starts at .25, thumb on top, hand length 60 % of June's. Proof: 29 at 360 px: "somebody small", not "a girl with long hair". dimHand and curl TRIED, rest NOT TRIED.
15. nice-to-have · black-eyed-rig.mjs + slice code + legend-bek-world.mjs · 1, 2, 4, 5A. Star flakes land on eyes and cheeks (1: a star on the girl's eye). Do: snow crumbs on the boy's lashes off for the far eye above |yaw| 30; every slice passes all head boxes as `faces`, and the MID layer skips them too, not only the near one.
    In 5A June seems to stand on the boots: move `BOOTS` to (20,64) (24,54) (28,45). NOT TRIED.

## By owner file
| file | items |
|---|---|
| legend-bek-hall.mjs | 1, 2 |
| kit.mjs | 1 |
| legend-bek-look.mjs | 2, 10 |
| legend-bek-door.mjs | 8, 9, 13 |
| legend-bek-world.mjs | 6, 13, 15 |
| legend-bek-closet.mjs | 10, 12 |
| legend-bek-props.mjs | 7 |
| folklore/stock/child.mjs | 4, 6 |
| folklore/cast/black-eyed-frost.mjs | 8 |
| folklore/cast/black-eyed-moves.mjs | 11 |
| folklore/cast/black-eyed-rig.mjs | 14, 15 |
| SLICES.md, SHOT-SPEC-P1 / P3, proof/staging.mjs | 3, 5, 8, 11, 12 |

Order: 1 and 2 first (they change every lamp frame), then 3, then the rest in any order.

## Framings whose weight or clutter hurts the read
- **Weight** (rule: under 700 KB; svg as staged): 36b 1606 KB, 36e 1527, 29 1214, 33 1081, 10 1063, 34 1055, 36a 1028, 28A 973, 5A 958, 7 940, 25B 935, 24 934, 11 918, 20A 757. In the closet `BC.stripes` puts a second copy of the body into its mask: use a plain outline there.
- **Clutter:** 5A: door head and casing hang in the air as crossed beams at the top right, the boots stand in front of June. 10: June is a cut-off slice at the left edge: leave her out or show half her head. 19B: the boots show as pale ghosts under the snow and June's knee.
- **Empty:** 20A: the lower 40 % is bare brown floor; tilt up 7 deg so the boots stand at y 1300. 28C and 30 are flat blue.
- **Mood:** 19A, 19B, 20A, 20A2: door, dado and boots go grey-mud (about #6b6c60) in "snow"; item 1 fixes most of it, look at 19B again afterwards.
