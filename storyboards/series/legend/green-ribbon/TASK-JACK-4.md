# Jack's body (replaces job B1 of TASK-JACK-3.md)
A new file, not a repair of `legend-gr-jack-body.mjs`: that version was cloth hatched with short lines, arms like planks, a stiff upright chest and a tie like a board. Don't open it.
Interface, sheets and check = BRIEF.md of the kit folder. This text adds the exact numbers; where the two differ, this one counts.

## Reference pictures (attached; look at every one once, before the first line of code)
1. `design/jack/jack-chair-chest.jpg`, `-bent`, `-kneel`, `-floor`, `-lap`: Jack cut out of the paintings, with a ruler in film pixels (yellow = x, light blue = y). Read outlines off the ruler, don't guess them.
2. `ref/1-chair.jpg`, `ref/2-standing.jpg`, `ref/3-suit.jpg`: the whole paintings.
3. `design/jack/our-men.jpg`: three men from finished films of ours. The least we accept: sleeves that hang, a cuff that sits on the arm, one closed line round arm and hand, hands of one clean shape. Jack is richer than they are: more folds, light from the set.
4. The sheet with Astra's Nell beside the chair (`node shoot.mjs jack chair` draws her). He is her husband in the same picture: same outline weight, same soft shading, same kind of fold.

## Code to learn from (these files, nothing else)
- `nell/nell-dress.mjs`: how a sleeve, a rolled cuff and folds are drawn as closed tapering shapes. `nell/nell-arms.mjs`: forearm and hand as ONE outline. `nell/nell-rig.mjs`: joints, reach. `nell/ink.mjs`: lines.
- Movement, from our movement base in the engine clone: `tools/svg2d/lib/folklore/base/moves-ground.mjs` lines 93 to 107 (kneel) and 137 to 151 (sitFloor), `moves-pair.mjs` lines 108 to 120 (pull). Take over the order in which hips, knees, chest and hands move and how the weight shifts, so that he goes from "stand" over "bent" to "kneel" and "floor" without a jump. Draw him in the look of Nell.

## The chair, outline by outline (film pixels from the ruler, good to 6 px; draw smooth curves through the points)
- **Collar** left wing: 235,1160 · 290,1167 · 390,1230 · 345,1283 · 225,1210. Right wing: 435,1195 · 455,1215 · 470,1288 · 425,1235 · 405,1250.
- **Shirt, left**: shoulder 170,1273 · 37,1313 · leaves the picture at 0,1390. Shoulder seam 62,1325 · 120,1390 · 165,1490 · 167,1560.
- **Shirt, right**: shoulder 625,1328 · 650,1322 · 690,1345 · 745,1440 · 790,1500 · elbow 850,1550. Edge between chest and arm 652,1340 · 665,1480 · 668,1540 · 650,1625 · 700,1680.
- **Hem over the belt**: 440,1770 · 545,1745, tie, 650,1725 · 720,1745 · 712,1775.
- **Rolled sleeve, left**: 0,1560 · 65,1542 · 165,1575 · 190,1615, a second roll below it 0,1610 · 90,1592 · 165,1615. **Right**: 700,1570 · 780,1518 · 850,1550 · 895,1560 · 920,1597; lower edge 710,1670 · 755,1730 · 795,1690; opening 780,1700 · 800,1620 · 850,1592 · 920,1600.
- **Left forearm and hand, one line**: top 110,1617 · 280,1627 · 360,1680 · 430,1750 · 460,1830 · 445,1885; tips 445,1885 · 400,1893 · 340,1905; under side 12,1690 · 220,1690 · 270,1750 · 310,1810 · 335,1850. Gaps between the fingers start at 345,1772 · 377,1760 · 403,1750.
- **Right hand, one line**: 850,1610 · 895,1600 · 940,1620 · 957,1700 · 965,1800 · 950,1860 · 870,1880 · 845,1850; thumb 830,1720 · 813,1790 · 815,1838. Gaps start at 838,1720 · 872,1750 · 910,1750 · 940,1753. Ring only on THIS hand, 923,1784 (the ring on the other hand is a mistake of the painting).
- **Tie**: knot 400,1293 · 450,1290 · 456,1320 · 430,1335 · 403,1322. Blade 425,1335 · 452,1327 · 500,1400 · 560,1560 · 643,1740 · 632,1793 · 550,1740 · 510,1640 · 450,1450 · 425,1350. It hangs in one soft bend, never straight down.
- **Folds in shadow** (from · to, widest width; each ONE closed shape, thick in the middle, both ends a point): 125,1430 · 175,1570, 25 | 150,1335 over 200,1430 · 180,1560, 25 | 230,1450 · 190,1580, 18 | 280,1465 · 200,1590, 15 | 200,1330 · 280,1430, 18 | 240,1345 · 380,1400, 15 | 290,1400 · 445,1510, 25 | 460,1560 over 300,1545 · 200,1600, 35 | 465,1580 · 240,1615, 15 | 480,1640 · 320,1660, 22 | 540,1700 · 420,1760, 28 | 500,1340 · 560,1430, 12 | 550,1520 · 640,1560, 12 | 590,1620 · 690,1690, 22. Four more on the right sleeve, running round it.
- **Light of the set** #9fc0f0 to #cfe0ff, same kind of shape: 545,1360 over 640,1410 · 655,1600, 14 | 530,1410 · 650,1520, 12 | 560,1535 · 650,1590, 12 | 580,1600 · 690,1660, 10 | 690,1350 over 745,1460 · 780,1510, 22 | 740,1460 · 725,1520, 8 | 780,1515 · 850,1545, 14 | 860,1560 · 915,1590, 12, and along the outer edge of both forearms, 8 wide.

