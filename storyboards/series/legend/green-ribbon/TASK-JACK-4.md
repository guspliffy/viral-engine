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

# B1b. The standing man, one go, right after jack-4b ends: OWN `legend-gr-jackbody.mjs`, `legend-gr-jack-parts/`, proof
**The chair is good: composition, arms, hands stay exactly.** Only five things there: a) The two ends of the band beside the knot are cut off like a bow tie: the band always runs on to o.tie.left and o.tie.right, thinner towards the fists; without fists there is no band outside the collar at all. b) Tip of the tie a sharp point at 632,1793. c) No dark gap between left sleeve and chest at the armpit: the sleeve lies on the chest, one line. d) Folds join: at armpit, elbow roll and belt 3 to 5 of them grow out of ONE common dark patch and spread like fingers; colour #8a706b at 100 %, not see-through; shaded side of the shirt (left of the line shoulder to belt) a flat second tone #a8928a over a third of the chest. Cloth lit #bfa79d. e) Light shapes twice as wide, #bcd6fa.
**The standing pose is a jointed doll and is drawn anew.** Pictures: `design/jack/stand-ruler.jpg` (left shirt, right suit; the ruler counts in pixels of ref/2-standing.jpg and ref/3-suit.jpg, head height 210, whole man 40 to 1805 = 8.4 heads; keep these long legs). Mirror nothing: he stands loosely, weight on the leg at picture right, hips tipped.
**Shirt.** Shoulder and sleeve are ONE line, no puff, no piece set on top: 245,298 · 160,340 · 145,365 · 118,480 · 88,560 · 88,590 roll. Other side 370,295 · 470,340 · 490,370 · 503,480 · 520,610 · 515,640 roll. Inner sleeve lines 170,390 · 175,480 · 185,600 and 435,400 · 425,500 · 432,600 · 430,640; the shirt between them. Rolls: left 65,615 · 95,580 · 170,595 · 175,650 · 160,655 · 110,632 · 72,655; right 420,705 · 432,645 · 480,635 · 528,660 · 525,712 · 490,692 · 435,705. Bottom of the shirt blouses over the belt: 180,650 · 192,680 · 400,680 · 420,650.
**Tie** knot 280,325 · 320,325 · 308,358 · 288,358; blade 288,360 · 305,360 · 318,650 · 293,680 · 268,650.
**Belt** 192,682 to 402,682, 36 high, buckle 278 to 312, three loops. **Trousers are ONE shape from belt to shoe, no block at the hips:** outer left 195,718 · 178,755 · 152,810 · 150,1000 · 165,1230 · 155,1300 · 172,1450 · 182,1640; inner left 290,930 · 288,1100 · 272,1200 · 280,1300 · 282,1650; outer right 402,718 · 430,800 · 440,1000 · 425,1300 · 405,1500 · 400,1645; inner right 300,1000 · 322,1230 · 315,1290 · 310,1500 · 305,1600 · 312,1670. Crease from 215,850 down to 235,1500 and 365,730 to 370,1600; front seam 288,720 to 295,920; two short folds at the crotch, two at each knee, two above each shoe.
**Hand in the pocket:** pocket edge is a line from 195,718 over 180,755 to 152,815; forearm 90,640 · 160,645 · 163,740 · 178,755 and 90,650 · 105,740 · 150,815 goes in BEHIND that line. No flap, no fingers.
**Other arm:** 440,705 · 437,800 · 422,860 · 395,900 · 393,970; 500,700 · 478,830 · 470,940 · 455,985 · 405,1012; thumb 395,970; ring at 445,965.
**Shoes** 105,1790 · 110,1765 · 185,1690 · 285,1700 · 283,1745 · 215,1775 · 190,1800 and 312,1685 · 390,1670 · 460,1765 · 463,1795 · 380,1800 · 335,1765 · 308,1745; laces, a light on the cap, turned outwards.
**Suit** (right half): shoulder 215,300 · 125,345 · 105,420 · 78,560 · 52,615 · 75,720 · 105,790; other side 385,300 · 490,340 · 512,480 · 530,640 · 512,860. Lapels from 250,265 over 185,370 to 283,560 and from 350,265 over 412,370 to 283,560. One button 297,615. Jacket edge 285,620 · 290,780 · 215,832 · 165,745 and 290,780 · 330,890 · 400,910 · 435,890, so long that it covers the hips. Pocket flaps 168,680 to 225,720 and 352,705 to 435,750. Jacket and trousers the same cloth #2a2226, folds #17121a, lit #3d3238; no shine along the sleeves. White cuffs 20 high.
**Turn:** the same rules from every side: sleeves grow out of the shoulder, trousers one shape, neck short (chin to collar at most .22 k; from behind the hair covers half of it).
**Chair with Nell:** call her with `handR: { ..., behind: true }`, her arm then runs behind his neck and only the fist lies on the tie.
Sheet as before. One round of corrections.