These shapes hang on the joints: shoulder, elbow, belt and knot carry them, so that they follow breath and pull instead of standing still.

## The other poses, same way, from their rulers
All seven poses belong to this job: chair, stand, bent, kneel, floor, lap, table (from behind his shoulder: arms on the table, back of collar and shirt). In "kneel" both forearms are held at the wrist by her fists (at.wristL, at.wristR). In "floor" his hands lie on his chest or on her wrists, not on the tie. In "lap" and on the road he wears the suit, soaked. In "bent" the right hand is at the knot, the left hangs.
Ring always on HIS left hand. In "floor" and "kneel" as in the painting; in "lap" the ring is wrong when that hand is his right one.

## Never
Short parallel lines as cloth. A straight edge on arm, sleeve or tie. A dark gap or a second outline where forearm meets cuff. Fingers like sausages with their own full outline: fingers are gaps cut into one hand. An arm that changes its length.

## How to work
One go: the whole body with all poses, then all sheets in one picture. Compare with the rulers and with Nell, write down every fault, fix all of them in one edit. At most two such rounds, then stop and name what is left, one line each.
Done when: chair, stand and suit lie on the paintings within 15 px at shoulders, elbows, wrists, knot, tie tip and belt; `node shoot.mjs check` says PASS; no fold list is missing; at phone size he and Nell look like one drawing.

# B3. Slipping head and torn tie, one go, AFTER the body is accepted: OWN `legend-gr-jack-tie.mjs` (as committed) and its proof
The interface, the four hand points and the smooth run stay. Everything stands on the finished body `legend-gr-jackbody.mjs`, not on a stand-in shirt. Units: k = head height; "left" = HIS left = picture right.
1. **One tie.** Knot, band and blade look exactly as the body draws them (take its functions, don't draw a second tie). This file only adds what the body can't: tearing, slipping, the points for hands.
2. **The head rolls, it doesn't fly.** Think of a ball rolled over the rim of a bowl and down on the shoulder. The outline of jaw and cheek touches collar or shoulder at EVERY slip (0 to 6 px overlap, never air):
 slip 0: on the neck. .2: roll 9 degrees, moved .05 k to the left, right-hand edge still touching. .4: roll 24, .14 k, jaw lies on the left collar wing. .6: roll 44, .30 k, jaw rests on the collar point, .08 k lower. .8: roll 64, .46 k, cheek comes down on the shoulder. 1: roll 82, .58 k, lies on its cheek on the shoulder, weight visible: the shirt dents 6 px under it, hair hangs over the edge.
3. **The gap** is a narrow lens between head and collar, open on HIS right (picture left), closed where the head touches: 6 px high at .2, 25 at .4. Black only inside this lens, never wider than the neck, no black shape between chin and collar. Both rims a dark red line of 3 px (#5a1418). From .5 on the head has left the opening: then the collar shows an oval hole, near black, with the back inside of the collar behind it.
4. **Under a slipped head there is only ONE green band**: the front band in the collar. The neck ends level with the top edge of the collar, no strip of skin and no second band above it.
5. **Tearing.** .6: cut from HIS right to the middle, the blade keeps its line, no kink. 12 to 16 threads: half stand up from the lower edge, half hang from the upper one, lengths 15 to 45, each a different bend, every third one ends in a loose curl; no rings, no tuft to one side. .85: a third of the width holds, the lower part sags 6 px and turns 4 degrees. .95 as now: three taut threads.
6. **Drawing order**: return the parts in the order shirt, collar behind, opening, tie, collar in front, head, hands; the ready `svg` uses it too.
Sheet: slip 0, .2, .4, .6, .8, 1 on the body standing and in "floor", enlarged gap; torn 0, .6, .85, .95; strip of 12. One round of corrections at most.