# jack-5, point 0: leftovers of the body, in the same edit as the new poses
Front view standing, trousers, sleeves, colours: accepted, stay.
a) **Shoes at 135 and -45 degrees are thin sticks**: front and side outline are mixed and cancel each other out (drawShoeOne). Never mix two outlines that run in opposite directions: choose the nearer one of four drawn views (front, side, three quarters, back) and turn it with a small squeeze. At 45 the laces lie over the instep, not in one knot.
b) **Elbow**: a round piece of skin sticks out between sleeve and cuff when the arm is bent. The cuff sits on the forearm right below the elbow and always overlaps the sleeve by 10 px; the bent elbow itself is cloth.
c) **Collar from behind and from the side**: no triangle of skin below it; it closes round the neck.
d) **Side view (90, -90)**: chest .62 k deep with a slight curve, belly flatter, small of the back hollow, seat, knee a little forward, calf back; the tie hangs in front of the chest as a narrow band 14 px wide.
e) **Knees**: the two pairs of crossed leaves go. One long soft fold from the inner knee upwards, one short one below. Crotch: the bird shape goes, two short lines.
f) **Chair, light of the set**: it became one white patch, our wording was wrong. Seven single streaks as listed under "Light of the set", each at most 16 wide, with shirt cloth of at least 20 px between them, colour #a9c8f5. The dark patch at the right armpit goes; the sleeve lies on the chest.
g) **Crossed arms** lie at chest height, one hand under the other upper arm.

# jack-6: last touch on Jack's poses, ONE edit and one look
Accepted, stays exactly: chair, front view standing, table arm with the open hand, all colours and folds. Outlines are film pixels on the ruler pictures. Every sheet picture shows him WITH his head (`legend-gr-jack2.mjs`) set on `at.neck`, because collar and neck can only be judged that way.
1. **Hem and shoe, all standing views except 0:** the shoe rises 14 px INTO the trouser leg and the hem lies over it. No air anywhere.
2. **floor, his right leg (picture left), wrong now: twisted, ends in a stump.** It lies on the carpet, thigh outwards, knee outside the picture, shin folded back. One closed shape. Upper edge 600,1290 · 440,1300 · 385,1272 · 300,1250 · 230,1226 · 150,1205 · knee 85,1275. Lower edge 690,1495 · 560,1507 · 420,1470 · 300,1425 · 200,1380 · 110,1345. Fold between thigh and shin from 268,1262 to 345,1385. Shin comes back below it to 400,1490, shoe there on its side, mostly dark.
   Left leg: knee 770,978, outer edge 835,1060 · 860,1180 · 895,1350, hem 895,1350 to 765,1398, inner edge of the shin 722,1150 · 745,1260 · 765,1398; underside of the thigh 640,1230 · 700,1060 and 745,1290 · 690,1495. Shoe as now.
3. **Hands in kneel and floor are FISTS, not open cups.** Fist: one rounded block, three short lines for four fingers, thumb across. kneel (jack-kneel.jpg): his right fist 130 wide and 110 high, middle 360,1070, wrist 300,1145; his left fist 105 by 100, middle 540,1145, wrist 530,1235, elbow 560,1440, ring on it. She holds him at both wrists. `grip: true` closes the right fist round the scissors of shot 21 (handle 350,1020, point 535,1035). floor (jack-floor.jpg): both fists 75 by 85, middles 483,1000 and 553,1003, wrists 440,1070 and 590,1075, elbows 330,1210 and 640,1170. They hold the hanging tie below the knot, never the knot itself.
4. **Way down stand to floor:** no picture shortens his legs. Hips sink from 1.0 to .52 of standing height with thigh and shin at constant length (measure both in all twelve pictures and print them; they may differ by 3 %). Between 7 and 9 the knees part, two legs stay readable.
5. **lap:** chest with sleeve is 340 wide at y 1300 (60 to 400). Left outline 255,1090 · 136,1155 · 68,1273 · 50,1394 · 14,1559 · 146,1690; lapel edge 314,1137 · 400,1394 · 364,1501. The legs go away to the right behind her skirt: two shapes, one over the other, from 270,1494 to 620,1690, with three folds and a wet light edge #7f93a8, no wedge.
6. **bent:** more bow: chest 38 degrees forward, so that the shoulders are higher than the collar and the head hangs in front of the chest; knees bent 12 degrees, feet 1.1 head heights apart; back edge round. Neck comes out of the collar towards us; no dark hole.
7. **table:** seam between back and sleeve is a soft fold, not a black line across the whole back; it ends after 60 px. The back runs on below the picture.
8. **Side view 90 / -90:** no sleeve behind the back; between cuff and belt only shirt.
9. **Limb logs:** `logHead, logArm, logHand, logLeg` from `tools/svg2d/lib/limbs.mjs` in every pose, as `legend-gr-nell/nell-rig.mjs` does it; then headcheck, armcheck, handcheck, legcheck really judge him.

# jack-7: neck and slipping head in the poses, ONE edit and one look: OWN legend-gr-jack-tie.mjs and the jack-poses-*.mjs files
Accepted, stays: standing in all sides, shoes, chair, fists as shapes, legs in floor and lap, table. All measures at the k of the painting.
1. **Error:** in legend-gr-jack-tie.mjs `standCollarBand` calls `c.sPt`, which only the standing body has. With slip above 0 it stops in bent, kneel, floor, lap and table. Give the collar band the three points every pose has (`at.collarL, at.collarR, at.neck`) and draw it from them. Proof: slip 0, .3, .6, 1 in ALL seven poses, 28 small pictures, none stops.
2. **Neck in kneel and floor:** now a grey band of lining sits between chin and collar. Painted: skin. kneel (jack-kneel.jpg): neck from the jaw 480,790 and 625,835 down to the collar 535,930 and 615,890, about 120 long, 130 wide, one soft shadow under the jaw, two fine tendons. floor (jack-floor.jpg): from 450,850 and 545,850 to the V of the collar at 505,905. The lining is seen only when the head slips. Same check in bent and table.
3. **bent:** the head hangs FORWARD: middle of the head 40 px lower than the shoulder line and in front of the chest, pitch +25, chin near the knot, hair falling forward. The shoulders are the highest line of the picture (jack-bent.jpg). Feet 1.1 head heights apart, not 1.7.
4. **kneel, his left arm:** forearm, elbow and sleeve are one arm: elbow 560,1440, cuff right below the elbow at 610,1330 to 640,1390, forearm up to the wrist 530,1235. No gap, no dark spike beside it.
5. **Rings** are thin round bands (8 px high at k 330, two edges, one bright spot), not square plates.
6. **Way down:** take the twelve steps out of the sheet; the film cuts instead. `kneel` and `floor` each get `settle` 0 to 1: he arrives from 60 px higher, chest first, then the head, knees stay on the floor.
7. The head in every sheet picture with the expression of the painting: kneel and floor fear, mouth open; bent worried; lap asleep.
